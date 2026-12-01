import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'sonner';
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
          position="top-right"
          toastOptions={{
            style: {
              background: '#18181B',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '12px',
              fontSize: '13px',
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
