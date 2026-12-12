import {AlertTriangle, CheckCircle2, Clock, Droplets} from 'lucide-react';
import {useMemo, useState} from 'react';
import {SCHOOL_NAME} from '../data/initialData';
import type {FixtureLocation, ImpactStats, LeakTicket} from '../types';
import {formatDuration, formatNumberIN, formatRelativeTime} from '../utils/media';
import {HeroQrScannerCard} from './HeroQrScannerCard';
import {TicketMediaDisplay} from './MediaPreview';

interface HomeViewProps {
  fixtures: FixtureLocation[];
  impact: ImpactStats;
  tickets: LeakTicket[];
  scannerSuspended: boolean;
  onFixtureDetected: (fixture: FixtureLocation) => void;
}

export function HomeView({
  fixtures,
  impact,
  tickets,
  scannerSuspended,
  onFixtureDetected,
}: HomeViewProps) {
  const [filter, setFilter] = useState<'all' | 'open' | 'resolved'>('all');

  const waterCans = Math.floor(impact.waterSavedLiters / 20);
  const openCount = useMemo(() => tickets.filter((t) => t.status === 'open').length, [tickets]);

  const filteredTickets = useMemo(() => {
    const list =
      filter === 'all'
        ? tickets
        : tickets.filter((t) => (filter === 'open' ? t.status === 'open' : t.status === 'resolved'));
    return [...list].sort((a, b) => {
      if (a.status !== b.status) return a.status === 'open' ? -1 : 1;
      if (a.status === 'open' && a.priority !== b.priority) {
        return a.priority === 'critical' ? -1 : 1;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [tickets, filter]);

  return (
    <div className="px-4 pt-3.5 pb-6 space-y-5">
      {/* 1. Prominent Hero Live Campus QR Scanner */}
      <HeroQrScannerCard
        fixtures={fixtures}
        onFixtureDetected={onFixtureDetected}
        suspended={scannerSuspended}
      />

      {/* 2. Compact 2x2 UHS Ghatkopar Pilot Impact Card */}
      <section
        aria-label="UHS Ghatkopar Pilot Impact"
        className="rounded-3xl bg-white border border-slate-200/90 p-4 space-y-3"
      >
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold tracking-tight text-[#0B1F33] truncate">
              UHS Ghatkopar Pilot Impact
            </h2>
            <p className="text-[11px] text-slate-500 truncate mt-0.5">{SCHOOL_NAME}</p>
          </div>
          <span className="font-mono text-xs font-bold text-[#0284C7] tabular-nums shrink-0">
            {openCount} open
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3">
            <p className="text-[11px] font-medium text-slate-500">Water Saved (This Term)</p>
            <p className="mt-1 font-mono text-lg font-bold text-[#0B1F33] tabular-nums tracking-tight">
              {formatNumberIN(impact.waterSavedLiters)}{' '}
              <span className="text-xs font-sans font-semibold text-slate-600">Liters</span>
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3">
            <p className="text-[11px] font-medium text-slate-500">Estimated Cost Saved</p>
            <p className="mt-1 font-mono text-lg font-bold text-emerald-700 tabular-nums tracking-tight">
              ₹{formatNumberIN(impact.costSavedInr)}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3">
            <p className="text-[11px] font-medium text-slate-500">Leaks Resolved</p>
            <p className="mt-1 font-mono text-lg font-bold text-[#0B1F33] tabular-nums leading-tight">
              {impact.leaksFixed}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
              Avg. Fix: {formatDuration(impact.avgFixMinutes)}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3">
            <p className="text-[11px] font-medium text-slate-500">Drinking Water Equiv.</p>
            <p className="mt-1 font-mono text-lg font-bold text-[#0284C7] tabular-nums leading-tight">
              {formatNumberIN(waterCans)}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">Water Cans (20L)</p>
          </div>
        </div>
      </section>

      {/* 3. Active Campus Leaks Feed */}
      <section aria-label="Active Campus Leaks" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#0B1F33]">Active Campus Leaks</h2>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70">
            {(['all', 'open', 'resolved'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold capitalize transition whitespace-nowrap ${
                  filter === tab
                    ? 'bg-white text-[#0B1F33] shadow-xs'
                    : 'text-slate-600 hover:text-[#0B1F33]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {filteredTickets.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center">
            <Droplets className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-[#0B1F33]">No leaks in this view</p>
            <p className="text-xs text-slate-500 mt-1">
              Scan any fixture QR above to report a campus water leak.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredTickets.map((ticket) => (
              <article
                key={ticket.id}
                className="rounded-3xl bg-white border border-slate-200/90 p-4 space-y-3"
              >
                {/* Quiet unboxed metadata header */}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-500 min-w-0 truncate">
                    <span className="font-mono font-semibold text-[#0B1F33]">{ticket.id}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-600">{ticket.fixtureId}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatRelativeTime(ticket.createdAt)}</span>
                  </div>

                  {ticket.status === 'resolved' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0 whitespace-nowrap">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Resolved</span>
                    </span>
                  ) : ticket.priority === 'critical' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600 shrink-0 whitespace-nowrap">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Critical</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 shrink-0 whitespace-nowrap">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Standard</span>
                    </span>
                  )}
                </div>

                {/* Primary Title */}
                <div>
                  <h3 className="text-[15px] font-bold text-[#0B1F33] leading-snug">
                    {ticket.fixtureName}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Reported by {ticket.reporterName} · +{ticket.ecoPointsAwarded} Eco-Points
                  </p>
                </div>

                {/* Photo / Video / Before-After Media */}
                <TicketMediaDisplay ticket={ticket} />

                {/* Assessment / Resolution Footer */}
                {ticket.status === 'resolved' ? (
                  <div className="pt-1 flex items-center justify-between gap-2 text-xs text-slate-600 border-t border-slate-100">
                    <span>
                      Fixed by <strong className="text-[#0B1F33]">{ticket.resolvedBy}</strong> in{' '}
                      <span className="font-mono font-semibold tabular-nums">
                        {formatDuration(ticket.fixDurationMinutes ?? 60)}
                      </span>
                    </span>
                    <span className="font-mono font-semibold text-emerald-700 tabular-nums shrink-0">
                      +{formatNumberIN(ticket.waterSavedOnFix ?? 144)} L saved
                    </span>
                  </div>
                ) : (
                  <div
                    className={`rounded-2xl px-3 py-2.5 text-xs font-medium leading-relaxed ${
                      ticket.priority === 'critical'
                        ? 'bg-red-50 text-red-900 border border-red-100'
                        : 'bg-amber-50 text-amber-950 border border-amber-100'
                    }`}
                  >
                    {ticket.aiAssessment}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
