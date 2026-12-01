import React from 'react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { ALL_INTEREST_TAGS } from '../../types';

const PILL_TRACKS = new Set<string>(['Web3', 'Fintech']);

export const InterestBoostBar: React.FC = () => {
  const selectedInterests = useWorkspaceStore((state) => state.selectedInterests);
  const toggleInterest = useWorkspaceStore((state) => state.toggleInterest);
  const clearInterests = useWorkspaceStore((state) => state.clearInterests);

  const isAll = selectedInterests.length === 0;

  return (
    <div
      role="group"
      aria-label="Filter and prioritize by track"
      className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-3 pb-0 border-b border-[#E4E4E7]"
    >
      <button
        type="button"
        onClick={clearInterests}
        aria-pressed={isAll}
        className={`inline-flex items-center px-3.5 h-[34px] mb-2.5 rounded-[12px] text-[12px] font-medium flex-shrink-0 transition-colors ${
          isAll
            ? 'bg-[#18181B] text-white font-semibold'
            : 'bg-[#EFEFF2] text-[#18181B] hover:bg-[#E5E5EA]'
        }`}
      >
        All Tracks
      </button>

      {ALL_INTEREST_TAGS.map((tag) => {
        const isSelected = selectedInterests.includes(tag);
        const isPill = PILL_TRACKS.has(tag) || isSelected;
        return (
          <button
            type="button"
            key={tag}
            onClick={() => toggleInterest(tag)}
            aria-pressed={isSelected}
            className={`inline-flex items-center px-3.5 h-[34px] mb-2.5 rounded-[12px] text-[12px] font-medium whitespace-nowrap flex-shrink-0 transition-colors duration-150 ${
              isSelected
                ? 'bg-[#18181B] text-white font-semibold'
                : isPill
                ? 'bg-[#EFEFF2] text-[#18181B] hover:bg-[#EBEBEB]'
                : 'text-[#71717A] hover:text-[#18181B] hover:bg-[#EBEBEB]'
            }`}
          >
            {tag}
          </button>
        );
      })}
    </div>
  );
};
