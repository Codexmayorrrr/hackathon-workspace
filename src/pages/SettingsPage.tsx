import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download } from 'lucide-react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { WorkspacePreferences } from '../types';
import { toast } from 'sonner';

type SettingsTab = 'profile' | 'workspace' | 'notifications' | 'account';

interface ToggleSwitchProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  id,
  label,
  description,
  checked,
  onChange,
}) => (
  <div className="flex items-center justify-between gap-6">
    <div className="space-y-0.5 min-w-0">
      <label htmlFor={id} className="text-[13px] font-medium text-[#18181B] block cursor-pointer">
        {label}
      </label>
      <p className="text-[12px] text-[#52525B]">{description}</p>
    </div>

    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[20px] w-[36px] flex-shrink-0 rounded-[10px] p-0.5 transition-colors duration-150 ${
        checked ? 'bg-[#18181B]' : 'bg-[#D4D4D8]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`inline-block h-4 w-4 rounded-full bg-white transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  </div>
);

export const SettingsPage: React.FC = () => {
  const profile = useWorkspaceStore((state) => state.profile);
  const workspacePrefs = useWorkspaceStore((state) => state.workspacePrefs);
  const notificationPrefs = useWorkspaceStore((state) => state.notificationPrefs);
  const savedWorkspaces = useWorkspaceStore((state) => state.savedWorkspaces);
  const vaultItems = useWorkspaceStore((state) => state.vaultItems);

  const updateProfile = useWorkspaceStore((state) => state.updateProfile);
  const updateWorkspacePrefs = useWorkspaceStore((state) => state.updateWorkspacePrefs);
  const updateNotificationPrefs = useWorkspaceStore((state) => state.updateNotificationPrefs);
  const setRole = useWorkspaceStore((state) => state.setRole);

  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [displayName, setDisplayName] = useState(profile?.displayName || 'Diya');
  const [workspaceName, setWorkspaceName] = useState(profile?.workspaceName || "Diya's Space");
  const [location, setLocation] = useState(profile?.location || 'Lagos, Nigeria');
  const [timezone, setTimezone] = useState(profile?.timezone || 'Africa/Lagos');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      displayName: displayName.trim() || 'Diya',
      workspaceName: workspaceName.trim() || "Diya's Space",
      location: location.trim() || 'Lagos, Nigeria',
      timezone,
    });
    toast.success('Profile settings saved', { id: 'settings-profile' });
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile,
      workspacePrefs,
      savedWorkspaces,
      vaultItems,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hackworkspace-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Workspace backup exported');
  };

  return (
    <div className="space-y-8 pb-16 min-w-0">
      {/* Header matching 07-settings.png */}
      <div className="space-y-2">
        <h1 className="font-display text-[30px] leading-[36px] font-normal text-[#18181B]">
          Settings
        </h1>
        <p className="text-[14px] leading-[21px] text-[#52525B] max-w-[65ch]">
          Make this workspace yours. Manage your profile, preferences, and notifications.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {(
          [
            { id: 'profile', label: 'Profile' },
            { id: 'workspace', label: 'Workspace' },
            { id: 'notifications', label: 'Notifications' },
            { id: 'account', label: 'Account' },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 h-[34px] rounded-[6px] text-[12px] font-medium transition-colors ${
                active
                  ? 'bg-[#18181B] text-white'
                  : 'bg-[#F3F3F6] text-[#52525B] hover:text-[#18181B] hover:bg-[#E5E5EA]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 1. Profile Details Section (Save changes on right of section header per 07-settings.png!) */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
              Profile details
            </h2>
            <button
              type="submit"
              className="px-3.5 h-[34px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] text-[12px] font-medium"
            >
              Save changes
            </button>
          </div>

          <div className="bg-[#FDFDFD] rounded-[8px] p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label htmlFor="set-name" className="text-[12px] font-medium text-[#18181B] block">
                  Display name
                </label>
                <input
                  id="set-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="field-surface-white rounded-[8px] px-3.5 h-[46px] w-full text-base sm:text-[13px]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="set-ws" className="text-[12px] font-medium text-[#18181B] block">
                  Workspace name
                </label>
                <input
                  id="set-ws"
                  type="text"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  className="field-surface-white rounded-[8px] px-3.5 h-[46px] w-full text-base sm:text-[13px]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="set-loc" className="text-[12px] font-medium text-[#18181B] block">
                  Location
                </label>
                <input
                  id="set-loc"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="field-surface-white rounded-[8px] px-3.5 h-[46px] w-full text-base sm:text-[13px]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="set-tz" className="text-[12px] font-medium text-[#18181B] block">
                  Timezone
                </label>
                <select
                  id="set-tz"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="field-surface-white rounded-[8px] px-3.5 h-[46px] w-full text-base sm:text-[13px]"
                >
                  <option value="Africa/Lagos">(GMT+1) Africa/Lagos</option>
                  <option value="Europe/London">(GMT) Europe/London</option>
                  <option value="America/New_York">(EST) America/New_York</option>
                  <option value="Asia/Singapore">(SGT) Asia/Singapore</option>
                </select>
              </div>
            </div>

            <p className="text-[12px] text-[#52525B]">
              Your timezone is used for reminders, deadlines, and calendar events.
            </p>
          </div>
        </form>
      )}

      {/* 2. Workspace Preferences Section (2-column Default page & Appearance + bottom switch per 07-settings.png) */}
      {(activeTab === 'profile' || activeTab === 'workspace') && (
        <section className="space-y-4">
          <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
            Workspace preferences
          </h2>

          <div className="bg-[#FDFDFD] rounded-[8px] p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label htmlFor="pref-default-page" className="text-[12px] font-medium text-[#18181B] block">
                  Default page
                </label>
                <select
                  id="pref-default-page"
                  value={workspacePrefs?.defaultPage || 'home'}
                  onChange={(e) => {
                    updateWorkspacePrefs({
                      defaultPage: e.target.value as WorkspacePreferences['defaultPage'],
                    });
                    toast.success('Updated default page', { id: 'settings-pref' });
                  }}
                  className="field-surface-white rounded-[8px] px-3.5 h-[46px] w-full text-base sm:text-[13px]"
                >
                  <option value="home">Discover opportunities</option>
                  <option value="saved">Saved opportunities</option>
                  <option value="templates">Templates</option>
                  <option value="reminders">Reminders</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pref-appearance" className="text-[12px] font-medium text-[#18181B] block">
                  Appearance
                </label>
                <select
                  id="pref-appearance"
                  value={workspacePrefs?.appearance || 'light'}
                  onChange={(e) => {
                    updateWorkspacePrefs({
                      appearance: e.target.value as WorkspacePreferences['appearance'],
                    });
                    toast.success('Updated appearance mode', { id: 'settings-pref' });
                  }}
                  className="field-surface-white rounded-[8px] px-3.5 h-[46px] w-full text-base sm:text-[13px]"
                >
                  <option value="light">Light</option>
                  <option value="system">System</option>
                </select>
              </div>
            </div>

            <ToggleSwitch
              id="pref-show-pinned"
              label="Show pinned opportunities"
              description="Keep your active opportunities within reach in the sidebar."
              checked={workspacePrefs?.showPinned ?? true}
              onChange={(next) => {
                updateWorkspacePrefs({ showPinned: next });
                toast.success(next ? 'Pinned sidebar list shown' : 'Pinned sidebar list hidden', {
                  id: 'settings-pref',
                });
              }}
            />
          </div>
        </section>
      )}

      {/* 3. Notifications Preferences Section */}
      {(activeTab === 'profile' || activeTab === 'notifications') && (
        <section className="space-y-4">
          <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
            Notifications
          </h2>

          <div className="bg-[#FDFDFD] rounded-[8px] p-6 space-y-5">
            <ToggleSwitch
              id="notif-deadlines"
              label="Deadline reminders"
              description="Get notified before a saved opportunity closes."
              checked={notificationPrefs?.deadlineReminders ?? true}
              onChange={(next) => updateNotificationPrefs({ deadlineReminders: next })}
            />
            <div className="h-px bg-[#E8E8ED]" />
            <ToggleSwitch
              id="notif-activity"
              label="Workspace activity"
              description="Stay up to date on your preparation tasks."
              checked={notificationPrefs?.workspaceActivity ?? true}
              onChange={(next) => updateNotificationPrefs({ workspaceActivity: next })}
            />
            <div className="h-px bg-[#E8E8ED]" />
            <ToggleSwitch
              id="notif-digest"
              label="Weekly opportunity digest"
              description="A weekly roundup of opportunities that match your interests."
              checked={notificationPrefs?.weeklyDigest ?? false}
              onChange={(next) => updateNotificationPrefs({ weeklyDigest: next })}
            />
          </div>

          <p className="text-[12px] text-[#52525B]">
            Notification preferences apply to this workspace. Changes are saved automatically.
          </p>
        </section>
      )}

      {/* 4. Account Tab (Organizer Studio & Export Backup) */}
      {activeTab === 'account' && (
        <section className="space-y-4">
          <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
            Account & Organizer Studio
          </h2>

          <div className="bg-[#FDFDFD] rounded-[8px] p-6 space-y-4">
            <p className="text-[13px] text-[#52525B]">
              Switch into the organizer console to host events and review submissions, or export a local backup of your saved data.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/organizer"
                onClick={() => setRole('organizer')}
                className="btn-tactile-primary inline-flex items-center gap-1.5 px-4 h-[34px] rounded-[6px] text-[12px] font-medium"
              >
                <span>Open Organizer Studio</span>
                <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
              </Link>

              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex items-center gap-1.5 px-4 h-[34px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] text-[12px] font-medium transition-colors"
              >
                <Download aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Export JSON backup</span>
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
