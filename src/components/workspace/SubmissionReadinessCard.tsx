import React from 'react';

export interface ReadinessChecklistItem {
  id: string;
  title: string;
  completed: boolean;
}

interface SubmissionReadinessCardProps {
  checklistItems: ReadinessChecklistItem[];
  onToggleItem: (itemId: string) => void;
  title?: string;
}

export const SubmissionReadinessCard: React.FC<SubmissionReadinessCardProps> = ({
  checklistItems,
  onToggleItem,
  title = 'Your preparation',
}) => {
  const total = checklistItems.length;
  const completedCount = checklistItems.filter((item) => item.completed).length;
  const percent = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  return (
    <section
      aria-label="Submission readiness"
      className="surface-panel p-5 space-y-3 min-w-0"
    >
      <div className="space-y-0.5">
        <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
          {title}
        </h2>
        <p className="text-[12px] text-[#52525B] tabular-nums">
          {completedCount} of {total} tasks complete · {percent}%
        </p>
      </div>

      {/* Thin 5px Progress Track matching specs/readiness.txt */}
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="w-full h-[5px] rounded-full bg-[#E4E4E7] overflow-hidden"
      >
        <div
          className="h-full bg-[#18181B] rounded-full transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Open-Circle Checklist Rows */}
      <ul className="space-y-2.5 pt-1">
        {checklistItems.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              data-no-press
              onClick={() => onToggleItem(item.id)}
              aria-pressed={item.completed}
              className="w-full flex items-center gap-2.5 text-start py-0.5 rounded-[6px] hover:bg-white/60 px-1 -mx-1 transition-colors duration-150"
            >
              {item.completed ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="w-3 h-3 flex-shrink-0"
                >
                  <circle cx="10" cy="10" r="9.5" stroke="#71717A" />
                  <circle cx="10" cy="10" r="7.5" fill="#71717A" />
                </svg>
              ) : (
                <span
                  aria-hidden="true"
                  className="w-3 h-3 rounded-full border border-[#71717A] flex-shrink-0"
                />
              )}

              <span
                className={`text-[12px] leading-[18px] ${
                  item.completed ? 'line-through text-[#8C8C95]' : 'text-[#52525B]'
                }`}
              >
                {item.title}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};
