import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Trash2 } from 'lucide-react';
import { useAllOpportunities, useWorkspaceStore } from '../store/useWorkspaceStore';
import { AccessibleModal } from '../components/ui/AccessibleModal';
import { toast } from 'sonner';

type ReminderFilterTab = 'all' | 'today' | 'week';

export const NotificationsPage: React.FC = () => {
  const allOpportunities = useAllOpportunities();
  const reminders = useWorkspaceStore((state) => state.reminders || []);
  const addReminder = useWorkspaceStore((state) => state.addReminder);
  const toggleReminderCompleted = useWorkspaceStore((state) => state.toggleReminderCompleted);
  const deleteReminder = useWorkspaceStore((state) => state.deleteReminder);
  const restoreReminder = useWorkspaceStore((state) => state.restoreReminder);

  const [filterTab, setFilterTab] = useState<ReminderFilterTab>('all');
  const [addOpen, setAddOpen] = useState(false);

  const [titleInput, setTitleInput] = useState('');
  const [oppIdInput, setOppIdInput] = useState('lagos-fintech-buildathon');
  const [dateInput, setDateInput] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeInput, setTimeInput] = useState('10:00');
  const [tagInput, setTagInput] = useState<'Deadline' | 'Task' | 'Event'>('Task');

  const isSameCalendarDay = (iso: string) => {
    const d = new Date(iso);
    const now = new Date();
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  };

  const isTomorrow = (iso: string) => {
    const d = new Date(iso);
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return (
      d.getFullYear() === tomorrow.getFullYear() &&
      d.getMonth() === tomorrow.getMonth() &&
      d.getDate() === tomorrow.getDate()
    );
  };

  const activeReminders = useMemo(
    () =>
      reminders
        .filter((r) => !r.completed)
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
    [reminders]
  );

  const completedReminders = useMemo(
    () =>
      reminders
        .filter((r) => r.completed)
        .sort(
          (a, b) =>
            new Date(b.completedAt || b.dueDate).getTime() -
            new Date(a.completedAt || a.dueDate).getTime()
        ),
    [reminders]
  );

  const dueTodayCount = activeReminders.filter((r) => isSameCalendarDay(r.dueDate)).length;
  const comingUpCount = Math.max(0, activeReminders.length - dueTodayCount);
  const thisWeekCount = useMemo(() => {
    const nextWeek = Date.now() + 7 * 24 * 60 * 60 * 1000;
    return activeReminders.filter((r) => new Date(r.dueDate).getTime() <= nextWeek).length;
  }, [activeReminders]);

  const visibleActive = useMemo(() => {
    if (filterTab === 'today') {
      return activeReminders.filter((r) => isSameCalendarDay(r.dueDate));
    }
    if (filterTab === 'week') {
      const nextWeek = Date.now() + 7 * 24 * 60 * 60 * 1000;
      return activeReminders.filter((r) => new Date(r.dueDate).getTime() <= nextWeek);
    }
    return activeReminders;
  }, [activeReminders, filterTab]);

  const handleDeleteReminder = (rem: typeof reminders[number]) => {
    deleteReminder(rem.id);
    toast('Reminder deleted', {
      id: 'reminder-delete',
      description: rem.title,
      action: {
        label: 'Undo',
        onClick: () => restoreReminder(rem),
      },
    });
  };

  const handleToggleDone = (id: string, title: string, wasCompleted: boolean) => {
    toggleReminderCompleted(id);
    if (!wasCompleted) {
      toast.success('Reminder completed', {
        description: title,
        action: {
          label: 'Undo',
          onClick: () => toggleReminderCompleted(id),
        },
      });
    } else {
      toast('Restored to upcoming');
    }
  };

  const handleCreateReminder = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = titleInput.trim();
    if (!trimmed) return;
    const opp = allOpportunities.find((o) => o.id === oppIdInput);
    const isoDate = new Date(`${dateInput}T${timeInput || '12:00'}:00`).toISOString();

    addReminder({
      title: trimmed,
      opportunityId: opp?.id,
      opportunityTitle: opp?.title,
      dueDate: isoDate,
      timeLabel: timeInput || '12:00',
      tag: tagInput,
    });

    setTitleInput('');
    setAddOpen(false);
    toast.success('Reminder scheduled', { description: trimmed });
  };

  const getDayTagLabel = (iso: string) => {
    const d = new Date(iso);
    const monthDay = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    if (isSameCalendarDay(iso)) return { text: `Today · ${monthDay}`, isToday: true };
    if (isTomorrow(iso)) return { text: `Tomorrow · ${monthDay}`, isToday: false };
    const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
    return { text: `${weekday} · ${monthDay}`, isToday: false };
  };

  const getStatusBadge = (tag: 'Deadline' | 'Task' | 'Event') => {
    if (tag === 'Deadline') {
      return { label: 'Deadline', classes: 'bg-[#FEF3C7] text-[#92400E]' };
    }
    if (tag === 'Event') {
      return { label: 'Upcoming', classes: 'bg-[#FFFFFF] text-[#52525B]' };
    }
    return { label: 'To do', classes: 'bg-[#FFFFFF] text-[#52525B]' };
  };

  return (
    <div className="space-y-8 pb-16 min-w-0">
      {/* Header matching 05-reminders.png */}
      <div className="space-y-2">
        <h1 className="font-display text-[30px] leading-[36px] font-normal text-[#18181B]">
          Reminders
        </h1>
        <p className="text-[14px] leading-[21px] text-[#52525B] max-w-[65ch]">
          Track submission deadlines and upcoming preparation tasks.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="surface-panel p-5 space-y-0.5">
          <div className="font-display text-[28px] leading-[42px] font-normal text-[#18181B] tabular-nums">
            {dueTodayCount}
          </div>
          <div className="text-[12px] font-medium text-[#52525B]">Due today</div>
        </div>
        <div className="surface-panel p-5 space-y-0.5">
          <div className="font-display text-[28px] leading-[42px] font-normal text-[#18181B] tabular-nums">
            {comingUpCount}
          </div>
          <div className="text-[12px] font-medium text-[#52525B]">Coming up</div>
        </div>
        <div className="surface-panel p-5 space-y-0.5">
          <div className="font-display text-[28px] leading-[42px] font-normal text-[#18181B] tabular-nums">
            {completedReminders.length}
          </div>
          <div className="text-[12px] font-medium text-[#52525B]">Completed</div>
        </div>
      </div>

      {/* Upcoming Header + Filter Row */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
            Upcoming
          </h2>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] inline-flex items-center px-3.5 h-[34px] rounded-[6px] text-[12px] font-medium"
          >
            + Add reminder
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(
            [
              { id: 'all', label: 'All', count: activeReminders.length },
              { id: 'today', label: 'Today', count: dueTodayCount },
              { id: 'week', label: 'This week', count: thisWeekCount },
            ] as const
          ).map((pill) => {
            const active = filterTab === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilterTab(pill.id)}
                className={`inline-flex items-center gap-1.5 px-3 h-[34px] rounded-[6px] text-[12px] font-medium transition-colors ${
                  active
                    ? 'bg-[#18181B] text-white'
                    : 'bg-[#F3F3F6] text-[#52525B] hover:text-[#18181B] hover:bg-[#E5E5EA]'
                }`}
              >
                <span>{pill.label}</span>
                <span className="tabular-nums">{pill.count}</span>
              </button>
            );
          })}
        </div>

        {/* Single Unified Reminder List Card (exact reminders-v2.png #FDFDFD surface) */}
        {visibleActive.length === 0 ? (
          <div className="bg-[#FDFDFD] rounded-[8px] p-8 text-center space-y-2">
            <p className="text-[14px] font-semibold text-[#18181B]">All caught up</p>
            <p className="text-[13px] text-[#52525B]">
              No pending reminders match this view.
            </p>
          </div>
        ) : (
          <div className="bg-[#FDFDFD] rounded-[8px] px-5 divide-y divide-[#E8E8ED]">
            {visibleActive.map((rem) => {
              const dayInfo = getDayTagLabel(rem.dueDate);
              const badge = getStatusBadge(rem.tag);

              return (
                <div
                  key={rem.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start sm:items-center gap-5 min-w-0 flex-1">
                    {/* Left Date/Time Column (130px) */}
                    <div className="w-[130px] flex-shrink-0 space-y-0.5">
                      <div
                        className={`text-[10px] font-semibold uppercase tracking-[0.04em] ${
                          dayInfo.isToday ? 'text-[#5B21B6]' : 'text-[#71717A]'
                        }`}
                      >
                        {dayInfo.text}
                      </div>
                      <div className="text-[14px] font-normal text-[#18181B] tabular-nums">
                        {rem.timeLabel || '10:00'}
                      </div>
                    </div>

                    {/* Title + Opportunity Subtitle */}
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <div className="text-[14px] font-normal text-[#18181B]">
                        {rem.title}
                      </div>
                      {rem.opportunityTitle && (
                        <Link
                          to={rem.opportunityId ? `/workspaces/${rem.opportunityId}` : '/saved'}
                          className="text-[12px] text-[#71717A] hover:text-[#18181B] inline-block"
                        >
                          {rem.opportunityTitle}
                        </Link>
                      )}
                    </div>
                  </div>

                  {/* Right Status Pill, Done & Remove */}
                  <div className="flex items-center gap-2 self-start sm:self-center flex-shrink-0">
                    <span
                      className={`inline-flex items-center justify-center px-3 h-[34px] rounded-[6px] text-[12px] font-medium ${badge.classes}`}
                    >
                      {badge.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleDone(rem.id, rem.title, rem.completed)}
                      className="px-3.5 h-[34px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] text-[12px] font-medium"
                    >
                      Done
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteReminder(rem)}
                      aria-label={`Delete reminder "${rem.title}"`}
                      className="w-[34px] h-[34px] rounded-[6px] text-[#71717A] hover:text-rose-700 hover:bg-rose-50 inline-flex items-center justify-center transition-colors"
                    >
                      <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recently Completed (exact white rows with green check boxes matching 05-reminders.png) */}
      {completedReminders.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
            Recently completed
          </h2>

          <div className="space-y-3">
            {completedReminders.map((rem) => {
              const completedDateText = rem.completedAt
                ? `Completed ${new Date(rem.completedAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}`
                : 'Completed';
              return (
                <div
                  key={rem.id}
                  className="flex items-center justify-between gap-4 py-0.5"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <button
                      type="button"
                      onClick={() => handleToggleDone(rem.id, rem.title, true)}
                      aria-label={`Restore "${rem.title}"`}
                      title="Restore to upcoming"
                      className="w-[34px] h-[34px] rounded-[6px] bg-[#D1FAE5] text-[#065F46] flex items-center justify-center flex-shrink-0 hover:bg-[#A7F3D0] transition-colors"
                    >
                      <Check className="w-4 h-4 stroke-[2]" />
                    </button>
                    <span className="text-[13px] font-normal text-[#52525B] truncate">
                      {rem.title}
                    </span>
                  </div>

                  <span className="text-[11px] text-[#71717A] flex-shrink-0 tabular-nums">
                    {rem.timeLabel?.startsWith('Completed') ? rem.timeLabel : completedDateText}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Add Reminder Modal */}
      <AccessibleModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Reminder"
        subtitle="Create a custom submission checkpoint or rehearsal reminder."
        size="sm"
      >
        <form onSubmit={handleCreateReminder} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="rem-title" className="text-[13px] font-medium text-[#18181B] block">
              Reminder title
            </label>
            <input
              id="rem-title"
              type="text"
              required
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder="e.g., Export Loom demo with subtitles"
              className="field-surface w-full rounded-[6px] px-3.5 py-2 text-base sm:text-[13px]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rem-opp" className="text-[13px] font-medium text-[#18181B] block">
              Opportunity
            </label>
            <select
              id="rem-opp"
              value={oppIdInput}
              onChange={(e) => setOppIdInput(e.target.value)}
              className="field-surface w-full rounded-[6px] px-3.5 py-2 text-base sm:text-[13px]"
            >
              {allOpportunities.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="rem-date" className="text-[13px] font-medium text-[#18181B] block">
                Date
              </label>
              <input
                id="rem-date"
                type="date"
                required
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="field-surface w-full rounded-[6px] px-3 py-2 text-base sm:text-[13px]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="rem-time" className="text-[13px] font-medium text-[#18181B] block">
                Time
              </label>
              <input
                id="rem-time"
                type="time"
                value={timeInput}
                onChange={(e) => setTimeInput(e.target.value)}
                className="field-surface w-full rounded-[6px] px-3 py-2 text-base sm:text-[13px]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-[13px] font-medium text-[#18181B] block">Type</span>
            <div className="flex items-center gap-2">
              {(['Deadline', 'Task', 'Event'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTagInput(t)}
                  className={`px-3 h-[32px] rounded-[6px] text-[12px] font-medium ${
                    tagInput === t
                      ? 'bg-[#18181B] text-white'
                      : 'bg-[#F3F3F6] text-[#52525B]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-4 h-[34px] rounded-[6px] bg-[#F3F3F6] text-[#18181B] text-[12px] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-tactile-primary px-4 h-[34px] rounded-[6px] text-[12px] font-medium"
            >
              Save reminder
            </button>
          </div>
        </form>
      </AccessibleModal>
    </div>
  );
};
