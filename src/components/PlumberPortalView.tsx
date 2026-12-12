import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  FolderOpen,
  MapPin,
  Navigation,
  Phone,
  Wrench,
  X,
} from 'lucide-react';
import {useMemo, useRef, useState} from 'react';
import {DEFAULT_PLUMBER_NAME, DEFAULT_PLUMBER_PHONE, DEFAULT_PLUMBER_ROLE} from '../data/initialData';
import type {ResolveLeakPayload} from '../hooks/useDropWiseStore';
import type {FixtureLocation, LeakTicket} from '../types';
import {compressImageFile, formatDuration, formatNumberIN, formatRelativeTime} from '../utils/media';
import {SafeImage, TicketMediaDisplay} from './MediaPreview';

interface PlumberPortalViewProps {
  mode: 'queue' | 'completed';
  tickets: LeakTicket[];
  fixtures: FixtureLocation[];
  onResolveTicket: (payload: ResolveLeakPayload) => void;
}

export function PlumberPortalView({
  mode,
  tickets,
  fixtures,
  onResolveTicket,
}: PlumberPortalViewProps) {
  const [infoTicket, setInfoTicket] = useState<LeakTicket | null>(null);
  const [proofTicket, setProofTicket] = useState<LeakTicket | null>(null);
  const [afterPhotoDataUrl, setAfterPhotoDataUrl] = useState<string>('');
  const [compressing, setCompressing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const openTickets = useMemo(() => {
    return tickets
      .filter((t) => t.status === 'open')
      .sort((a, b) => {
        // Critical (Video-Verified) strictly at top
        if (a.priority !== b.priority) return a.priority === 'critical' ? -1 : 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [tickets]);

  const resolvedTickets = useMemo(() => {
    return tickets
      .filter((t) => t.status === 'resolved')
      .sort(
        (a, b) =>
          new Date(b.resolvedAt || b.createdAt).getTime() -
          new Date(a.resolvedAt || a.createdAt).getTime()
      );
  }, [tickets]);

  const criticalCount = openTickets.filter((t) => t.priority === 'critical').length;

  const openProofFlow = (ticket: LeakTicket) => {
    setProofTicket(ticket);
    setAfterPhotoDataUrl('');
    setUploadError(null);
    // Open native rear camera immediately for on-site workflow
    window.setTimeout(() => {
      cameraInputRef.current?.click();
    }, 80);
  };

  const handleAfterPhotoSelected = async (file: File | undefined) => {
    if (!file) return;
    setCompressing(true);
    setUploadError(null);
    try {
      const compressed = await compressImageFile(file, 500, 0.65);
      setAfterPhotoDataUrl(compressed);
      navigator.vibrate?.(50);
    } catch {
      setUploadError('Could not process photo. Please retake the after-repair photo.');
    } finally {
      setCompressing(false);
    }
  };

  const handleConfirmClose = () => {
    if (!proofTicket || !afterPhotoDataUrl) return;
    onResolveTicket({
      ticketId: proofTicket.id,
      afterPhoto: afterPhotoDataUrl,
    });
    setProofTicket(null);
    setAfterPhotoDataUrl('');
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  };

  const getFixtureDetails = (fixtureId: string) =>
    fixtures.find((f) => f.id === fixtureId);

  return (
    <div className="px-4 pt-3.5 pb-6 space-y-4">
      {/* Hidden Mandatory Rear-Camera & Gallery Inputs for After-Repair Photo */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleAfterPhotoSelected(e.target.files?.[0])}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleAfterPhotoSelected(e.target.files?.[0])}
      />

      {/* Plumber Identity Header */}
      <section className="rounded-3xl bg-[#0B1F33] text-white p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-sky-200/80">{DEFAULT_PLUMBER_ROLE}</p>
            <h1 className="text-lg font-bold text-white truncate">{DEFAULT_PLUMBER_NAME}</h1>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#0284C7]/25 flex items-center justify-center shrink-0">
            <Wrench className="w-5 h-5 text-sky-300" />
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="font-mono text-lg font-bold text-red-300 tabular-nums">{criticalCount}</p>
            <p className="text-[11px] text-sky-200/80">Critical</p>
          </div>
          <div>
            <p className="font-mono text-lg font-bold text-white tabular-nums">{openTickets.length}</p>
            <p className="text-[11px] text-sky-200/80">Open Jobs</p>
          </div>
          <div>
            <p className="font-mono text-lg font-bold text-emerald-300 tabular-nums">
              {resolvedTickets.length}
            </p>
            <p className="text-[11px] text-sky-200/80">Verified Fixed</p>
          </div>
        </div>
      </section>

      {mode === 'queue' ? (
        <section aria-label="Active repair queue" className="space-y-3.5">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-base font-bold text-[#0B1F33]">Priority Repair Queue</h2>
            <span className="text-xs text-slate-500">Critical sorted first</span>
          </div>

          {openTickets.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center">
              <CheckCircle2 className="w-9 h-9 text-emerald-600 mx-auto mb-2" />
              <h3 className="text-base font-bold text-[#0B1F33]">All Campus Leaks Fixed</h3>
              <p className="text-xs text-slate-500 mt-1">
                No pending water tickets at Universal High School, Ghatkopar.
              </p>
            </div>
          ) : (
            openTickets.map((ticket) => (
              <article
                key={ticket.id}
                className="rounded-3xl bg-white border border-slate-200 p-4 space-y-3.5"
              >
                {/* Top metadata & priority */}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-500 truncate">
                    <span className="font-mono font-bold text-[#0B1F33]">{ticket.id}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{ticket.fixtureId}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatRelativeTime(ticket.createdAt)}</span>
                  </div>

                  {ticket.priority === 'critical' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600 shrink-0 whitespace-nowrap">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Critical · {ticket.estimatedLossLph} L/hr</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 shrink-0 whitespace-nowrap">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Standard · {ticket.estimatedLossLph} L/hr</span>
                    </span>
                  )}
                </div>

                {/* Fixture Heading + One-tap Call/Directions Button */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#0B1F33] leading-snug">
                      {ticket.fixtureName}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {ticket.fixtureWing} · Reported by {ticket.reporterName}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setInfoTicket(ticket)}
                    className="min-h-[44px] px-3 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-200/80 text-[#0369A1] text-xs font-semibold flex items-center gap-1.5 shrink-0 whitespace-nowrap active:scale-[0.97] transition"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Call / Directions</span>
                  </button>
                </div>

                {/* Student Photo / Video Evidence */}
                <TicketMediaDisplay ticket={ticket} />

                {ticket.notes && (
                  <p className="text-xs text-slate-600 bg-slate-50 rounded-2xl px-3.5 py-2.5 border border-slate-100">
                    {ticket.notes}
                  </p>
                )}

                {/* Primary Plumber Action */}
                <button
                  type="button"
                  onClick={() => openProofFlow(ticket)}
                  className="w-full min-h-[54px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition"
                >
                  <Camera className="w-5 h-5" />
                  <span>Mark Fixed &amp; Upload Proof</span>
                </button>
              </article>
            ))
          )}
        </section>
      ) : (
        <section aria-label="Completed repairs" className="space-y-3.5">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-base font-bold text-[#0B1F33]">Verified Before vs. After Log</h2>
            <span className="text-xs text-slate-500">{resolvedTickets.length} closed</span>
          </div>

          {resolvedTickets.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center">
              <p className="text-sm font-semibold text-[#0B1F33]">No completed repairs yet</p>
            </div>
          ) : (
            resolvedTickets.map((ticket) => (
              <article
                key={ticket.id}
                className="rounded-3xl bg-white border border-slate-200 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-[#0B1F33]">
                    {ticket.id} · {ticket.fixtureId}
                  </span>
                  <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                    +{formatNumberIN(ticket.waterSavedOnFix ?? 144)} L saved
                  </span>
                </div>

                <div>
                  <h3 className="text-[15px] font-bold text-[#0B1F33] leading-snug">
                    {ticket.fixtureName}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Fixed in {formatDuration(ticket.fixDurationMinutes ?? 60)} ·{' '}
                    {formatRelativeTime(ticket.resolvedAt || ticket.createdAt)}
                  </p>
                </div>

                <TicketMediaDisplay ticket={ticket} />
              </article>
            ))
          )}
        </section>
      )}

      {/* Call / On-Site Directions Bottom Sheet */}
      {infoTicket && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0B1F33]/55 backdrop-blur-xs"
          onClick={() => setInfoTicket(null)}
        >
          <div
            className="w-full max-w-[430px] rounded-t-3xl bg-white p-5 pb-6 shadow-2xl border-t border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-bold text-[#0284C7]">{infoTicket.fixtureId}</p>
                <h3 className="text-base font-bold text-[#0B1F33] mt-0.5">
                  {infoTicket.fixtureName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInfoTicket(null)}
                aria-label="Close directions sheet"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0B1F33]">
                <MapPin className="w-4 h-4 text-[#0284C7]" />
                <span>On-Site Directions</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {getFixtureDetails(infoTicket.fixtureId)?.directions ||
                  `${infoTicket.fixtureWing} — check fixture tag ${infoTicket.fixtureId}.`}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={`tel:${DEFAULT_PLUMBER_PHONE.replace(/\s+/g, '')}`}
                className="min-h-[50px] rounded-2xl bg-[#0284C7] text-white text-xs font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition"
              >
                <Phone className="w-4 h-4" />
                <span>Call Maintenance Desk</span>
              </a>
              <button
                type="button"
                onClick={() => setInfoTicket(null)}
                className="min-h-[50px] rounded-2xl bg-slate-100 text-[#0B1F33] text-xs font-bold active:scale-[0.98] transition"
              >
                Back to Queue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mandatory After-Repair Proof Upload Bottom Sheet */}
      {proofTicket && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0B1F33]/60 backdrop-blur-xs"
          onClick={() => setProofTicket(null)}
        >
          <div
            className="w-full max-w-[430px] rounded-t-3xl bg-white p-5 pb-6 shadow-2xl border-t border-slate-200 space-y-4 max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto" />

            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-bold text-emerald-700">
                  {proofTicket.id} · Mandatory Repair Proof
                </p>
                <h3 className="text-base font-bold text-[#0B1F33] mt-0.5">
                  {proofTicket.fixtureName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setProofTicket(null)}
                aria-label="Cancel repair closure"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!afterPhotoDataUrl ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Capture a clear photo of the dry, repaired fixture to close this ticket and update UHS Ghatkopar&apos;s Water Saved counter.
                </p>
                <button
                  type="button"
                  disabled={compressing}
                  onClick={() => cameraInputRef.current?.click()}
                  className="w-full min-h-[56px] rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition"
                >
                  <Camera className="w-5 h-5" />
                  <span>{compressing ? 'Compressing photo...' : 'Capture After-Repair Photo'}</span>
                </button>
                <button
                  type="button"
                  disabled={compressing}
                  onClick={() => galleryInputRef.current?.click()}
                  className="w-full min-h-[44px] rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 flex items-center justify-center gap-1.5"
                >
                  <FolderOpen className="w-4 h-4" />
                  <span>Or choose repair photo from gallery</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                {/* Live Before vs. After Preview */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                    <SafeImage
                      src={proofTicket.beforeMediaPreview}
                      alt="Before repair"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1.5 left-2 text-[11px] font-bold text-white drop-shadow">
                      Before
                    </span>
                  </div>
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-emerald-300">
                    <SafeImage
                      src={afterPhotoDataUrl}
                      alt="After repair proof"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1.5 left-2 text-[11px] font-bold text-emerald-200 drop-shadow">
                      After Fix
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900">
                  Closing will credit{' '}
                  <strong className="font-mono">
                    +{formatNumberIN(proofTicket.priority === 'critical' ? 560 : 144)} L
                  </strong>{' '}
                  prevented water loss to Universal High School, Ghatkopar and notify the Principal.
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="min-h-[50px] rounded-2xl bg-slate-100 text-[#0B1F33] text-xs font-bold active:scale-[0.98] transition"
                  >
                    Retake Photo
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmClose}
                    className="min-h-[50px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify &amp; Close</span>
                  </button>
                </div>
              </div>
            )}

            {uploadError && (
              <p className="text-xs font-medium text-red-600">{uploadError}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
