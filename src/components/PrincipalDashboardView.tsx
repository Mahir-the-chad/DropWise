import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {DEFAULT_PLUMBER_NAME, SCHOOL_NAME} from '../data/initialData';
import type {ImpactStats, LeakTicket, NotificationLogEntry} from '../types';
import {formatDuration, formatNumberIN, formatRelativeTime, formatTimeShort} from '../utils/media';

interface PrincipalDashboardViewProps {
  mode: 'overview' | 'alerts';
  impact: ImpactStats;
  tickets: LeakTicket[];
  notifications: NotificationLogEntry[];
  onJumpToAlerts: () => void;
}

const SLA_TARGET_MINUTES = 120; // 2 hours target SLA

export function PrincipalDashboardView({
  mode,
  impact,
  tickets,
  notifications,
  onJumpToAlerts,
}: PrincipalDashboardViewProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [logFilter, setLogFilter] = useState<'all' | 'WhatsApp + SMS' | 'Principal Alert'>('all');

  useEffect(() => {
    const interval = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(interval);
  }, []);

  const openTickets = useMemo(
    () =>
      tickets
        .filter((t) => t.status === 'open')
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [tickets]
  );

  const openCriticalCount = openTickets.filter((t) => t.priority === 'critical').length;

  const oldestOpenMinutes = useMemo(() => {
    if (openTickets.length === 0) return 0;
    const oldest = openTickets[0];
    return Math.max(1, Math.round((nowMs - new Date(oldest.createdAt).getTime()) / 60000));
  }, [openTickets, nowMs]);

  const filteredNotifications = useMemo(() => {
    if (logFilter === 'all') return notifications;
    return notifications.filter((n) => n.channel === logFilter);
  }, [notifications, logFilter]);

  if (mode === 'alerts') {
    return (
      <div className="px-4 pt-3.5 pb-6 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-[#0B1F33]">Automated Notification Log</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              WhatsApp &amp; SMS alerts sent to {DEFAULT_PLUMBER_NAME} + Principal audit trail
            </p>
          </div>
          <span className="font-mono text-xs font-bold text-[#0284C7] tabular-nums shrink-0 mt-1">
            {notifications.length} sent
          </span>
        </div>

        {/* Channel Filter */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-slate-200/70">
          {(['all', 'WhatsApp + SMS', 'Principal Alert'] as const).map((channel) => (
            <button
              key={channel}
              type="button"
              onClick={() => setLogFilter(channel)}
              className={`min-h-[38px] px-2 rounded-xl text-[11px] font-semibold transition truncate ${
                logFilter === channel
                  ? 'bg-white text-[#0B1F33] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B1F33]'
              }`}
            >
              {channel === 'all' ? 'All Alerts' : channel}
            </button>
          ))}
        </div>

        {/* Scrollable Notification Feed */}
        <div className="space-y-3">
          {filteredNotifications.map((entry) => (
            <article
              key={entry.id}
              className="rounded-3xl bg-white border border-slate-200/90 p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B1F33]">
                  {entry.channel === 'WhatsApp + SMS' ? (
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Bell className="w-3.5 h-3.5 text-[#0284C7]" />
                  )}
                  <span>{entry.channel}</span>
                </span>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {formatTimeShort(entry.timestamp)} · {formatRelativeTime(entry.timestamp, nowMs)}
                </span>
              </div>

              <p className="text-xs font-semibold text-slate-600">
                To: <span className="text-[#0B1F33]">{entry.recipient}</span>
              </p>

              <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 rounded-2xl px-3.5 py-2.5 border border-slate-100">
                {entry.message}
              </p>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
                <span className="font-mono">
                  {entry.ticketId} · {entry.fixtureId}
                </span>
                <span
                  className={`font-semibold ${
                    entry.priority === 'critical'
                      ? 'text-red-600'
                      : entry.priority === 'resolved'
                      ? 'text-emerald-700'
                      : 'text-amber-700'
                  }`}
                >
                  {entry.priority === 'critical'
                    ? 'Critical Escalation'
                    : entry.priority === 'resolved'
                    ? 'Closure Verified'
                    : 'Standard Dispatch'}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  // Overview Mode
  const slaRemaining = Math.max(0, SLA_TARGET_MINUTES - oldestOpenMinutes);
  const slaBreached = openTickets.length > 0 && oldestOpenMinutes > SLA_TARGET_MINUTES;

  return (
    <div className="px-4 pt-3.5 pb-6 space-y-5">
      {/* Principal Header Banner */}
      <section className="rounded-3xl bg-[#0B1F33] text-white p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-sky-200/80">Principal Operations Console</p>
            <h1 className="text-base font-bold text-white truncate mt-0.5">{SCHOOL_NAME}</h1>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-[#0284C7]/25 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-sky-300" />
          </div>
        </div>

        {/* 2x2 Principal KPI Summary Cards */}
        <div className="grid grid-cols-2 gap-2.5 mt-3.5">
          <div className="rounded-2xl bg-white/[0.06] border border-white/[0.08] p-3">
            <p className="text-[11px] text-sky-200/80">Open Critical Leaks</p>
            <p
              className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
                openCriticalCount > 0 ? 'text-red-300' : 'text-emerald-300'
              }`}
            >
              {openCriticalCount}
            </p>
          </div>

          <div className="rounded-2xl bg-white/[0.06] border border-white/[0.08] p-3">
            <p className="text-[11px] text-sky-200/80">Active SLA Timer</p>
            <p
              className={`mt-1 font-mono text-lg font-bold tabular-nums ${
                openTickets.length === 0
                  ? 'text-emerald-300'
                  : slaBreached
                  ? 'text-red-300'
                  : 'text-amber-300'
              }`}
            >
              {openTickets.length === 0
                ? 'All Clear'
                : slaBreached
                ? `+${formatDuration(oldestOpenMinutes - SLA_TARGET_MINUTES)} over`
                : `${formatDuration(slaRemaining)} left`}
            </p>
          </div>

          <div className="rounded-2xl bg-white/[0.06] border border-white/[0.08] p-3">
            <p className="text-[11px] text-sky-200/80">Avg Plumber Response</p>
            <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
              {formatDuration(impact.avgFixMinutes)}
            </p>
          </div>

          <div className="rounded-2xl bg-white/[0.06] border border-white/[0.08] p-3">
            <p className="text-[11px] text-sky-200/80">Total Campus Saved</p>
            <p className="mt-1 font-mono text-lg font-bold text-emerald-300 tabular-nums">
              {formatNumberIN(impact.waterSavedLiters)} L
            </p>
          </div>
        </div>
      </section>

      {/* Open Tickets SLA Watchlist */}
      <section aria-label="Open tickets SLA watchlist" className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-sm font-bold text-[#0B1F33]">Live SLA Watchlist (2h Target)</h2>
          <span className="text-xs text-slate-500">{openTickets.length} active</span>
        </div>

        {openTickets.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200 p-6 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-1.5" />
            <p className="text-sm font-bold text-[#0B1F33]">Zero open leaks on campus</p>
            <p className="text-xs text-slate-500 mt-0.5">100% within SLA compliance</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {openTickets.map((ticket) => {
              const elapsed = Math.max(
                1,
                Math.round((nowMs - new Date(ticket.createdAt).getTime()) / 60000)
              );
              const pct = Math.min(100, Math.round((elapsed / SLA_TARGET_MINUTES) * 100));
              const isOver = elapsed > SLA_TARGET_MINUTES;
              return (
                <div
                  key={ticket.id}
                  className="rounded-3xl bg-white border border-slate-200/90 p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold text-[#0284C7]">
                        {ticket.id} · {ticket.fixtureId}
                      </p>
                      <h3 className="text-sm font-bold text-[#0B1F33] mt-0.5 truncate">
                        {ticket.fixtureName}
                      </h3>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold shrink-0 whitespace-nowrap ${
                        ticket.priority === 'critical' ? 'text-red-600' : 'text-amber-700'
                      }`}
                    >
                      {ticket.priority === 'critical' ? (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      <span>~{ticket.estimatedLossLph} L/hr</span>
                    </span>
                  </div>

                  {/* SLA Progress Bar */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-slate-500">Assigned: {DEFAULT_PLUMBER_NAME}</span>
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          isOver ? 'text-red-600' : 'text-[#0B1F33]'
                        }`}
                      >
                        {formatDuration(elapsed)} elapsed / 2h SLA
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isOver || ticket.priority === 'critical' ? 'bg-red-500' : 'bg-[#0284C7]'
                        }`}
                        style={{width: `${pct}%`}}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Latest Automated Alerts Preview */}
      <section aria-label="Latest alerts preview" className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-sm font-bold text-[#0B1F33]">Latest Plumber Dispatches</h2>
          <button
            type="button"
            onClick={onJumpToAlerts}
            className="min-h-[36px] px-2 text-xs font-semibold text-[#0284C7] hover:underline"
          >
            View all ({notifications.length})
          </button>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200/90 divide-y divide-slate-100">
          {notifications.slice(0, 3).map((entry) => (
            <div key={entry.id} className="p-3.5 space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#0B1F33]">{entry.channel}</span>
                <span className="font-mono text-slate-400 tabular-nums">
                  {formatRelativeTime(entry.timestamp, nowMs)}
                </span>
              </div>
              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{entry.message}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
