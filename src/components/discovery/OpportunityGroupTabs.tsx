import React, { useRef } from 'react';
import { Layers } from 'lucide-react';
import { Opportunity, OpportunityType } from '../../types';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';

export type OpportunityGroupTab = 'all' | OpportunityType;

export function computeOpportunityGroupCounts(
  opportunities: Opportunity[]
): Record<OpportunityGroupTab, number> {
  const counts: Record<OpportunityGroupTab, number> = {
    all: opportunities.length,
    hackathon: 0,
    event: 0,
    grant: 0,
    venture_hub: 0,
  };
  opportunities.forEach((opp) => {
    if (counts[opp.type] !== undefined) {
      counts[opp.type] += 1;
    }
  });
  return counts;
}

export interface GroupTabMeta {
  id: OpportunityGroupTab;
  label: string;
}

export const OPPORTUNITY_GROUP_TABS: GroupTabMeta[] = [
  { id: 'all', label: 'All Groups' },
  { id: 'hackathon', label: 'Hackathons' },
  { id: 'event', label: 'Tech Events' },
  { id: 'grant', label: 'Grants' },
  { id: 'venture_hub', label: 'Venture Hubs' },
];

interface OpportunityGroupTabsProps {
  activeGroup: OpportunityGroupTab;
  onSelectGroup: (group: OpportunityGroupTab) => void;
  counts: Record<OpportunityGroupTab, number>;
  idPrefix?: string;
  layoutId?: string;
}

/**
 * Accessible APG tablist for switching between opportunity groups
 * with animated flat surface selection and keyboard navigation.
 */
export const OpportunityGroupTabs: React.FC<OpportunityGroupTabsProps> = ({
  activeGroup,
  onSelectGroup,
  counts,
  idPrefix = 'group',
}) => {
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const isRtl =
      typeof document !== 'undefined' &&
      (document.dir === 'rtl' || getComputedStyle(document.documentElement).direction === 'rtl');
    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

    let targetIndex: number | null = null;
    if (e.key === nextKey) {
      targetIndex = (idx + 1) % OPPORTUNITY_GROUP_TABS.length;
    } else if (e.key === prevKey) {
      targetIndex = (idx - 1 + OPPORTUNITY_GROUP_TABS.length) % OPPORTUNITY_GROUP_TABS.length;
    } else if (e.key === 'Home') {
      targetIndex = 0;
    } else if (e.key === 'End') {
      targetIndex = OPPORTUNITY_GROUP_TABS.length - 1;
    }

    if (targetIndex === null) return;
    e.preventDefault();
    const targetTab = OPPORTUNITY_GROUP_TABS[targetIndex];
    onSelectGroup(targetTab.id);
    requestAnimationFrame(() => tabRefs.current[targetTab.id]?.focus());
  };

  return (
    <div className="bg-[#F7F7F9] p-1.5 rounded-[8px] max-w-full min-w-0">
      <div
        role="tablist"
        aria-label="Opportunity groups"
        className="flex items-center gap-1.5 overflow-x-auto overscroll-x-contain snap-x snap-proximity md:snap-none md:overflow-visible md:flex-wrap no-scrollbar"
      >
        {OPPORTUNITY_GROUP_TABS.map((tab, idx) => {
          const isActive = activeGroup === tab.id;
          const Icon = tab.id === 'all' ? Layers : CATEGORY_THEMES[tab.id].icon;
          const count = counts[tab.id] ?? 0;

          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              id={`${idPrefix}-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`${idPrefix}-panel`}
              tabIndex={isActive ? 0 : -1}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              onClick={() => onSelectGroup(tab.id)}
              className={`relative inline-flex items-center gap-2 px-3 h-[34px] rounded-[6px] text-[12px] font-medium whitespace-nowrap snap-start flex-shrink-0 transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] ${
                isActive
                  ? 'bg-[#18181B] text-[#FFFFFF]'
                  : 'bg-transparent text-[#52525B] hover:text-[#18181B] hover:bg-[#EBEBEB]'
              }`}
            >
              <Icon
                aria-hidden="true"
                className={`relative z-10 w-3.5 h-3.5 flex-shrink-0 ${
                  isActive ? 'text-[#FFFFFF] stroke-[2]' : 'text-[#52525B] stroke-[1.75]'
                }`}
              />
              <span className="relative z-10">{tab.label}</span>
              <span
                className={`relative z-10 px-1.5 py-0.5 rounded-md text-[11px] font-mono tabular-nums ${
                  isActive
                    ? 'bg-[#EFE6FF] text-[#3B0764] font-semibold'
                    : 'bg-[#DFDFE6] text-[#52525B]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
