import {Award, CheckCircle2, Droplets, Trophy} from 'lucide-react';
import type {EcoChampion, LeakTicket} from '../types';
import {formatNumberIN, formatRelativeTime} from '../utils/media';

interface LeaderboardViewProps {
  champions: EcoChampion[];
  tickets: LeakTicket[];
}

export function LeaderboardView({champions, tickets}: LeaderboardViewProps) {
  const topThree = champions.slice(0, 3);
  const totalPoints = champions.reduce((acc, c) => acc + c.points, 0);

  return (
    <div className="px-4 pt-3.5 pb-6 space-y-5">
      {/* Header Summary */}
      <section className="rounded-3xl bg-[#0B1F33] text-white p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-white">Student Eco-Champions</h1>
            <p className="text-xs text-sky-200/80 mt-0.5">
              Universal High School, Ghatkopar · Term Leaderboard
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#0284C7]/25 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5 text-sky-300" />
          </div>
        </div>

        <div className="mt-3.5 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
          <span className="text-sky-200/80">Video report: +100 pts · Photo: +50 pts</span>
          <span className="font-mono font-bold text-emerald-300 tabular-nums">
            {formatNumberIN(totalPoints)} pts
          </span>
        </div>
      </section>

      {/* Top 3 Compact Spotlight Row */}
      {topThree.length > 0 && (
        <section aria-label="Top three students" className="grid grid-cols-3 gap-2">
          {topThree.map((student, index) => (
            <div
              key={student.id}
              className={`rounded-2xl p-3 text-center border ${
                index === 0
                  ? 'bg-sky-50 border-sky-200'
                  : 'bg-white border-slate-200/90'
              }`}
            >
              <p className="font-mono text-xs font-bold text-[#0284C7]">#{index + 1}</p>
              <p className="text-xs font-bold text-[#0B1F33] mt-1 truncate">{student.name}</p>
              <p className="text-[11px] text-slate-500 truncate">{student.classDiv}</p>
              <p className="mt-2 font-mono text-sm font-bold text-[#0B1F33] tabular-nums">
                {student.points}
                <span className="text-[10px] font-sans font-medium text-slate-500"> pts</span>
              </p>
            </div>
          ))}
        </section>
      )}

      {/* Full Ranked List */}
      <section aria-label="All Eco-Champions" className="rounded-3xl bg-white border border-slate-200/90 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0B1F33]">Campus Rankings</h2>
          <span className="text-xs text-slate-500">{champions.length} contributors</span>
        </div>

        <ul className="divide-y divide-slate-100">
          {champions.map((student, idx) => (
            <li key={student.id} className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-7 h-7 rounded-xl font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                    idx === 0
                      ? 'bg-[#0B1F33] text-white'
                      : idx < 3
                      ? 'bg-sky-100 text-[#0369A1]'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0B1F33] truncate">{student.name}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {student.classDiv} · {student.reportsCount}{' '}
                    {student.reportsCount === 1 ? 'report' : 'reports'}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="font-mono text-sm font-bold text-[#0284C7] tabular-nums">
                  {student.points} pts
                </p>
                <p className="text-[11px] text-slate-400">
                  {formatRelativeTime(student.lastActive)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Recent School Activity */}
      <section aria-label="Recent campus activity" className="space-y-2.5">
        <h2 className="text-sm font-bold text-[#0B1F33] px-1">Recent School Activity</h2>
        <div className="rounded-3xl bg-white border border-slate-200/90 divide-y divide-slate-100">
          {tickets.slice(0, 6).map((ticket) => (
            <div key={ticket.id} className="px-4 py-3 flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                  ticket.status === 'resolved'
                    ? 'bg-emerald-50 text-emerald-700'
                    : ticket.priority === 'critical'
                    ? 'bg-red-50 text-red-600'
                    : 'bg-sky-50 text-[#0284C7]'
                }`}
              >
                {ticket.status === 'resolved' ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : ticket.priority === 'critical' ? (
                  <Droplets className="w-4 h-4" />
                ) : (
                  <Award className="w-4 h-4" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#0B1F33] leading-snug">
                  {ticket.status === 'resolved'
                    ? `${ticket.fixtureName} repaired`
                    : `${ticket.reporterName} reported ${ticket.fixtureName}`}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {ticket.status === 'resolved'
                    ? `Verified by ${ticket.resolvedBy} · +${formatNumberIN(ticket.waterSavedOnFix ?? 144)} L saved`
                    : `${ticket.priority === 'critical' ? 'Critical Video Alert' : 'Standard Drip'} · +${ticket.ecoPointsAwarded} Eco-Points`}
                </p>
              </div>

              <span className="text-[11px] text-slate-400 shrink-0 whitespace-nowrap">
                {formatRelativeTime(ticket.resolvedAt || ticket.createdAt)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
