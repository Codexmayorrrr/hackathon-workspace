import React, { useState } from 'react';
import { Calendar, Check, Copy, RefreshCw, ExternalLink, Smartphone } from 'lucide-react';
import { AccessibleModal } from '../ui/AccessibleModal';
import { toast } from 'sonner';

interface CalendarSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  opportunityTitle?: string;
  isGoogleSynced?: boolean;
  onToggleGoogleSync?: (synced: boolean) => void;
}

export const CalendarSyncModal: React.FC<CalendarSyncModalProps> = ({
  isOpen,
  onClose,
  opportunityTitle,
  isGoogleSynced = false,
  onToggleGoogleSync,
}) => {
  const [googleConnected, setGoogleConnected] = useState(true);
  const [calendarToken, setCalendarToken] = useState('feed-789a-4c2b-9bf1');
  const [isCopied, setIsCopied] = useState(false);

  const webcalUrl = `webcal://hackathon-workspace.dev/api/calendar/subscribe?token=${calendarToken}`;
  const icsUrl = `https://hackathon-workspace.dev/api/calendar/feed.ics?token=${calendarToken}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(icsUrl);
    setIsCopied(true);
    toast.success('Calendar feed URL copied', { id: 'calendar-copy' });
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleRegenerateToken = () => {
    const newToken = 'feed-' + Math.random().toString(36).substring(2, 10);
    setCalendarToken(newToken);
    toast.info('Generated new private calendar link', { id: 'calendar-link' });
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      titleId="calendar-sync-title"
      descriptionId="calendar-sync-desc"
      maxWidthClass="max-w-lg"
      title="Calendar sync"
      description="Keep submission deadlines synced across all of your devices."
      icon={<Calendar className="w-4 h-4 stroke-[1.75]" />}
      closeLabel="Close calendar sync dialog"
      footer={
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile-primary px-5 h-[34px] rounded-[6px] text-[12px] font-medium w-full sm:w-auto"
          >
            Done
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        {opportunityTitle && (
          <div className="px-3.5 py-2.5 rounded-[8px] bg-[#F7F7F9] text-xs text-[#52525B]">
            <span>Configuring deadlines for</span>{' '}
            <strong className="text-[#18181B] font-semibold">{opportunityTitle}</strong>
          </div>
        )}

        {/* Google Calendar Section (matches Calendar Sync v2 #3B0764 plum card) */}
        <div className="p-4 rounded-[8px] bg-[#3B0764] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                aria-hidden="true"
                className="w-8 h-8 rounded-[6px] bg-[#F3E8FF] flex items-center justify-center text-[#3B0764] font-bold text-xs flex-shrink-0"
              >
                G
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-[16px] leading-[22px] font-normal text-white">
                  Google Calendar
                </h3>
                <p className="text-xs text-[#D4D4D6] truncate">
                  {googleConnected ? 'Connected as builder@gmail.com' : 'Not connected'}
                </p>
              </div>
            </div>

            {googleConnected ? (
              <button
                type="button"
                onClick={() => {
                  const next = !isGoogleSynced;
                  onToggleGoogleSync?.(next);
                  toast.success(
                    next ? 'Synced deadline to Google Calendar' : 'Removed from Google Calendar',
                    { id: 'calendar-provider' }
                  );
                }}
                aria-pressed={isGoogleSynced}
                className={`px-3.5 h-[34px] rounded-[6px] text-[12px] font-medium w-full sm:w-auto text-center justify-center transition-colors flex-shrink-0 ${
                  isGoogleSynced
                    ? 'bg-[#D1FAE5] hover:bg-[#A7F3D0] text-[#065F46]'
                    : 'bg-[#F3E8FF] hover:bg-[#E9D5FF] text-[#3B0764]'
                }`}
              >
                {isGoogleSynced ? 'Synced' : 'Sync deadline'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setGoogleConnected(true);
                  toast.success('Connected Google Calendar', { id: 'calendar-provider' });
                }}
                className="bg-[#F3E8FF] hover:bg-[#E9D5FF] text-[#3B0764] px-3.5 h-[34px] rounded-[6px] text-[12px] font-medium w-full sm:w-auto text-center justify-center flex-shrink-0"
              >
                Connect account
              </button>
            )}
          </div>
          <p className="text-xs text-[#D4D4D6] leading-relaxed text-pretty">
            Creates a calendar block ending at submission cutoff with a direct link back to your workspace.
          </p>
        </div>

        {/* Apple / Outlook Subscription Section (matches #065F46 emerald palette option or #F7F7F9 clean card) */}
        <div className="p-4 rounded-[8px] bg-[#065F46] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                aria-hidden="true"
                className="w-8 h-8 rounded-[6px] bg-[#D1FAE5] flex items-center justify-center text-[#065F46] flex-shrink-0"
              >
                <Smartphone className="w-4 h-4 stroke-[1.75]" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-[16px] leading-[22px] font-normal text-white">
                  Apple Calendar (iOS & macOS)
                </h3>
                <p className="text-xs text-[#D4D4D6]">Subscribed calendar feed</p>
              </div>
            </div>
            <a
              href={webcalUrl}
              className="bg-[#D1FAE5] hover:bg-[#A7F3D0] text-[#065F46] inline-flex items-center justify-center gap-1.5 px-3.5 h-[34px] rounded-[6px] text-[12px] font-medium w-full sm:w-auto flex-shrink-0 transition-colors"
            >
              <span>Subscribe</span>
              <ExternalLink aria-hidden="true" className="w-3.5 h-3.5 stroke-[1.75]" />
            </a>
          </div>
          <p className="text-xs text-[#D4D4D6] leading-relaxed text-pretty">
            Subscribes Apple Calendar via WebCal and updates automatically when dates change.
          </p>
        </div>

        {/* Manual Feed Link Section */}
        <div className="space-y-2 pt-1">
          <label htmlFor="ical-feed-url" className="text-xs font-medium text-[#52525B] block">
            Direct iCal feed URL (Outlook, Thunderbird, Fastmail)
          </label>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              id="ical-feed-url"
              type="text"
              readOnly
              value={icsUrl}
              className="field-surface flex-1 min-w-0 rounded-[6px] px-3 h-[34px] text-base sm:text-[12px] text-[#52525B] font-mono truncate select-all"
            />
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 h-[34px] rounded-[6px] text-[12px] font-medium transition-colors"
              >
                {isCopied ? (
                  <Check aria-hidden="true" className="w-3.5 h-3.5 text-[#065F46] stroke-[2.25]" />
                ) : (
                  <Copy aria-hidden="true" className="w-3.5 h-3.5 text-[#52525B] stroke-[1.75]" />
                )}
                <span>{isCopied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={handleRegenerateToken}
                title="Generate new private calendar link"
                aria-label="Generate new private calendar link"
                className="bg-[#F3F3F6] hover:bg-[#E5E5EA] w-[34px] h-[34px] rounded-[6px] flex items-center justify-center text-[#52525B] hover:text-[#18181B] transition-colors"
              >
                <RefreshCw aria-hidden="true" className="w-3.5 h-3.5 stroke-[1.75]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </AccessibleModal>
  );
};
