import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  ExternalLink,
  FileText,
  Layers,
  Video,
  GitFork,
  Globe,
  UploadCloud,
  Bookmark,
  CheckCircle2,
} from 'lucide-react';
import { RequirementType } from '../types';
import { getRelativeDeadline, formatEventDate } from '../utils/dateUtils';
import { CATEGORY_THEMES } from '../utils/categoryTheme';
import { useAllOpportunities, useWorkspaceStore } from '../store/useWorkspaceStore';
import { EventBanner } from '../components/ui/EventBanner';
import { toast } from 'sonner';

export const OpportunityDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const allOpportunities = useAllOpportunities();
  const opportunity = allOpportunities.find((opp) => opp.slug === slug);
  const isSaved = useWorkspaceStore((state) =>
    opportunity ? state.isSaved(opportunity.id) : false
  );
  const saveOpportunity = useWorkspaceStore((state) => state.saveOpportunity);
  const unsaveOpportunity = useWorkspaceStore((state) => state.unsaveOpportunity);

  if (!opportunity) {
    return (
      <div className="bg-[#FDFDFD] py-20 px-6 rounded-[8px] text-center space-y-4">
        <h1 className="font-display text-[22px] leading-[30px] font-normal text-[#18181B]">
          Opportunity not found
        </h1>
        <p className="text-[13px] text-[#52525B]">
          The opportunity you requested does not exist or has expired.
        </p>
        <Link
          to="/discover"
          className="btn-tactile-primary inline-flex items-center gap-2 px-4 h-[34px] rounded-[6px] text-[12px] font-medium"
        >
          Return to Discover
        </Link>
      </div>
    );
  }

  const deadline = getRelativeDeadline(opportunity.applicationDeadline);
  const theme = CATEGORY_THEMES[opportunity.type] || CATEGORY_THEMES.hackathon;
  const CategoryIcon = theme.icon;

  const handleSaveToggle = () => {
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
        description: 'Checklist and draft editors created.',
        action: {
          label: 'Open workspace',
          onClick: () => navigate(`/workspaces/${opportunity.id}`),
        },
      });
    }
  };

  const getRequirementIcon = (type: RequirementType) => {
    switch (type) {
      case 'text_prompt':
        return <FileText aria-hidden="true" className="w-4 h-4 text-[#52525B] stroke-[1.75]" />;
      case 'pitch_deck':
        return <Layers aria-hidden="true" className="w-4 h-4 text-[#52525B] stroke-[1.75]" />;
      case 'demo_video':
        return <Video aria-hidden="true" className="w-4 h-4 text-[#52525B] stroke-[1.75]" />;
      case 'repo_link':
        return <GitFork aria-hidden="true" className="w-4 h-4 text-[#52525B] stroke-[1.75]" />;
      case 'live_url':
        return <Globe aria-hidden="true" className="w-4 h-4 text-[#52525B] stroke-[1.75]" />;
      default:
        return <UploadCloud aria-hidden="true" className="w-4 h-4 text-[#52525B] stroke-[1.75]" />;
    }
  };

  const stepGroups = opportunity.requirements.reduce((acc, req) => {
    if (!acc[req.step]) acc[req.step] = [];
    acc[req.step].push(req);
    return acc;
  }, {} as Record<string, typeof opportunity.requirements>);

  return (
    <div className="space-y-8 sm:space-y-12 pb-16 min-w-0">
      {/* Back Link */}
      <div>
        <Link
          to="/discover"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] hover:text-[#18181B] transition-colors group py-1"
        >
          <ArrowLeft aria-hidden="true" className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1 rtl:-scale-x-100 stroke-[1.75]" />
          <span>Back to Discover</span>
        </Link>
      </div>

      {/* Hero Overview Card (aligned to Figma v2 #FDFDFD surface, 8px radius, #F7F7F9 stat tiles) */}
      <div className="bg-[#FDFDFD] rounded-[8px] overflow-hidden">
        <EventBanner
          title={opportunity.title}
          type={opportunity.type}
          bannerUrl={opportunity.bannerUrl}
          bannerTheme={opportunity.bannerTheme}
          organizerName={opportunity.organizerName}
          variant="hero"
        />

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#52525B] font-medium flex-wrap">
              <span className={`inline-flex items-center gap-1.5 px-2.5 h-6 rounded-[8px] text-[11px] font-semibold ${theme.badgeClasses}`}>
                <CategoryIcon aria-hidden="true" className="w-3 h-3 stroke-[2]" />
                <span>{theme.label}</span>
              </span>
              <span
                className={`inline-flex items-center px-2.5 h-6 rounded-[8px] text-[11px] font-semibold ${
                  opportunity.format === 'Online'
                    ? 'bg-[#ECFDF5] text-[#065F46]'
                    : opportunity.format === 'In-Person'
                    ? 'bg-[#FFBF00] text-[#543F00]'
                    : 'bg-[#EFE6FF] text-[#3B0764]'
                }`}
              >
                {opportunity.format === 'In-Person' ? 'In Person' : opportunity.format}
              </span>
              <span aria-hidden="true" className="text-[#63636B]">·</span>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[#52525B] font-medium tabular-nums">
                <span
                  aria-hidden="true"
                  className={`w-1.5 h-1.5 rounded-full ${
                    deadline.urgency === 'critical'
                      ? 'bg-[#FF0D00]'
                      : deadline.urgency === 'warning'
                      ? 'bg-[#D97706]'
                      : deadline.urgency === 'normal'
                      ? 'bg-[#04AA0F]'
                      : 'bg-[#71717A]'
                  }`}
                />
                <Clock aria-hidden="true" className="w-3.5 h-3.5 stroke-[1.75] text-[#63636B]" />
                <span>{deadline.label}</span>
              </span>
            </div>

            <h1 className="font-display text-[26px] sm:text-[30px] leading-[36px] font-normal text-[#18181B]">
              {opportunity.title}
            </h1>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-2.5 flex-wrap flex-shrink-0">
            {isSaved ? (
              <Link
                to={`/workspaces/${opportunity.id}`}
                className="btn-tactile-primary px-4 h-9 rounded-[12px] text-[12px] font-medium inline-flex items-center gap-2"
              >
                <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-emerald-300 stroke-[2]" />
                <span>Open Workspace</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleSaveToggle}
                className="btn-tactile-primary px-4 h-9 rounded-[12px] text-[12px] font-medium inline-flex items-center gap-2"
              >
                <Bookmark aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                <span>Save to Workspace</span>
              </button>
            )}

            <a
              href={opportunity.externalPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] px-3.5 h-[36px] rounded-[6px] text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Portal</span>
              <ExternalLink aria-hidden="true" className="w-3.5 h-3.5 text-[#52525B] stroke-[1.75]" />
            </a>
          </div>
        </div>

        <p className="text-[14px] text-[#52525B] leading-[21px] max-w-[65ch]">
          {opportunity.summary}
        </p>

        {/* Metadata stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
          <div className="p-4 rounded-[8px] bg-[#F7F7F9] space-y-1">
            <p className="text-[12px] font-medium text-[#63636B]">Prize Pool</p>
            <p className="text-[15px] font-semibold text-[#18181B] tabular-nums">{opportunity.prizePool}</p>
          </div>

          <div className="p-4 rounded-[8px] bg-[#F7F7F9] space-y-1">
            <p className="text-[12px] font-medium text-[#63636B]">Deadline</p>
            <p className="text-[13px] font-semibold text-[#18181B] tabular-nums">
              {formatEventDate(opportunity.applicationDeadline)}
            </p>
          </div>

          <div className="p-4 rounded-[8px] bg-[#F7F7F9] space-y-1">
            <p className="text-[12px] font-medium text-[#63636B]">Format & Location</p>
            <p className="text-[13px] font-semibold text-[#18181B] truncate" title={opportunity.location || opportunity.format}>
              {opportunity.location || opportunity.format}
            </p>
          </div>
        </div>
        </div>
      </div>

      {/* Upfront Application Preview */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B] flex items-center gap-2 flex-wrap">
              <span>Application Requirements</span>
              <span className="font-sans text-xs font-medium text-[#63636B] font-mono tabular-nums">
                ({opportunity.requirements.length})
              </span>
            </h2>
            <p className="text-[13px] text-[#52525B] mt-0.5 max-w-[65ch]">
              Every question, word limit, and deliverable required before registration.
            </p>
          </div>

          {isSaved && (
            <Link
              to={`/workspaces/${opportunity.id}?tab=application`}
              className="bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] ps-3.5 pe-3 h-[34px] rounded-[6px] inline-flex items-center gap-1.5 text-[12px] font-medium self-start sm:self-auto transition-colors"
            >
              <span>Go to checklist</span>
              <ArrowRight aria-hidden="true" className="w-3.5 h-3.5 stroke-[1.75] rtl:-scale-x-100" />
            </Link>
          )}
        </div>

        {/* Step-Grouped Requirements */}
        <div className="space-y-6">
          {Object.entries(stepGroups).map(([stepName, reqs]) => (
            <div key={stepName} className="space-y-3">
              <h3 className="text-[12px] font-semibold text-[#63636B] px-1">
                {stepName} ({reqs.length})
              </h3>

              <div className="space-y-3">
                {reqs.map((req) => (
                  <div
                    key={req.id}
                    className="bg-[#FDFDFD] p-5 rounded-[8px] flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="p-2.5 rounded-[6px] bg-[#F3F3F6] mt-0.5 flex-shrink-0">
                        {getRequirementIcon(req.type)}
                      </div>
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-display text-[16px] leading-[24px] font-normal text-[#18181B]">
                            {req.title}
                          </h4>
                          <span
                            className={`text-[11px] font-medium px-2 py-0.5 rounded-[6px] ${
                              req.mandatory
                                ? 'bg-[#F3E8FF] text-[#3B0764]'
                                : 'bg-[#F3F3F6] text-[#52525B]'
                            }`}
                          >
                            {req.mandatory ? 'Required' : 'Optional'}
                          </span>
                        </div>
                        {req.description && (
                          <p className="text-[13px] text-[#52525B] leading-relaxed max-w-[65ch]">
                            {req.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap flex-shrink-0 self-start sm:self-center text-xs font-mono text-[#52525B]">
                      {req.maxWords && <span>Max {req.maxWords} words</span>}
                      {req.acceptedFormats && <span>· {req.acceptedFormats}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Conversion Footer */}
        <div className="callout-lavender p-6 sm:p-8 rounded-[8px] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
              {isSaved ? 'Workspace active' : 'Start preparing now'}
            </h3>
            <p className="text-[13px] text-[#52525B] max-w-[60ch]">
              {isSaved
                ? 'Your interactive draft checklist, deliverable links, and countdown timers are ready.'
                : 'Save this opportunity to unlock the interactive draft editor with live word counters.'}
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {isSaved ? (
              <Link
                to={`/workspaces/${opportunity.id}`}
                className="btn-tactile-primary ps-5 pe-4 py-2.5 rounded-[12px] text-xs font-medium w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[36px] group/btn"
              >
                <span>Open Workspace</span>
                <ArrowRight aria-hidden="true" className="w-4 h-4 stroke-[2] rtl:-scale-x-100 transition-transform duration-150 group-hover/btn:translate-x-0.5" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleSaveToggle}
                className="btn-tactile-primary px-5 py-2.5 rounded-[12px] text-xs font-medium inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[36px]"
              >
                <Bookmark aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                <span>Save to Workspace</span>
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
