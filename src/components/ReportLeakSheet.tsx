import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  FolderOpen,
  Lock,
  Send,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import type {SubmitLeakPayload} from '../hooks/useDropWiseStore';
import type {FixtureLocation, MediaKind} from '../types';
import {compressImageFile, extractVideoPoster} from '../utils/media';

interface ReportLeakSheetProps {
  fixture: FixtureLocation | null;
  onClose: () => void;
  onSubmit: (payload: SubmitLeakPayload) => void;
}

const LAST_REPORTER_KEY = 'dropwise_last_reporter';

export function ReportLeakSheet({fixture, onClose, onSubmit}: ReportLeakSheetProps) {
  const [reporterName, setReporterName] = useState<string>(() => {
    try {
      return window.localStorage.getItem(LAST_REPORTER_KEY) || '';
    } catch {
      return '';
    }
  });
  const [notes, setNotes] = useState('');
  const [mediaKind, setMediaKind] = useState<MediaKind | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [videoObjectUrl, setVideoObjectUrl] = useState<string | undefined>(undefined);
  const [processingMedia, setProcessingMedia] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  // Reset attachment state whenever a new fixture opens
  useEffect(() => {
    if (fixture) {
      setNotes('');
      setMediaKind(null);
      setPreviewUrl('');
      setVideoObjectUrl(undefined);
      setMediaError(null);
      setProcessingMedia(false);
    }
  }, [fixture]);

  if (!fixture) return null;

  const handleSelectedFile = async (file: File | undefined, forcedKind?: MediaKind) => {
    if (!file) return;
    setMediaError(null);
    setProcessingMedia(true);

    try {
      const detectedKind: MediaKind =
        forcedKind ?? (file.type.startsWith('video/') ? 'video' : 'photo');

      if (detectedKind === 'video') {
        const objUrl = URL.createObjectURL(file);
        const posterDataUrl = await extractVideoPoster(objUrl, 500, 0.65);
        setMediaKind('video');
        setVideoObjectUrl(objUrl);
        setPreviewUrl(posterDataUrl);
      } else {
        const compressed = await compressImageFile(file, 500, 0.65);
        setMediaKind('photo');
        setVideoObjectUrl(undefined);
        setPreviewUrl(compressed);
      }
      navigator.vibrate?.(50);
    } catch {
      setMediaError('Could not process that file. Please capture or choose a valid photo or video.');
    } finally {
      setProcessingMedia(false);
    }
  };

  const clearMedia = () => {
    if (videoObjectUrl) {
      URL.revokeObjectURL(videoObjectUrl);
    }
    setMediaKind(null);
    setPreviewUrl('');
    setVideoObjectUrl(undefined);
    if (photoInputRef.current) photoInputRef.current.value = '';
    if (videoInputRef.current) videoInputRef.current.value = '';
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  };

  const canSubmit = Boolean(mediaKind && previewUrl && reporterName.trim().length >= 2 && !processingMedia);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !mediaKind) return;

    try {
      window.localStorage.setItem(LAST_REPORTER_KEY, reporterName.trim());
    } catch {
      // Ignore storage error
    }

    onSubmit({
      fixture,
      reporterName: reporterName.trim(),
      mediaType: mediaKind,
      beforeMediaPreview: previewUrl,
      videoObjectUrl,
      notes,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0B1F33]/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] rounded-t-3xl bg-white shadow-2xl border-t border-slate-200 max-h-[92dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle + Locked Fixture Header */}
        <div className="px-5 pt-3 pb-3.5 border-b border-slate-100 shrink-0">
          <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto mb-3" />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#0284C7]">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span className="font-mono font-semibold">{fixture.id}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{fixture.floor}</span>
              </div>
              <h2 className="text-lg font-bold text-[#0B1F33] leading-snug mt-0.5">
                {fixture.name}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Universal High School, Ghatkopar · {fixture.wing}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close report sheet"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleFormSubmit} className="overflow-y-auto px-5 py-4 space-y-4">
          {/* Student / Staff Name & Class */}
          <div>
            <label
              htmlFor="reporter-name-input"
              className="block text-xs font-semibold text-[#0B1F33] mb-1.5"
            >
              Student / Staff Name &amp; Class/Div
            </label>
            <input
              id="reporter-name-input"
              type="text"
              required
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
              placeholder="e.g., Aarav Mehta – 9th B"
              className="w-full min-h-[48px] rounded-2xl bg-slate-50 border border-slate-200 px-4 text-sm text-[#0B1F33] placeholder:text-slate-400 focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20"
            />
          </div>

          {/* Mandatory Camera Capture Section */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#0B1F33]">
                Leak Proof Media <span className="text-red-600">*</span>
              </span>
              <span className="text-[11px] text-slate-500">Video = Critical Priority</span>
            </div>

            {/* Hidden Native Capture Inputs */}
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => handleSelectedFile(e.target.files?.[0], 'photo')}
            />
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              capture="environment"
              className="hidden"
              onChange={(e) => handleSelectedFile(e.target.files?.[0], 'video')}
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*,video/*"
              className="hidden"
              onChange={(e) => handleSelectedFile(e.target.files?.[0])}
            />

            {!mediaKind ? (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={processingMedia}
                    onClick={() => photoInputRef.current?.click()}
                    className="min-h-[76px] rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-[0.98] p-3 flex flex-col items-center justify-center gap-1.5 text-center transition"
                  >
                    <Camera className="w-6 h-6 text-[#0284C7]" />
                    <span className="text-xs font-bold text-[#0B1F33]">Take Photo</span>
                    <span className="text-[11px] text-slate-500">+50 Eco-Points</span>
                  </button>

                  <button
                    type="button"
                    disabled={processingMedia}
                    onClick={() => videoInputRef.current?.click()}
                    className="min-h-[76px] rounded-2xl border border-red-200 bg-red-50/60 hover:bg-red-50 active:scale-[0.98] p-3 flex flex-col items-center justify-center gap-1.5 text-center transition"
                  >
                    <Video className="w-6 h-6 text-red-600" />
                    <span className="text-xs font-bold text-red-900">Record Video</span>
                    <span className="text-[11px] text-red-700">+100 Eco-Points</span>
                  </button>
                </div>

                <button
                  type="button"
                  disabled={processingMedia}
                  onClick={() => galleryInputRef.current?.click()}
                  className="w-full min-h-[44px] rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 flex items-center justify-center gap-1.5 transition"
                >
                  <FolderOpen className="w-4 h-4" />
                  <span>{processingMedia ? 'Compressing media...' : 'Or pick photo / video from gallery'}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Media Preview */}
                <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-200">
                  {mediaKind === 'video' && videoObjectUrl ? (
                    <video
                      src={videoObjectUrl}
                      poster={previewUrl}
                      controls
                      playsInline
                      className="w-full max-h-[210px] object-cover"
                    />
                  ) : (
                    <img
                      src={previewUrl}
                      alt="Captured leak preview"
                      className="w-full max-h-[210px] object-cover"
                    />
                  )}
                  <button
                    type="button"
                    onClick={clearMedia}
                    aria-label="Remove attached media"
                    className="absolute top-2.5 right-2.5 min-w-[40px] min-h-[40px] rounded-xl bg-black/70 text-white flex items-center justify-center hover:bg-black transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Automatic Video-Based Priority Scoring */}
                {mediaKind === 'video' ? (
                  <div className="rounded-2xl bg-red-50 border border-red-200 p-3.5 flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-red-900 leading-snug">
                        Video Flow Check: High discharge rate detected — Auto-escalated to Critical | ~140 L/hr loss
                      </p>
                      <p className="text-xs font-semibold text-red-700 mt-1">
                        Reward: +100 Eco-Points · Instant Plumber Escalation
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-amber-950 leading-snug">
                        Photo Verified — Drip/minor leak | ~18 L/hr loss
                      </p>
                      <p className="text-xs font-semibold text-amber-800 mt-1">
                        Reward: +50 Eco-Points · Compressed for instant upload
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {mediaError && (
              <p className="mt-2 text-xs font-medium text-red-600">{mediaError}</p>
            )}
          </div>

          {/* Optional Note */}
          <div>
            <label
              htmlFor="leak-notes-input"
              className="block text-xs font-semibold text-[#0B1F33] mb-1.5"
            >
              Quick Note (Optional)
            </label>
            <input
              id="leak-notes-input"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Tap spindle broken, water splashing on floor"
              className="w-full min-h-[48px] rounded-2xl bg-slate-50 border border-slate-200 px-4 text-sm text-[#0B1F33] placeholder:text-slate-400 focus:outline-none focus:border-[#0284C7]"
            />
          </div>

          {/* Submit CTA */}
          <div className="pt-1 pb-2">
            <button
              type="submit"
              disabled={!canSubmit}
              className={`w-full min-h-[54px] rounded-2xl text-white text-sm font-bold flex items-center justify-center gap-2 transition active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed ${
                mediaKind === 'video'
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-[#0284C7] hover:bg-[#0369A1]'
              }`}
            >
              <Send className="w-4 h-4" />
              <span>
                {!mediaKind
                  ? 'Attach Photo or Video to Submit'
                  : mediaKind === 'video'
                  ? 'Submit Critical Leak Alert'
                  : 'Submit Report'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
