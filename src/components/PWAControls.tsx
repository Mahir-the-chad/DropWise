import {Download, Share, WifiOff, X} from 'lucide-react';
import {useState} from 'react';
import {useOnlineStatus, usePWAInstall} from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label="Install DropWise app"
        className="min-h-[40px] px-2.5 rounded-xl bg-[#0284C7]/10 text-[#0369A1] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#0284C7]/20 active:scale-[0.97] transition whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Install</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Install DropWise on iOS"
          className="min-h-[40px] px-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-200 active:scale-[0.97] transition whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Install</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0B1F33]/50 backdrop-blur-xs p-4">
            <div className="w-full max-w-[390px] rounded-3xl bg-white p-5 shadow-2xl border border-slate-200">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-[#0B1F33]">Install DropWise on iPhone</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install guide"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="space-y-2.5 text-sm text-slate-600 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono font-semibold text-[#0284C7]">1.</span>
                  <span>
                    Tap the <strong className="text-[#0B1F33] inline-flex items-center gap-1"><Share className="w-3.5 h-3.5 inline" /> Share</strong> icon in Safari&apos;s bottom bar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono font-semibold text-[#0284C7]">2.</span>
                  <span>
                    Scroll down and select <strong className="text-[#0B1F33]">Add to Home Screen</strong>.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[48px] rounded-2xl bg-[#0B1F33] text-white text-sm font-semibold active:scale-[0.98] transition"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="mx-4 mt-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 flex items-center gap-2 text-xs font-medium text-amber-900">
      <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
      <span>Offline mode — Reports save locally on this phone until connection returns.</span>
    </div>
  );
}
