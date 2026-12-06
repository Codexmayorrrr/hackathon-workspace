import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { Opportunity } from '../../types';
import { getRelativeDeadline } from '../../utils/dateUtils';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { EventBanner } from '../ui/EventBanner';
import { StateSwap } from '../ui/StateSwap';
import { CardArrowRightIcon, CardLocationIcon, CardSaveIcon } from '../ui/FigmaIcons';
import { toast } from 'sonner';

interface OpportunityCardProps {
  opportunity: Opportunity;
  isMatched?: boolean;
  variant?: 'default' | 'compact';
}

const FORMAT_BADGE_MAP: Record<string, string> = {
  Hybrid: 'bg-[#EFE6FF] text-[#3B0764]',
  Online: 'bg-[#ECFDF5] text-[#065F46]',
  'In-Person': 'bg-[#FFBF00] text-[#543F00]',
};

export const OpportunityCard: React.FC<OpportunityCardProps> = ({
  opportunity,
  isMatched = false,
  variant = 'default',
}) => {
  const navigate = useNavigate();
  const isSaved = useWorkspaceStore((state) => state.isSaved(opportunity.id));
  const saveOpportunity = useWorkspaceStore((state) => state.saveOpportunity);
  const unsaveOpportunity = useWorkspaceStore((state) => state.unsaveOpportunity);

  const deadline = getRelativeDeadline(opportunity.applicationDeadline);

  const handleSaveToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isSaved) {
      unsaveOpportunity(opportunity.id);
      toast('Removed from Saved', {
        id: 'saved-toggle',
        description: opportunity.title,
        action: {
          label: 'Undo',
          onClick: () => saveOpportunity(opportunity.id),
        },
      });
    } else {
      saveOpportunity(opportunity.id);
      toast.success('Saved to workspace', {
        id: 'saved-toggle',
        description: 'Ready in Saved opportunities and Pinned sidebar.',
        action: {
          label: 'Open workspace',
          onClick: () => navigate(`/workspaces/${opportunity.id}`),
        },
      });
    }
  };

  const urgencyDot = {
    critical: 'bg-[#FF0D00]',
    warning: 'bg-[#D97706]',
    normal: 'bg-[#04AA0F]',
    past: 'bg-[#71717A]',
  }[deadline.urgency];

  const formatStyle = FORMAT_BADGE_MAP[opportunity.format] || FORMAT_BADGE_MAP.Hybrid;
  const formatLabel = opportunity.format === 'In-Person' ? 'In Person' : opportunity.format;
  const locationText = opportunity.location || 'Online';

  return (
    <article
      className="group bg-[#FDFDFD] surface-article-interactive rounded-[8px] p-4 pb-6 flex flex-col justify-between gap-6 min-w-0 transition-colors duration-150"
    >
      {/* Top Section: Sharp-Edge Editorial Banner (19:1823) + Metadata + Details */}
      <div className="space-y-4 min-w-0">
        <div className="overflow-hidden">
          <EventBanner
            title={opportunity.title}
            type={opportunity.type}
            bannerUrl={opportunity.bannerUrl}
            bannerTheme={opportunity.bannerTheme}
            organizerName={opportunity.organizerName}
            variant="card"
            badgeSlot={
              isMatched ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[#EFE6FF] text-[#3B0764] text-[11px] font-semibold">
                  <Sparkles aria-hidden="true" className="w-3 h-3 stroke-[2]" />
                  <span>Matched</span>
                </span>
              ) : undefined
            }
          />
        </div>

        {/* Format Pill & Urgency Dot BEFORE "Closes in..." matching Figma 01-discover-a.png */}
        <div className="flex items-center justify-between gap-2 min-h-[24px]">
          <span
            className={`inline-flex items-center px-2.5 h-6 rounded-[8px] text-[11px] font-semibold ${formatStyle}`}
          >
            {formatLabel}
          </span>

          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#52525B] tabular-nums flex-shrink-0">
            <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${urgencyDot}`} />
            <span>{deadline.label}</span>
          </div>
        </div>

        {/* Title & Two-Line Summary */}
        <div className="space-y-2 min-w-0">
          <Link
            to={`/opportunities/${opportunity.slug}`}
            className="block rounded-[6px] focus-visible:outline-2 group/link"
          >
            <h3 className="font-display text-[16px] leading-[22px] font-normal text-[#18181B] group-hover/link:text-[#52525B] transition-colors line-clamp-2">
              {opportunity.title}
            </h3>
          </Link>

          <p className="text-[13px] leading-[20px] text-[#52525B] line-clamp-2">
            {opportunity.summary}
          </p>
        </div>

        {variant === 'default' && (
          <>
            {/* Unboxed Prize Pool & Location (Pin on LEFT matching 01-discover-a.png) */}
            <div className="space-y-1.5 min-w-0">
              <div className="text-[12px] leading-[16px] font-semibold text-[#18181B] tabular-nums truncate">
                {opportunity.prizePool}
              </div>
              <div
                title={locationText}
                className="flex items-center gap-1 text-[11px] leading-[16px] text-[#52525B] min-w-0"
              >
                <CardLocationIcon className="w-3 h-3 text-[#63636B] flex-shrink-0" />
                <span className="truncate">{locationText}</span>
              </div>
            </div>

            {/* Domain Tags */}
            <div className="pt-1 flex items-center gap-1.5 flex-wrap">
              {opportunity.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] leading-[17px] text-[#63636B] font-medium px-2 py-0.5 rounded-[6px] bg-[#F4F4F6]/80"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Footer Action Bar: [Bookmark] Save (#EFEFF2 / #DECAFF) + Preview -> (#EFEFF2) */}
      {variant === 'default' && (
        <div className="flex items-center justify-between gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={handleSaveToggle}
            aria-pressed={isSaved}
            aria-label={
              isSaved
                ? `Remove ${opportunity.title} from Saved`
                : `Save ${opportunity.title} to Workspace`
            }
            className={`inline-flex items-center justify-center px-3.5 py-2 rounded-[12px] text-[12px] font-medium min-h-[36px] min-w-[75px] transition-[transform,background-color] duration-150 ${
              isSaved
                ? 'bg-[#DECAFF] text-[#18181B] hover:bg-[#D3BCFF]'
                : 'bg-[#EFEFF2] text-[#18181B] hover:bg-[#E5E5EA]'
            }`}
          >
            <StateSwap stateKey={isSaved ? 'saved' : 'save'}>
              {isSaved ? (
                <>
                  <CardSaveIcon filled className="w-3.5 h-3.5 text-[#18181B]" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <CardSaveIcon className="w-3.5 h-3.5 text-[#18181B]" />
                  <span>Save</span>
                </>
              )}
            </StateSwap>
          </button>

          <Link
            to={isSaved ? `/workspaces/${opportunity.id}` : `/opportunities/${opportunity.slug}`}
            className="bg-[#EFEFF2] hover:bg-[#E5E5EA] text-[#18181B] ps-4 pe-3.5 py-2 rounded-[12px] text-[12px] font-medium inline-flex items-center gap-1.5 min-h-[36px] transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] group/btn"
          >
            <span>Preview</span>
            <CardArrowRightIcon className="w-3.5 h-3.5 text-[#18181B] rtl:-scale-x-100 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/btn:translate-x-0.5" />
          </Link>
        </div>
      )}
    </article>
  );
};
