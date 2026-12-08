import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAllOpportunities, useWorkspaceStore } from '../store/useWorkspaceStore';
import { getTimezoneAbbreviation, getUserTimezone } from '../utils/dateUtils';
import { toast } from 'sonner';

interface CalendarEventItem {
  id: string;
  day: number;
  month: number;
  year: number;
  title: string;
  kind: 'application_due' | 'grant_review' | 'team_checkin' | 'demo_practice';
  to: string;
}

const KIND_STYLES: Record<CalendarEventItem['kind'], string> = {
  application_due: 'bg-[#F3E8FF] text-[#3B0764]',
  grant_review: 'bg-[#D1FAE5] text-[#065F46]',
  team_checkin: 'bg-[#F3F3F6] text-[#52525B]',
  demo_practice: 'bg-[#F3F3F6] text-[#52525B]',
};

// Monday-first weekdays matching Figma 09-calendar.png & specs/calendar.txt
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const CalendarSyncPage: React.FC = () => {
  const allOpportunities = useAllOpportunities();
  const savedWorkspaces = useWorkspaceStore((state) => state.savedWorkspaces);
  const reminders = useWorkspaceStore((state) => state.reminders || []);
  const profile = useWorkspaceStore((state) => state.profile);
  const calendarIntegrations = useWorkspaceStore((state) => state.calendarIntegrations);
  const setCalendarIntegration = useWorkspaceStore((state) => state.setCalendarIntegration);

  const tzName = profile?.timezone || getUserTimezone();
  const tzAbbr = getTimezoneAbbreviation();

  const [viewDate, setViewDate] = useState<Date>(() => new Date());

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const calendarEvents = useMemo<CalendarEventItem[]>(() => {
    const events: CalendarEventItem[] = [];

    Object.values(savedWorkspaces).forEach((ws) => {
      const opp = allOpportunities.find((o) => o.id === ws.opportunityId);
      if (!opp) return;
      const d = new Date(opp.applicationDeadline);
      events.push({
        id: `opp-${opp.id}`,
        day: d.getDate(),
        month: d.getMonth(),
        year: d.getFullYear(),
        title: opp.type === 'grant' ? 'Grant review' : 'Application due',
        kind: opp.type === 'grant' ? 'grant_review' : 'application_due',
        to: `/workspaces/${opp.id}`,
      });
    });

    reminders
      .filter((r) => !r.completed)
      .forEach((rem) => {
        const d = new Date(rem.dueDate);
        events.push({
          id: `rem-${rem.id}`,
          day: d.getDate(),
          month: d.getMonth(),
          year: d.getFullYear(),
          title:
            rem.tag === 'Event'
              ? 'Demo practice'
              : rem.tag === 'Deadline'
              ? 'Application due'
              : 'Team check-in',
          kind:
            rem.tag === 'Deadline'
              ? 'application_due'
              : rem.tag === 'Event'
              ? 'demo_practice'
              : 'team_checkin',
          to: rem.opportunityId ? `/workspaces/${rem.opportunityId}` : '/reminders',
        });
      });

    return events;
  }, [savedWorkspaces, allOpportunities, reminders]);

  // Convert JS Sun=0..Sat=6 to Mon=0..Sun=6
  const jsFirstDay = new Date(year, month, 1).getDay();
  const mondayOffset = (jsFirstDay + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const totalCells = Math.ceil((mondayOffset + daysInMonth) / 7) * 7;

  const monthLabel = viewDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const handlePrevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setViewDate(new Date(year, month + 1, 1));
  const handleToday = () => setViewDate(new Date());

  const handleExportIcs = () => {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//HackWorkspace//DeadlineFeed//EN',
    ];
    Object.values(savedWorkspaces).forEach((ws) => {
      const opp = allOpportunities.find((o) => o.id === ws.opportunityId);
      if (!opp) return;
      const stamp = new Date(opp.applicationDeadline)
        .toISOString()
        .replace(/[-:]/g, '')
        .split('.')[0] + 'Z';
      lines.push(
        'BEGIN:VEVENT',
        `UID:${opp.id}@hackworkspace.app`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${stamp}`,
        `SUMMARY:${opp.title} — Application Cutoff`,
        `DESCRIPTION:${opp.summary.replace(/\n/g, ' ')}`,
        'END:VEVENT'
      );
    });
    reminders
      .filter((r) => !r.completed)
      .forEach((rem) => {
        const stamp =
          new Date(rem.dueDate).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
        lines.push(
          'BEGIN:VEVENT',
          `UID:${rem.id}@hackworkspace.app`,
          `DTSTAMP:${stamp}`,
          `DTSTART:${stamp}`,
          `SUMMARY:${rem.title}`,
          'END:VEVENT'
        );
      });
    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hackworkspace-deadlines.ics';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Calendar file exported', {
      description: 'hackworkspace-deadlines.ics',
      id: 'calendar-export',
    });
  };

  const monthEventsOnly = calendarEvents.filter((ev) => ev.month === month && ev.year === year);

  return (
    <div className="space-y-8 pb-16 min-w-0">
      {/* Header matching 09-calendar.png */}
      <div className="space-y-2">
        <h1 className="font-display text-[30px] leading-[36px] font-normal text-[#18181B]">
          Calendar Sync
        </h1>
        <p className="text-[14px] leading-[21px] text-[#52525B] max-w-[65ch]">
          One calendar for every opportunity. Keep your important dates in view.
        </p>
      </div>

      {/* Connected Calendar Providers matching calendar-v2.png (#3B0764 Google, #065F46 Outlook) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[#3B0764] rounded-[8px] p-5 flex items-center justify-between gap-4">
          <div className="space-y-0.5 min-w-0">
            <div className="font-display text-[17px] leading-[26px] font-normal text-[#FFFFFF]">Google Calendar</div>
            <div className="text-[12px] text-[#D4D4D6]">
              {calendarIntegrations?.googleConnected ? 'Connected' : 'Not connected'}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !calendarIntegrations?.googleConnected;
              setCalendarIntegration('google', next);
              toast.success(
                next ? 'Google Calendar connected' : 'Google Calendar disconnected',
                { id: 'calendar-provider' }
              );
            }}
            className="px-3.5 h-[34px] rounded-[6px] text-[12px] font-medium flex-shrink-0 bg-[#F3E8FF] hover:bg-[#E9D5FF] text-[#3B0764] transition-colors"
          >
            {calendarIntegrations?.googleConnected ? 'Disconnect' : 'Connect'}
          </button>
        </div>

        <div className="bg-[#065F46] rounded-[8px] p-5 flex items-center justify-between gap-4">
          <div className="space-y-0.5 min-w-0">
            <div className="font-display text-[17px] leading-[26px] font-normal text-[#FFFFFF]">Outlook Calendar</div>
            <div className="text-[12px] text-[#D4D4D6]">
              {calendarIntegrations?.outlookConnected ? 'Connected' : 'Not connected'}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !calendarIntegrations?.outlookConnected;
              setCalendarIntegration('outlook', next);
              toast.success(
                next ? 'Outlook Calendar connected' : 'Outlook Calendar disconnected',
                { id: 'calendar-provider' }
              );
            }}
            className="px-3.5 h-[34px] rounded-[6px] text-[12px] font-medium flex-shrink-0 bg-[#D1FAE5] hover:bg-[#A7F3D0] text-[#065F46] transition-colors"
          >
            {calendarIntegrations?.outlookConnected ? 'Disconnect' : 'Connect'}
          </button>
        </div>
      </div>

      {/* Month Controls + Calendar Lattice Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-[20px] leading-[30px] font-normal text-[#18181B]">
            {monthLabel}
          </h2>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportIcs}
              className="px-3 h-[34px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#EBEBEB] text-[#18181B] text-[12px] font-medium inline-flex items-center transition-colors"
            >
              Export (.ics)
            </button>
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="w-[29px] h-[34px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#EBEBEB] flex items-center justify-center text-[#18181B] text-[12px] font-medium transition-colors"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={handleToday}
              className="px-3.5 h-[34px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#EBEBEB] text-[#18181B] text-[12px] font-medium transition-colors"
            >
              Today
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="w-[29px] h-[34px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#EBEBEB] flex items-center justify-center text-[#18181B] text-[12px] font-medium transition-colors"
            >
              ›
            </button>
          </div>
        </div>

        {/* Outside Weekday Row + Rounded Cell Grid matching 09-calendar.png */}
        <div className="hidden sm:block space-y-2">
          <div className="grid grid-cols-7">
            {WEEKDAYS.map((dayName) => (
              <div
                key={dayName}
                className="text-[12px] font-medium text-[#71717A] px-1"
              >
                {dayName}
              </div>
            ))}
          </div>

          <div className="bg-[#E4E4E7] p-[1px] rounded-[8px] grid grid-cols-7 gap-[1px]">
            {Array.from({ length: totalCells }).map((_, idx) => {
              const rawDay = idx - mondayOffset + 1;
              const inMonth = rawDay >= 1 && rawDay <= daysInMonth;
              const displayDay =
                rawDay < 1
                  ? daysInPrevMonth + rawDay
                  : rawDay > daysInMonth
                  ? rawDay - daysInMonth
                  : rawDay;

              const dayEvents = inMonth
                ? monthEventsOnly.filter((ev) => ev.day === rawDay)
                : [];

              return (
                <div
                  key={idx}
                  className={`min-h-[84px] p-2.5 rounded-[8px] flex flex-col justify-between gap-1 ${
                    inMonth ? 'bg-[#FFFFFF]' : 'bg-[#F8F8FA]'
                  }`}
                >
                  <span
                    className={`text-[11px] font-medium tabular-nums ${
                      inMonth ? 'text-[#18181B]' : 'text-[#A1A1AA]'
                    }`}
                  >
                    {displayDay}
                  </span>

                  <div className="space-y-1 min-w-0">
                    {dayEvents.slice(0, 2).map((ev) => (
                      <Link
                        key={ev.id}
                        to={ev.to}
                        title={ev.title}
                        className={`block px-2 py-1 rounded-[4px] text-[10px] font-medium truncate hover:opacity-85 transition-opacity ${KIND_STYLES[ev.kind]}`}
                      >
                        {ev.title}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile Chronological Fallback (< 640px) */}
        <div className="sm:hidden bg-[#FDFDFD] rounded-[8px] divide-y divide-[#E8E8ED]">
          {monthEventsOnly.length === 0 ? (
            <div className="p-5 text-[13px] text-[#52525B] text-center">
              No scheduled deadlines in {monthLabel}.
            </div>
          ) : (
            monthEventsOnly.map((ev) => (
              <Link
                key={ev.id}
                to={ev.to}
                className="px-4 py-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-[13px] font-semibold text-[#18181B] truncate">
                    {ev.title}
                  </div>
                  <div className="text-[11px] text-[#63636B] tabular-nums">
                    {viewDate.toLocaleDateString('en-US', { month: 'short' })} {ev.day}, {year}
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-[6px] text-[10px] font-medium flex-shrink-0 ${KIND_STYLES[ev.kind]}`}>
                  Open
                </span>
              </Link>
            ))
          )}
        </div>

        <p className="text-[12px] text-[#52525B]">
          {tzName} ({tzAbbr}) · Export an .ics feed or connect Google or Outlook above.
        </p>
      </div>

      {/* Bottom #F3F3F6 Callout Banner matching calendar-v2.png (28:2431) */}
      <section className="bg-[#F3F3F6] rounded-[8px] p-6 space-y-1.5">
        <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
          Keep deadlines in one schedule
        </h2>
        <p className="text-[13px] leading-[20px] text-[#52525B]">
          Saved cutoffs and personal reminders update automatically across synced calendars.
        </p>
      </section>
    </div>
  );
};
