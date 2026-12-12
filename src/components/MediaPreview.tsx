import {Droplets, Play, Video, X} from 'lucide-react';
import {useState} from 'react';
import type {LeakTicket} from '../types';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  onClick?: () => void;
}

export function SafeImage({src, alt, className = '', onClick}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        onClick={onClick}
        className={`flex flex-col items-center justify-center bg-slate-100 text-slate-400 p-4 text-center ${className}`}
      >
        <Droplets className="w-7 h-7 mb-1.5 text-slate-300" />
        <span className="text-xs font-medium text-slate-500 line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      onClick={onClick}
      className={className}
    />
  );
}

interface TicketMediaCardProps {
  ticket: LeakTicket;
}

export function TicketMediaDisplay({ticket}: TicketMediaCardProps) {
  const [lightboxSrc, setLightboxSrc] = useState<{src: string; label: string; isVideo?: boolean} | null>(null);

  if (ticket.status === 'resolved' && ticket.afterPhoto) {
    return (
      <>
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80">
          <button
            type="button"
            onClick={() =>
              setLightboxSrc({
                src: ticket.beforeMediaPreview,
                label: `Before — ${ticket.fixtureName}`,
              })
            }
            className="relative aspect-[4/3] w-full overflow-hidden group text-left"
          >
            <SafeImage
              src={ticket.beforeMediaPreview}
              alt={`Before repair at ${ticket.fixtureName}`}
              className="w-full h-full object-cover group-active:scale-[1.02] transition-transform"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-2.5 py-2">
              <span className="text-[11px] font-semibold tracking-wide text-white">Before</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              setLightboxSrc({
                src: ticket.afterPhoto!,
                label: `After Repair — ${ticket.fixtureName}`,
              })
            }
            className="relative aspect-[4/3] w-full overflow-hidden group text-left"
          >
            <SafeImage
              src={ticket.afterPhoto}
              alt={`After repair at ${ticket.fixtureName}`}
              className="w-full h-full object-cover group-active:scale-[1.02] transition-transform"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-2.5 py-2 flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-wide text-emerald-200">After Fix</span>
            </div>
          </button>
        </div>

        {lightboxSrc && (
          <MediaLightbox
            src={lightboxSrc.src}
            label={lightboxSrc.label}
            isVideo={lightboxSrc.isVideo}
            onClose={() => setLightboxSrc(null)}
          />
        )}
      </>
    );
  }

  // Open ticket with live recorded video in current session
  if (ticket.mediaType === 'video' && ticket.videoObjectUrl) {
    return (
      <div className="relative rounded-2xl overflow-hidden bg-[#0B1F33] border border-slate-200">
        <video
          src={ticket.videoObjectUrl}
          poster={ticket.beforeMediaPreview}
          controls
          playsInline
          className="w-full aspect-[4/3] object-cover bg-black"
        />
        <div className="absolute top-2.5 left-2.5 bg-red-600/95 text-white px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 shadow-sm pointer-events-none">
          <Video className="w-3.5 h-3.5" />
          <span>Video Evidence</span>
        </div>
      </div>
    );
  }

  // Open ticket with photo or sample video-verified poster
  return (
    <>
      <button
        type="button"
        onClick={() =>
          setLightboxSrc({
            src: ticket.beforeMediaPreview,
            label: `${ticket.fixtureName} (${ticket.fixtureId})`,
          })
        }
        className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 block text-left group"
      >
        <SafeImage
          src={ticket.beforeMediaPreview}
          alt={`Leak reported at ${ticket.fixtureName}`}
          className="w-full h-full object-cover group-active:scale-[1.01] transition-transform"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-3 py-2.5 flex items-center justify-between">
          <span className="text-xs font-medium text-white flex items-center gap-1.5">
            {ticket.mediaType === 'video' ? (
              <>
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Video-verified high flow clip</span>
              </>
            ) : (
              <span>Photo evidence · Tap to zoom</span>
            )}
          </span>
          <span className="font-mono text-[11px] font-semibold text-white/90 tabular-nums">
            {ticket.estimatedLossLph} L/hr
          </span>
        </div>
      </button>

      {lightboxSrc && (
        <MediaLightbox
          src={lightboxSrc.src}
          label={lightboxSrc.label}
          onClose={() => setLightboxSrc(null)}
        />
      )}
    </>
  );
}

function MediaLightbox({
  src,
  label,
  isVideo,
  onClose,
}: {
  src: string;
  label: string;
  isVideo?: boolean;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B1F33]/90 backdrop-blur-sm flex flex-col items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[410px] bg-white rounded-3xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
          <p className="text-xs font-semibold text-[#0B1F33] truncate pr-2">{label}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="bg-black">
          {isVideo ? (
            <video src={src} controls autoPlay playsInline className="w-full max-h-[65vh] object-contain" />
          ) : (
            <SafeImage src={src} alt={label} className="w-full max-h-[65vh] object-contain" />
          )}
        </div>
      </div>
    </div>
  );
}
