import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ClipboardCheck,
  LayoutDashboard,
  Lock,
  ScanLine,
  ShieldCheck,
  Trophy,
  Wrench,
  X,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {HomeView} from './components/HomeView';
import {LeaderboardView} from './components/LeaderboardView';
import {PlumberPortalView} from './components/PlumberPortalView';
import {PrincipalDashboardView} from './components/PrincipalDashboardView';
import {OfflineIndicator, PWAInstallButton} from './components/PWAControls';
import {ReportLeakSheet} from './components/ReportLeakSheet';
import {RolePinModal} from './components/RolePinModal';
import {SCHOOL_NAME} from './data/initialData';
import {useDropWiseStore} from './hooks/useDropWiseStore';
import type {AppTab, FixtureLocation, UserRole} from './types';

interface NavTabItem {
  id: AppTab;
  label: string;
  icon: typeof ScanLine;
  badgeCount?: number;
}

export default function App() {
  const {
    fixtures,
    tickets,
    champions,
    notifications,
    impact,
    banner,
    dismissBanner,
    submitLeakReport,
    resolveLeakTicket,
  } = useDropWiseStore();

  const [role, setRole] = useState<UserRole>('student');
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [reportingFixture, setReportingFixture] = useState<FixtureLocation | null>(null);

  const openCount = useMemo(
    () => tickets.filter((t) => t.status === 'open').length,
    [tickets]
  );

  const handleRoleSwitch = (nextRole: UserRole) => {
    setRole(nextRole);
    if (nextRole === 'student') setActiveTab('home');
    if (nextRole === 'plumber') setActiveTab('queue');
    if (nextRole === 'principal') setActiveTab('overview');
  };

  const navTabs: NavTabItem[] = useMemo(() => {
    if (role === 'plumber') {
      return [
        {id: 'queue', label: 'Repair Queue', icon: Wrench, badgeCount: openCount},
        {id: 'completed', label: 'Completed', icon: ClipboardCheck},
      ];
    }
    if (role === 'principal') {
      return [
        {id: 'overview', label: 'Overview', icon: LayoutDashboard},
        {id: 'alerts', label: 'Alerts Log', icon: Bell, badgeCount: notifications.length},
      ];
    }
    return [
      {id: 'home', label: 'Scan & Home', icon: ScanLine},
      {id: 'leaderboard', label: 'Leaderboard', icon: Trophy},
    ];
  }, [role, openCount, notifications.length]);

  const handleFixtureDetected = (fixture: FixtureLocation) => {
    setReportingFixture(fixture);
  };

  const handleLeakSubmitted = (payload: Parameters<typeof submitLeakReport>[0]) => {
    submitLeakReport(payload);
    if (role === 'student') {
      setActiveTab('home');
    }
  };

  return (
    <div className="min-h-dvh w-full bg-[#E6EDF3] flex justify-center">
      {/* Centered Smartphone App Shell (360px-430px) */}
      <div className="w-full max-w-[430px] min-h-dvh bg-[#F4F7FA] flex flex-col relative sm:shadow-[0_24px_64px_-16px_rgba(11,31,51,0.22)] sm:border-x sm:border-slate-300/60">
        {/* Compact Sticky Top Bar (56px) */}
        <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#0B1F33] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none" aria-hidden="true">
                <path
                  d="M16 4C16 4 7.5 13.4 7.5 19.4C7.5 24.1 11.3 28 16 28C20.7 28 24.5 24.1 24.5 19.4C24.5 13.4 16 4 16 4Z"
                  fill="#0284C7"
                />
                <path
                  d="M12.4 19.5C12.4 21.5 14 23.1 16 23.1"
                  stroke="#E0F2FE"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-[15px] font-extrabold tracking-tight text-[#0B1F33] whitespace-nowrap">
                  DropWise
                </span>
                {role !== 'student' && (
                  <span className="text-[11px] font-semibold text-[#0284C7] whitespace-nowrap">
                    · {role === 'plumber' ? 'Plumber' : 'Principal'}
                  </span>
                )}
              </div>
              <p className="text-[11px] font-medium text-slate-500 truncate leading-tight">
                {SCHOOL_NAME}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => setPinModalOpen(true)}
              aria-label="Switch staff role"
              className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center transition active:scale-[0.95] ${
                role === 'student'
                  ? 'text-slate-500 hover:bg-slate-100 hover:text-[#0B1F33]'
                  : 'bg-[#0B1F33] text-white'
              }`}
            >
              {role === 'principal' ? (
                <ShieldCheck className="w-4 h-4" />
              ) : role === 'plumber' ? (
                <Wrench className="w-4 h-4" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
            </button>
          </div>
        </header>

        {/* Mobile Push-Style Notification Banner */}
        {banner && (
          <div
            role="status"
            aria-live="polite"
            className="fixed top-[64px] left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-[404px]"
          >
            <div
              className={`rounded-2xl p-3.5 shadow-xl border flex items-start gap-3 bg-[#0B1F33] text-white ${
                banner.tone === 'critical'
                  ? 'border-red-400/40'
                  : banner.tone === 'success'
                  ? 'border-emerald-400/40'
                  : 'border-sky-400/40'
              }`}
            >
              <div className="shrink-0 mt-0.5">
                {banner.tone === 'critical' ? (
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                ) : banner.tone === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : (
                  <Bell className="w-5 h-5 text-sky-400" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white leading-snug">{banner.title}</p>
                <p className="text-[11px] text-sky-100/85 mt-0.5 leading-relaxed">{banner.body}</p>
              </div>
              <button
                type="button"
                onClick={dismissBanner}
                aria-label="Dismiss notification"
                className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-white/70 hover:text-white shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Offline Indicator */}
        <OfflineIndicator />

        {/* Main Scrollable Viewport Content */}
        <main className="flex-1 pb-[76px]">
          {role === 'student' && activeTab === 'home' && (
            <HomeView
              fixtures={fixtures}
              impact={impact}
              tickets={tickets}
              scannerSuspended={Boolean(reportingFixture || pinModalOpen)}
              onFixtureDetected={handleFixtureDetected}
            />
          )}

          {role === 'student' && activeTab === 'leaderboard' && (
            <LeaderboardView champions={champions} tickets={tickets} />
          )}

          {role === 'plumber' && (activeTab === 'queue' || activeTab === 'completed') && (
            <PlumberPortalView
              mode={activeTab}
              tickets={tickets}
              fixtures={fixtures}
              onResolveTicket={resolveLeakTicket}
            />
          )}

          {role === 'principal' && (activeTab === 'overview' || activeTab === 'alerts') && (
            <PrincipalDashboardView
              mode={activeTab}
              impact={impact}
              tickets={tickets}
              notifications={notifications}
              onJumpToAlerts={() => setActiveTab('alerts')}
            />
          )}
        </main>

        {/* Thumb-Friendly 2-Tab Bottom Navigation Bar (64px) */}
        <nav
          aria-label="Primary mobile navigation"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-[430px] bg-white/95 backdrop-blur-md border-t border-slate-200/90 pb-safe"
        >
          <div className="grid grid-cols-2 h-16 items-center px-3 gap-2">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-2xl transition active:scale-[0.96] relative ${
                    isActive
                      ? 'text-[#0284C7] bg-sky-50/70'
                      : 'text-slate-500 hover:text-[#0B1F33]'
                  }`}
                >
                  <div className="relative">
                    <Icon className="w-[22px] h-[22px]" strokeWidth={isActive ? 2.4 : 1.9} />
                    {typeof tab.badgeCount === 'number' && tab.badgeCount > 0 && (
                      <span className="absolute -top-1.5 -right-3 min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-white font-mono text-[10px] font-bold flex items-center justify-center tabular-nums">
                        {tab.badgeCount > 99 ? '99+' : tab.badgeCount}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[11px] leading-none whitespace-nowrap ${
                      isActive ? 'font-bold text-[#0284C7]' : 'font-medium'
                    }`}
                  >
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Slide-Up Report Leak Bottom Sheet */}
        <ReportLeakSheet
          fixture={reportingFixture}
          onClose={() => setReportingFixture(null)}
          onSubmit={handleLeakSubmitted}
        />

        {/* Staff PIN Switch Modal (Plumber / Principal) */}
        <RolePinModal
          isOpen={pinModalOpen}
          currentRole={role}
          onClose={() => setPinModalOpen(false)}
          onSelectRole={handleRoleSwitch}
        />
      </div>
    </div>
  );
}
