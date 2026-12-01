import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Opportunity, OpportunityType } from '../types';
import { InterestBoostBar } from '../components/discovery/InterestBoostBar';
import { OpportunityCard } from '../components/discovery/OpportunityCard';
import { CardArrowRightIcon } from '../components/ui/FigmaIcons';
import { useAllOpportunities, useWorkspaceStore } from '../store/useWorkspaceStore';

interface SectionConfig {
  type: OpportunityType;
  title: string;
  viewAllLabel: string;
  description: string;
}

const SECTIONS: SectionConfig[] = [
  {
    type: 'hackathon',
    title: 'Tech Hackathons',
    viewAllLabel: 'View all Hackathons',
    description: 'Sprint-based engineering competitions, prototype buildathons, and protocol bounties.',
  },
  {
    type: 'event',
    title: 'Tech Events & Conferences',
    viewAllLabel: 'View all Events',
    description: 'Demo days, summits and developer conference with pitch competition',
  },
  {
    type: 'grant',
    title: 'Tech Grants & Ecosystem Funds',
    viewAllLabel: 'View all Grants',
    description: 'Non-dilutive micro-grants, public goods funding, and open-source project bounties.',
  },
  {
    type: 'venture_hub',
    title: 'Venture Hub Applications',
    viewAllLabel: 'View all Venture Hubs',
    description: 'Tier-1 accelerator cohorts, venture studios, and early-stage startup fellowships.',
  },
];

export const DiscoverPage: React.FC = () => {
  const selectedInterests = useWorkspaceStore((state) => state.selectedInterests);
  const customOpportunities = useWorkspaceStore((state) => state.customOpportunities);
  const allOpportunities = useAllOpportunities();

  const customIds = useMemo(
    () => new Set(customOpportunities.map((c) => c.id)),
    [customOpportunities]
  );

  const sortSectionOpportunities = (items: Opportunity[]) => {
    return [...items].sort((a, b) => {
      if (selectedInterests.length > 0) {
        const aMatches = a.tags.some((tag) => selectedInterests.includes(tag));
        const bMatches = b.tags.some((tag) => selectedInterests.includes(tag));

        if (aMatches && !bMatches) return -1;
        if (!aMatches && bMatches) return 1;
      }

      const aCustom = customIds.has(a.id);
      const bCustom = customIds.has(b.id);
      if (aCustom && !bCustom) return -1;
      if (!aCustom && bCustom) return 1;

      return new Date(a.applicationDeadline).getTime() - new Date(b.applicationDeadline).getTime();
    });
  };

  const opportunitiesByType = useMemo(() => {
    const grouped: Record<OpportunityType, Opportunity[]> = {
      hackathon: [],
      event: [],
      grant: [],
      venture_hub: [],
    };

    allOpportunities.forEach((opp) => {
      if (grouped[opp.type]) {
        grouped[opp.type].push(opp);
      }
    });

    return grouped;
  }, [allOpportunities]);

  return (
    <div className="space-y-8 min-w-0">
      {/* Page Header & Track Strip (exact Figma 25:1066) */}
      <div className="space-y-2">
        <h1 className="font-display text-[30px] leading-[36px] font-normal text-[#18181B]">
          Discover Opportunities
        </h1>
        <p className="text-[14px] leading-[21px] text-[#52525B] max-w-[607px]">
          Inspect application questions upfront, verify sponsor judging criteria, and organize your preparation inside a persistent workspace.
        </p>

        <InterestBoostBar />
      </div>

      {/* Category Rails */}
      <div className="space-y-10 pt-2">
        {SECTIONS.map((section) => {
          const rawItems = opportunitiesByType[section.type] || [];
          const sortedItems = sortSectionOpportunities(rawItems);
          const displayItems = sortedItems.slice(0, 3);

          return (
            <section key={section.type} className="space-y-5 min-w-0">
              {/* Rail Header */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B] flex items-center gap-2 flex-wrap">
                    <span>{section.title}</span>
                    <span className="font-sans text-[12px] font-medium text-[#63636B] tabular-nums">
                      ({rawItems.length})
                    </span>
                  </h2>
                  <p className="text-[13px] leading-[20px] text-[#52525B] max-w-[65ch]">
                    {section.description}
                  </p>
                </div>

                <Link
                  to={`/discover/${section.type}`}
                  className="bg-[#EFEFF2] hover:bg-[#E5E5EA] text-[#18181B] inline-flex items-center gap-1.5 ps-3.5 pe-3 h-9 rounded-[12px] text-[12px] font-medium whitespace-nowrap self-start sm:self-auto active:scale-[0.97] transition-[transform,background-color] duration-150 group/rail"
                >
                  <span>{section.viewAllLabel}</span>
                  <CardArrowRightIcon className="w-3.5 h-3.5 text-[#52525B] rtl:-scale-x-100 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/rail:translate-x-0.5" />
                </Link>
              </div>

              {/* 3-Column Card Grid (~309px inside 944px measure) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                {displayItems.map((opportunity) => {
                  const isMatched =
                    selectedInterests.length > 0 &&
                    opportunity.tags.some((tag) => selectedInterests.includes(tag));

                  return (
                    <OpportunityCard
                      key={opportunity.id}
                      opportunity={opportunity}
                      isMatched={isMatched}
                    />
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
