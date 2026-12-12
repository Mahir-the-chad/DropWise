import jsQR from 'jsqr';
import {
  Camera,
  ChevronRight,
  Flashlight,
  FlashlightOff,
  Keyboard,
  Pause,
  RefreshCw,
  ScanLine,
} from 'lucide-react';
import {useCallback, useEffect, useRef, useState} from 'react';
import type {FixtureLocation} from '../types';

interface HeroQrScannerCardProps {
  fixtures: FixtureLocation[];
  onFixtureDetected: (fixture: FixtureLocation) => void;
  /** Pause live camera automatically whenever a bottom sheet or modal opens */
  suspended?: boolean;
}

export function HeroQrScannerCard({
  fixtures,
  onFixtureDetected,
  suspended = false,
}: HeroQrScannerCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const detectedLockRef = useRef(false);

  const [isScanning, setIsScanning] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraState, setCameraState] = useState<'idle' | 'starting' | 'active' | 'blocked'>('idle');
  const [cameraNotice, setCameraNotice] = useState<string>('');
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualAssetId, setManualAssetId] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);
  const [unmatchedScan, setUnmatchedScan] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      try {
        streamRef.current.getTracks().forEach((track) => track.stop());
      } catch {
        // Ignore stop errors on closed tracks
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      try {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      } catch {
        // Ignore video cleanup errors
      }
    }
    setTorchOn(false);
    setTorchSupported(false);
  }, []);

  const matchFixture = useCallback(
    (rawPayload: string): FixtureLocation | undefined => {
      const normalized = rawPayload.trim().toUpperCase();
      if (!normalized) return undefined;
      return fixtures.find(
        (f) => normalized === f.id.toUpperCase() || normalized.includes(f.id.toUpperCase())
      );
    },
    [fixtures]
  );

  // Suspend camera cleanly when modals/sheets open
  useEffect(() => {
    if (suspended && isScanning) {
      stopCamera();
      setIsScanning(false);
      setCameraState('idle');
    }
  }, [suspended, isScanning, stopCamera]);

  useEffect(() => {
    if (!isScanning || suspended) {
      stopCamera();
      if (cameraState === 'active' || cameraState === 'starting') {
        setCameraState('idle');
      }
      return;
    }

    let cancelled = false;
    detectedLockRef.current = false;

    const startCamera = async () => {
      stopCamera();
      setCameraState('starting');
      setCameraNotice('');
      setUnmatchedScan(null);

      // Crash-proof guard for static hosting / iframes / older browsers
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== 'function'
      ) {
        setCameraState('blocked');
        setIsScanning(false);
        setManualOpen(true);
        setCameraNotice(
          'Live camera is unavailable in this browser or preview frame. Use Manual Asset ID Entry below.'
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: {ideal: facingMode},
            width: {ideal: 1280},
            height: {ideal: 720},
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;

        const [videoTrack] = stream.getVideoTracks();
        if (videoTrack && typeof videoTrack.getCapabilities === 'function') {
          try {
            const caps = videoTrack.getCapabilities() as MediaTrackCapabilities & {torch?: boolean};
            setTorchSupported(Boolean(caps?.torch));
          } catch {
            setTorchSupported(false);
          }
        }

        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();
        if (cancelled) return;

        setCameraState('active');

        let lastScanMs = 0;
        const scanLoop = (time: number) => {
          if (cancelled || detectedLockRef.current) return;
          if (time - lastScanMs > 120 && video.readyState === video.HAVE_ENOUGH_DATA) {
            lastScanMs = time;
            const canvas = canvasRef.current;
            if (canvas && video.videoWidth > 0 && video.videoHeight > 0) {
              const scale = Math.min(1, 560 / video.videoWidth);
              canvas.width = Math.round(video.videoWidth * scale);
              canvas.height = Math.round(video.videoHeight * scale);
              const ctx = canvas.getContext('2d', {willReadFrequently: true});
              if (ctx) {
                try {
                  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                  const decoded = jsQR(imgData.data, imgData.width, imgData.height, {
                    inversionAttempts: 'dontInvert',
                  });
                  if (decoded?.data) {
                    const found = matchFixture(decoded.data);
                    if (found) {
                      detectedLockRef.current = true;
                      try {
                        navigator.vibrate?.(100);
                      } catch {
                        // Ignore vibrate unsupported
                      }
                      stopCamera();
                      setIsScanning(false);
                      setCameraState('idle');
                      onFixtureDetected(found);
                      return;
                    } else {
                      setUnmatchedScan(decoded.data);
                    }
                  }
                } catch {
                  // Ignore single-frame decode error
                }
              }
            }
          }
          rafRef.current = window.requestAnimationFrame(scanLoop);
        };

        rafRef.current = window.requestAnimationFrame(scanLoop);
      } catch {
        if (!cancelled) {
          setCameraState('blocked');
          setIsScanning(false);
          setManualOpen(true);
          setCameraNotice(
            'Camera permission was denied or unavailable on this device. Enter the sticker Asset ID below.'
          );
        }
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [isScanning, facingMode, suspended, matchFixture, onFixtureDetected, stopCamera]);

  const toggleScanner = () => {
    if (isScanning) {
      stopCamera();
      setIsScanning(false);
      setCameraState('idle');
    } else {
      setIsScanning(true);
    }
  };

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    try {
      const next = !torchOn;
      await track.applyConstraints({
        advanced: [{torch: next} as MediaTrackConstraintSet],
      });
      setTorchOn(next);
    } catch {
      setTorchSupported(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = matchFixture(manualAssetId);
    if (!matched) {
      setManualError('Asset ID not recognized. Check the UHS sticker code (e.g., UHS-BW2-T3).');
      return;
    }
    setManualError(null);
    setManualAssetId('');
    setManualOpen(false);
    try {
      navigator.vibrate?.(100);
    } catch {
      // Ignore vibrate unsupported
    }
    stopCamera();
    setIsScanning(false);
    setCameraState('idle');
    onFixtureDetected(matched);
  };

  return (
    <section
      aria-label="Scan Physical Campus QR"
      className="rounded-3xl bg-[#0B1F33] text-white p-4 shadow-sm space-y-3.5"
    >
      {/* Hero Card Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h1 className="text-base font-extrabold tracking-tight text-white">
            Scan Physical Campus QR
          </h1>
          <p className="text-xs text-sky-200/80 mt-0.5 leading-snug">
            Point your camera at the DropWise QR sticker near the tap or tank
          </p>
        </div>

        {cameraState === 'active' && (
          <div className="flex items-center gap-1.5 shrink-0">
            {torchSupported && (
              <button
                type="button"
                onClick={toggleTorch}
                aria-label={torchOn ? 'Turn off flashlight' : 'Turn on flashlight'}
                className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition active:scale-[0.95] ${
                  torchOn
                    ? 'bg-amber-400 text-[#0B1F33]'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {torchOn ? <Flashlight className="w-4 h-4" /> : <FlashlightOff className="w-4 h-4" />}
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
              }
              aria-label="Switch rear or front camera"
              className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition active:scale-[0.95]"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Embedded Rear-Camera Viewfinder */}
      <div className="relative w-full h-[228px] rounded-2xl overflow-hidden bg-[#06121F] border border-white/10 flex items-center justify-center">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-200 ${
            cameraState === 'active' ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <canvas ref={canvasRef} className="hidden" />

        {/* Glowing Corner Scan Brackets */}
        <div className="relative z-10 w-44 h-44 pointer-events-none flex items-center justify-center">
          <span className="absolute top-0 left-0 w-8 h-8 border-t-[3px] border-l-[3px] border-[#38BDF8] rounded-tl-2xl drop-shadow-[0_0_8px_rgba(56,189,248,0.85)]" />
          <span className="absolute top-0 right-0 w-8 h-8 border-t-[3px] border-r-[3px] border-[#38BDF8] rounded-tr-2xl drop-shadow-[0_0_8px_rgba(56,189,248,0.85)]" />
          <span className="absolute bottom-0 left-0 w-8 h-8 border-b-[3px] border-l-[3px] border-[#38BDF8] rounded-bl-2xl drop-shadow-[0_0_8px_rgba(56,189,248,0.85)]" />
          <span className="absolute bottom-0 right-0 w-8 h-8 border-b-[3px] border-r-[3px] border-[#38BDF8] rounded-br-2xl drop-shadow-[0_0_8px_rgba(56,189,248,0.85)]" />

          {cameraState === 'active' && (
            <div className="w-36 h-0.5 bg-[#38BDF8] shadow-[0_0_12px_#38BDF8]" />
          )}

          {cameraState === 'idle' && (
            <div className="flex flex-col items-center text-center px-3">
              <ScanLine className="w-9 h-9 text-sky-300/90 mb-2" />
              <p className="text-xs font-semibold text-white/90">Rear Camera Ready</p>
              <p className="text-[11px] text-sky-200/70 mt-0.5 leading-snug">
                Align physical QR sticker inside brackets
              </p>
            </div>
          )}

          {cameraState === 'starting' && (
            <div className="flex flex-col items-center text-center px-3">
              <Camera className="w-8 h-8 text-sky-300 mb-2" />
              <p className="text-xs font-semibold text-white">Starting camera...</p>
            </div>
          )}
        </div>

        {/* Camera Blocked Graceful Overlay */}
        {cameraState === 'blocked' && (
          <div className="absolute inset-0 z-20 bg-[#071626]/95 px-5 flex flex-col items-center justify-center text-center">
            <Camera className="w-7 h-7 text-amber-300 mb-2" />
            <p className="text-xs font-bold text-white">Camera Unavailable</p>
            <p className="text-[11px] text-sky-100/80 mt-1 leading-relaxed max-w-[290px]">
              {cameraNotice}
            </p>
          </div>
        )}

        {/* Unmatched QR notice */}
        {cameraState === 'active' && unmatchedScan && (
          <div className="absolute bottom-2.5 inset-x-3 z-20 rounded-xl bg-amber-950/90 border border-amber-400/40 px-3 py-1.5 text-[11px] font-medium text-amber-100 text-center truncate">
            Not a UHS sticker: {unmatchedScan}
          </div>
        )}
      </div>

      {/* Primary Thumb-Zone Scanner Toggle Button */}
      <button
        type="button"
        onClick={toggleScanner}
        className={`w-full min-h-[52px] rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition active:scale-[0.98] ${
          isScanning
            ? 'bg-white/15 hover:bg-white/20 text-white border border-white/20'
            : 'bg-[#0284C7] hover:bg-[#0369A1] text-white shadow-md shadow-sky-950/40'
        }`}
      >
        {isScanning ? (
          <>
            <Pause className="w-4 h-4 shrink-0" />
            <span>Pause Camera</span>
          </>
        ) : (
          <>
            <Camera className="w-5 h-5 shrink-0" />
            <span>Start Camera Scanner</span>
          </>
        )}
      </button>

      {/* Discreet Manual Asset ID Entry Fallback */}
      <div className="text-center">
        <button
          type="button"
          onClick={() => {
            setManualOpen((prev) => !prev);
            setManualError(null);
          }}
          aria-expanded={manualOpen}
          className="min-h-[40px] px-3 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-sky-200/85 hover:text-white underline underline-offset-4 decoration-sky-400/50 transition"
        >
          <Keyboard className="w-3.5 h-3.5 shrink-0" />
          <span>Camera unavailable? Enter Asset ID</span>
        </button>

        {manualOpen && (
          <form
            onSubmit={handleManualSubmit}
            className="mt-2.5 rounded-2xl bg-white p-3.5 text-left text-[#0B1F33] space-y-2.5"
          >
            <label
              htmlFor="manual-asset-id-input"
              className="block text-[11px] font-semibold text-slate-600"
            >
              Manual Asset ID Entry (Printed on physical sticker)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="manual-asset-id-input"
                type="text"
                value={manualAssetId}
                onChange={(e) => {
                  setManualAssetId(e.target.value.toUpperCase());
                  setManualError(null);
                }}
                placeholder="e.g., UHS-BW2-T3"
                autoComplete="off"
                className="flex-1 min-h-[48px] rounded-xl bg-slate-50 border border-slate-200 px-3 font-mono text-sm font-semibold text-[#0B1F33] placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:border-[#0284C7]"
              />
              <button
                type="submit"
                disabled={!manualAssetId.trim()}
                className="min-h-[48px] px-4 rounded-xl bg-[#0B1F33] hover:bg-[#14304D] text-white text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-40 active:scale-[0.98] transition shrink-0"
              >
                <span>Open</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            {manualError && (
              <p className="text-[11px] font-medium text-red-600" role="alert">
                {manualError}
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
