import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'sonner';
import { AlertCircle, AlertTriangle, Check, Info, Loader2 } from 'lucide-react';
import { AppShell } from './components/layout/AppShell';
import { DiscoverPage } from './pages/DiscoverPage';
import { SectionRailPage } from './pages/SectionRailPage';
import { OpportunityDetailPage } from './pages/OpportunityDetailPage';
import { SavedQueuePage } from './pages/SavedQueuePage';
import { TemplatesPage } from './pages/TemplatesPage';
import { WorkspacePage } from './pages/WorkspacePage';
import { NotificationsPage } from './pages/NotificationsPage';
import { WinnersLeaderboardPage } from './pages/WinnersLeaderboardPage';
import { SettingsPage } from './pages/SettingsPage';
import { ReusableVaultPage } from './pages/ReusableVaultPage';
import { CalendarSyncPage } from './pages/CalendarSyncPage';
import { OrganizerDashboardPage } from './pages/OrganizerDashboardPage';
import { OrganizerEventsPage } from './pages/OrganizerEventsPage';
import { OrganizerSubmissionsPage } from './pages/OrganizerSubmissionsPage';
import { getUserTimezone } from './utils/dateUtils';
import { useWorkspaceStore } from './store/useWorkspaceStore';

export function App() {
  const defaultPage = useWorkspaceStore((state) => state.workspacePrefs?.defaultPage || 'home');
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const tz = getUserTimezone();
    console.log(`Initialized HackWorkspace for user timezone: ${tz}`);
  }, []);

  const defaultRouteMap = {
    home: '/discover',
    saved: '/saved',
    templates: '/templates',
    reminders: '/reminders',
  };

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Toaster
          position={isMobile ? 'top-center' : 'bottom-right'}
          visibleToasts={3}
          gap={10}
          duration={3500}
          offset={24}
          mobileOffset={{
            top: 'calc(4.25rem + env(safe-area-inset-top, 0px))',
            left: '12px',
            right: '12px',
          }}
          swipeDirections={isMobile ? ['top', 'right', 'left'] : ['right', 'bottom']}
          icons={{
            success: (
              <span
                aria-hidden="true"
                className="w-6 h-6 rounded-[6px] bg-[#ECFDF5] text-[#065F46] flex items-center justify-center"
              >
                <Check className="w-3.5 h-3.5 stroke-[2.25]" />
              </span>
            ),
            info: (
              <span
                aria-hidden="true"
                className="w-6 h-6 rounded-[6px] bg-[#F3E8FF] text-[#3B0764] flex items-center justify-center"
              >
                <Info className="w-3.5 h-3.5 stroke-[2]" />
              </span>
            ),
            warning: (
              <span
                aria-hidden="true"
                className="w-6 h-6 rounded-[6px] bg-[#FEF3C7] text-[#92400E] flex items-center justify-center"
              >
                <AlertTriangle className="w-3.5 h-3.5 stroke-[2]" />
              </span>
            ),
            error: (
              <span
                aria-hidden="true"
                className="w-6 h-6 rounded-[6px] bg-[#FEE2E2] text-[#991B1B] flex items-center justify-center"
              >
                <AlertCircle className="w-3.5 h-3.5 stroke-[2]" />
              </span>
            ),
            loading: (
              <span
                aria-hidden="true"
                className="w-6 h-6 rounded-[6px] bg-[#F3F3F6] text-[#18181B] flex items-center justify-center"
              >
                <Loader2 className="w-3.5 h-3.5 stroke-[2] animate-spin" />
              </span>
            ),
          }}
          toastOptions={{
            unstyled: true,
            classNames: {
              toast:
                'w-full md:w-[356px] bg-[#FDFDFD] text-[#18181B] border border-[#E4E4E7] rounded-[8px] px-3.5 py-3 flex items-center gap-3 font-sans',
              content: 'flex-1 min-w-0 flex flex-col gap-0.5',
              title: 'text-[13px] leading-[18px] font-semibold text-[#18181B]',
              description: 'text-[12px] leading-[17px] text-[#52525B] line-clamp-2',
              icon: 'flex-shrink-0 w-6 h-6 flex items-center justify-center',
              actionButton:
                'ms-auto flex-shrink-0 px-2.5 h-[28px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#E5E5EA] active:bg-[#DCDCE2] text-[#18181B] text-[12px] font-medium inline-flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap',
              cancelButton:
                'flex-shrink-0 px-2 h-[28px] rounded-[6px] bg-transparent hover:bg-[#EBEBEB] text-[#52525B] text-[12px] font-medium inline-flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap',
            },
          }}
        />
        <Routes>
          <Route path="/" element={<AppShell />}>
            <Route index element={<Navigate to={defaultRouteMap[defaultPage]} replace />} />
            <Route path="discover" element={<DiscoverPage />} />
            <Route path="discover/:sectionType" element={<SectionRailPage />} />
            <Route path="opportunities/:slug" element={<OpportunityDetailPage />} />
            <Route path="saved" element={<SavedQueuePage />} />
            <Route path="templates" element={<TemplatesPage />} />
            <Route path="reminders" element={<NotificationsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="winners" element={<WinnersLeaderboardPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="vault" element={<ReusableVaultPage />} />
            <Route path="calendar" element={<CalendarSyncPage />} />
            <Route path="workspaces/:workspaceId" element={<WorkspacePage />} />
            <Route path="organizer" element={<OrganizerDashboardPage />} />
            <Route path="organizer/events" element={<OrganizerEventsPage />} />
            <Route path="organizer/submissions" element={<OrganizerSubmissionsPage />} />
            <Route path="*" element={<Navigate to="/discover" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
