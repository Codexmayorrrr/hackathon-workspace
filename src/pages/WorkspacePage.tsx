import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useSearchParams, useNavigate } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { WorkspaceStage, ApplicationRequirement } from '../types';
import { BUILT_IN_TEMPLATES } from '../data/builtInTemplates';
import { useAllOpportunities, useWorkspaceStore } from '../store/useWorkspaceStore';
import { EventBanner } from '../components/ui/EventBanner';
import { formatEventDate, generateReminderCheckpoints } from '../utils/dateUtils';
import { buildDeckFromTemplate, getDefaultTemplateIdForOpportunity } from '../utils/deckTemplates';
import { MarkdownContent } from '../components/ui/MarkdownContent';
import { ReminderTimeline } from '../components/workspace/ReminderTimeline';
import { ReusableVaultModal } from '../components/vault/ReusableVaultModal';
import { IdeaSuggestionsEngine } from '../components/workspace/IdeaSuggestionsEngine';
import { PresentationCoach } from '../components/pitch/PresentationCoach';
import { TeammateFinderBoard } from '../components/workspace/TeammateFinderBoard';
import { InPersonLogistics } from '../components/workspace/InPersonLogistics';
import { IntelSection } from '../components/workspace/IntelSection';
import { TasksDeadlinesSection } from '../components/workspace/TasksDeadlinesSection';
import { NotesSection } from '../components/workspace/NotesSection';
import { BuildSection } from '../components/workspace/BuildSection';
import { PitchDocumentsSection } from '../components/workspace/PitchDocumentsSection';
import { ShowcaseSection } from '../components/workspace/ShowcaseSection';
import { ResultsSection } from '../components/workspace/ResultsSection';
import { SubmissionReadinessCard, ReadinessChecklistItem } from '../components/workspace/SubmissionReadinessCard';
import { AccessibleModal } from '../components/ui/AccessibleModal';
import { toast } from 'sonner';

type WorkspacePrimaryTab = 'overview' | 'preparation' | 'resources' | 'notes';
type ResourceSubTab = 'intel' | 'pitch' | 'build' | 'team' | 'logistics' | 'results';

export const WorkspacePage: React.FC = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const allOpportunities = useAllOpportunities();
  const opportunity = allOpportunities.find((opp) => opp.id === workspaceId);
  const workspace = useWorkspaceStore((state) =>
    workspaceId ? state.getWorkspace(workspaceId) : undefined
  );
  const customTemplates = useWorkspaceStore((state) => state.customTemplates || []);

  const saveOpportunity = useWorkspaceStore((state) => state.saveOpportunity);
  const toggleItemCompleted = useWorkspaceStore((state) => state.toggleItemCompleted);
  const updateItemDraft = useWorkspaceStore((state) => state.updateItemDraft);
  const toggleReminders = useWorkspaceStore((state) => state.toggleReminders);

  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [targetVaultReq, setTargetVaultReq] = useState<ApplicationRequirement | null>(null);
  const [templatePickerReq, setTemplatePickerReq] = useState<ApplicationRequirement | null>(null);
  const [coachModalOpen, setCoachModalOpen] = useState(false);
  const [activeResourceSub, setActiveResourceSub] = useState<ResourceSubTab>('intel');

  const rawTab = searchParams.get('tab');
  let activeTab: WorkspacePrimaryTab = 'preparation';
  if (rawTab === 'overview') activeTab = 'overview';
  else if (rawTab === 'notes') activeTab = 'notes';
  else if (rawTab === 'application' || rawTab === 'preparation') activeTab = 'preparation';
  else if (
    rawTab === 'resources' ||
    rawTab === 'intel' ||
    rawTab === 'pitch_documents' ||
    rawTab === 'pitch' ||
    rawTab === 'build' ||
    rawTab === 'ideas' ||
    rawTab === 'team' ||
    rawTab === 'logistics' ||
    rawTab === 'showcase' ||
    rawTab === 'results'
  ) {
    activeTab = 'resources';
  }

  useEffect(() => {
    if (workspaceId && !workspace && opportunity) {
      saveOpportunity(workspaceId);
    }
  }, [workspaceId, workspace, opportunity, saveOpportunity]);

  const allTemplates = useMemo(
    () => [...customTemplates, ...BUILT_IN_TEMPLATES],
    [customTemplates]
  );

  // Sync draft editors per opportunity without retaining stale state across switches
  const firstPrompt = opportunity?.requirements.find((r) => r.type === 'text_prompt') || opportunity?.requirements[0];
  const secondPrompt = opportunity?.requirements.filter((r) => r.type === 'text_prompt')[1] || opportunity?.requirements[1];

  const [problemDraft, setProblemDraft] = useState('');
  const [solutionDraft, setSolutionDraft] = useState('');

  useEffect(() => {
    setActiveResourceSub('intel');
  }, [workspaceId]);

  useEffect(() => {
    const savedFirst = firstPrompt ? workspace?.items[firstPrompt.id]?.draftText : undefined;
    setProblemDraft(savedFirst ?? workspace?.proposalDraft ?? '');
  }, [workspaceId, firstPrompt?.id, workspace?.items, workspace?.proposalDraft]);

  useEffect(() => {
    const savedSecond = secondPrompt ? workspace?.items[secondPrompt.id]?.draftText : undefined;
    setSolutionDraft(savedSecond ?? '');
  }, [workspaceId, secondPrompt?.id, workspace?.items]);

  if (!opportunity) {
    return (
      <div className="bg-[#FDFDFD] rounded-[8px] py-16 px-6 text-center space-y-4">
        <h1 className="font-display text-[24px] text-[#18181B]">Opportunity not found</h1>
        <p className="text-[13px] text-[#52525B]">The workspace you requested does not exist.</p>
        <Link
          to="/saved"
          className="btn-tactile-primary inline-flex items-center gap-2 px-5 h-[36px] rounded-[6px] text-[12px] font-medium"
        >
          Return to Saved opportunities
        </Link>
      </div>
    );
  }

  const effectiveWorkspace = workspace || {
    id: opportunity.id,
    opportunityId: opportunity.id,
    savedAt: new Date().toISOString(),
    stage: 'saved' as WorkspaceStage,
    items: {},
    remindersEnabled: true,
    googleCalendarSynced: false,
    appleCalendarSynced: false,
  };

  const checkpoints = generateReminderCheckpoints(
    opportunity.applicationDeadline,
    effectiveWorkspace.savedAt,
    effectiveWorkspace.stage === 'applied' || effectiveWorkspace.stage === 'results'
  );

  const handlePrimaryTab = (tab: WorkspacePrimaryTab) => {
    setSearchParams({ tab });
  };

  const handleSaveAllDrafts = () => {
    if (firstPrompt) updateItemDraft(opportunity.id, firstPrompt.id, problemDraft);
    if (secondPrompt) updateItemDraft(opportunity.id, secondPrompt.id, solutionDraft);
    toast.success('Draft saved', { id: 'workspace-draft-save' });
  };

  const wordCountProblem = problemDraft.trim()
    ? problemDraft.trim().split(/\s+/).filter(Boolean).length
    : 0;
  const wordCountSolution = solutionDraft.trim()
    ? solutionDraft.trim().split(/\s+/).filter(Boolean).length
    : 0;

  // Build 5-task checklist matching specs/readiness.txt ("Your preparation")
  const prepTasks: ReadinessChecklistItem[] = [
    {
      id: firstPrompt?.id || 'prep-brief',
      title: 'Read the opportunity brief',
      completed: Boolean(firstPrompt && effectiveWorkspace.items[firstPrompt.id]?.completed),
    },
    {
      id: secondPrompt?.id || 'prep-intro',
      title: 'Save your team introduction',
      completed: Boolean(secondPrompt && effectiveWorkspace.items[secondPrompt.id]?.completed),
    },
    {
      id: opportunity.requirements[2]?.id || 'prep-summary',
      title: 'Finish the project summary',
      completed: Boolean(
        opportunity.requirements[2] &&
          effectiveWorkspace.items[opportunity.requirements[2].id]?.completed
      ),
    },
    {
      id: opportunity.requirements[3]?.id || 'prep-criteria',
      title: 'Review the judging criteria',
      completed: Boolean(
        opportunity.requirements[3] &&
          effectiveWorkspace.items[opportunity.requirements[3].id]?.completed
      ),
    },
    {
      id: opportunity.requirements[4]?.id || 'prep-submit',
      title: 'Submit your application',
      completed: Boolean(
        opportunity.requirements[4] &&
          effectiveWorkspace.items[opportunity.requirements[4].id]?.completed
      ),
    },
  ];

  const hasPhysicalLogistics =
    opportunity.format !== 'Online' || Boolean(effectiveWorkspace.logistics);

  return (
    <div className="space-y-8 pb-20 min-w-0">
      {/* Top Heading */}
      <div className="space-y-2">
        <h1 className="font-display text-[30px] leading-[36px] font-normal text-[#18181B]">
          Opportunity workspace
        </h1>
        <p className="text-[14px] leading-[21px] text-[#52525B] max-w-[65ch]">
          Review requirements, draft answers, and track submission readiness.
        </p>
      </div>

      {/* Horizontal Summary Card matching workspace-v2.png (#FDFDFD, 270x170 banner, Organizer site ↗) */}
      <section className="bg-[#FDFDFD] rounded-[8px] p-6 flex flex-col lg:flex-row gap-6 items-start">
        <div className="w-full lg:w-[270px] flex-shrink-0 rounded-[6px] overflow-hidden">
          <EventBanner
            title={opportunity.title}
            type={opportunity.type}
            bannerUrl={opportunity.bannerUrl}
            bannerTheme={opportunity.bannerTheme}
            organizerName={opportunity.organizerName}
            variant="workspace"
            showHostOverlay={false}
          />
        </div>

        <div className="flex-1 min-w-0 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-[22px] sm:text-[24px] leading-[36px] font-normal text-[#18181B]">
              {opportunity.title}
            </h2>
            {opportunity.organizerName && (
              <p className="text-[12px] text-[#52525B]">
                Hosted by {opportunity.organizerName}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <div className="text-[13px] font-semibold text-[#18181B] tabular-nums">
              {opportunity.prizePool}
            </div>
            <div className="text-[12px] text-[#52525B]">
              {opportunity.location || 'Online'}
            </div>
          </div>

          <div>
            <a
              href={opportunity.externalPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 h-[34px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#EBEBEB] text-[#18181B] text-[12px] font-medium whitespace-nowrap transition-colors"
            >
              <span>Organizer site</span>
              <ExternalLink aria-hidden="true" className="w-3 h-3 text-[#52525B]" />
            </a>
          </div>
        </div>
      </section>

      {/* 4 Primary Workspace Tabs */}
      <div
        role="tablist"
        aria-label="Workspace sections"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar"
      >
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'preparation', label: 'Preparation' },
            { id: 'resources', label: 'Resources' },
            { id: 'notes', label: 'Notes' },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handlePrimaryTab(tab.id)}
              className={`px-3.5 h-[34px] rounded-[6px] text-[12px] font-medium whitespace-nowrap transition-colors ${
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

      {/* 1. OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
          <div className="space-y-6 min-w-0">
            <div className="bg-[#FDFDFD] rounded-[8px] p-6 space-y-4">
              <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
                About the opportunity
              </h2>
              <MarkdownContent content={opportunity.descriptionMarkdown} />
            </div>

            <div className="bg-[#FDFDFD] rounded-[8px] p-6 space-y-4">
              <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
                Key milestones
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-[8px] bg-[#F7F7F9] space-y-1">
                  <div className="text-[11px] font-medium text-[#63636B]">Registration Opens</div>
                  <div className="text-[13px] font-semibold text-[#18181B] tabular-nums">
                    {formatEventDate(opportunity.registrationOpens)}
                  </div>
                </div>
                <div className="p-4 rounded-[8px] bg-[#18181B] text-white space-y-1">
                  <div className="text-[11px] font-medium text-neutral-300">Submission Cutoff</div>
                  <div className="text-[13px] font-semibold text-white tabular-nums">
                    {formatEventDate(opportunity.applicationDeadline)}
                  </div>
                </div>
              </div>
            </div>

            <TasksDeadlinesSection
              key={`tasks-${opportunity.id}`}
              opportunity={opportunity}
              onOpenCalendarSync={() => navigate('/calendar')}
            />
          </div>

          <div className="space-y-4">
            <ReminderTimeline
              checkpoints={checkpoints}
              remindersEnabled={effectiveWorkspace.remindersEnabled}
              onToggleReminders={() => toggleReminders(opportunity.id)}
              isApplied={
                effectiveWorkspace.stage === 'applied' || effectiveWorkspace.stage === 'results'
              }
            />
          </div>
        </div>
      )}

      {/* 2. PREPARATION TAB */}
      {activeTab === 'preparation' && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-6 items-start">
          {/* Left Editor Stack */}
          <div className="space-y-4 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-0.5">
                <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
                  Application preparation
                </h2>
                <p className="text-[12px] text-[#52525B]">
                  Drafts save locally. Submit final responses on the organizer’s site.
                </p>
              </div>

              <button
                type="button"
                onClick={handleSaveAllDrafts}
                className="px-3.5 h-[34px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] text-[12px] font-medium flex-shrink-0"
              >
                Save draft
              </button>
            </div>

            {/* Prompt 1 Card */}
            <article className="bg-[#FDFDFD] rounded-[8px] p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center px-2 h-[26px] rounded-[6px] bg-[#F3E8FF] text-[#3B0764] text-[12px] font-medium">
                  Draft
                </span>
                {firstPrompt?.maxWords && (
                  <span className="text-[11px] text-[#63636B] tabular-nums">
                    Max {firstPrompt.maxWords} words
                  </span>
                )}
              </div>

              <label
                htmlFor="prep-problem-textarea"
                className="font-display text-[18px] leading-[27px] font-normal text-[#18181B] block"
              >
                {firstPrompt?.title || 'What problem are you solving?'}
              </label>

              <textarea
                id="prep-problem-textarea"
                value={problemDraft}
                onChange={(e) => setProblemDraft(e.target.value)}
                onBlur={() => {
                  if (firstPrompt) updateItemDraft(opportunity.id, firstPrompt.id, problemDraft);
                }}
                placeholder="Write your response or insert a reusable snippet..."
                rows={4}
                className="bg-[#FEFEFE] hover:bg-white rounded-[8px] p-4 w-full resize-none text-base sm:text-[14px] leading-[21px] text-[#52525B] focus:text-[#18181B] placeholder:text-[#8C8C95] focus-visible:outline-2 transition-colors"
              />

              <div className="text-[11px] leading-[17px] text-[#71717A] tabular-nums">
                {wordCountProblem} {wordCountProblem === 1 ? 'word' : 'words'} · Saved locally
              </div>
            </article>

            {/* Prompt 2 Card */}
            <article className="bg-[#FEFEFE] rounded-[8px] p-6 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="prep-solution-textarea"
                  className="font-display text-[18px] leading-[27px] font-normal text-[#18181B] block"
                >
                  {secondPrompt?.title || 'How will your solution work?'}
                </label>
                {secondPrompt?.maxWords && (
                  <span className="text-[11px] text-[#63636B] tabular-nums flex-shrink-0">
                    Max {secondPrompt.maxWords} words
                  </span>
                )}
              </div>

              <textarea
                id="prep-solution-textarea"
                value={solutionDraft}
                onChange={(e) => setSolutionDraft(e.target.value)}
                onBlur={() => {
                  if (secondPrompt) updateItemDraft(opportunity.id, secondPrompt.id, solutionDraft);
                }}
                placeholder="Outline your technical approach, team strengths, or milestones..."
                rows={3}
                className="bg-transparent rounded-[6px] p-0 w-full resize-none text-base sm:text-[14px] leading-[21px] text-[#52525B] focus:text-[#18181B] placeholder:text-[#8C8C95] focus-visible:outline-2"
              />

              <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setTargetVaultReq(secondPrompt || firstPrompt || null);
                      setVaultModalOpen(true);
                    }}
                    className="px-3 h-[34px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] text-[12px] font-medium"
                  >
                    Insert from Vault
                  </button>

                  <button
                    type="button"
                    onClick={() => setTemplatePickerReq(secondPrompt || firstPrompt || null)}
                    className="px-3 h-[34px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] text-[12px] font-medium"
                  >
                    Use a template
                  </button>
                </div>

                <span className="text-[11px] text-[#71717A] tabular-nums">
                  {wordCountSolution} {wordCountSolution === 1 ? 'word' : 'words'}
                </span>
              </div>
            </article>
          </div>

          {/* Right Rail (280px): Your preparation + Before you submit */}
          <div className="space-y-4 lg:sticky lg:top-6 min-w-0">
            <SubmissionReadinessCard
              title="Your preparation"
              checklistItems={prepTasks}
              onToggleItem={(itemId) => toggleItemCompleted(opportunity.id, itemId)}
            />

            <section className="callout-lavender p-5 space-y-1.5">
              <h3 className="font-display text-[16px] leading-[24px] font-normal text-[#18181B]">
                Before you submit
              </h3>
              <p className="text-[12px] leading-[18px] text-[#52525B]">
                Verify eligibility, judging criteria, required links, and the exact closing time with the organizer.
              </p>
            </section>
          </div>
        </div>
      )}

      {/* 3. RESOURCES TAB */}
      {activeTab === 'resources' && (
        <div className="space-y-6 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {(
              [
                { id: 'intel', label: 'Judges & Sponsors' },
                { id: 'pitch', label: 'Pitch Deck & Coach' },
                { id: 'build', label: 'Build & Ideas' },
                { id: 'team', label: 'Teammates' },
                ...(hasPhysicalLogistics ? [{ id: 'logistics', label: 'Logistics' }] : []),
                { id: 'results', label: 'Showcase & Results' },
              ] as const
            ).map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setActiveResourceSub(sub.id as ResourceSubTab)}
                className={`px-3.5 h-[34px] rounded-[6px] text-[12px] font-medium transition-colors ${
                  activeResourceSub === sub.id
                    ? 'bg-[#18181B] text-white'
                    : 'bg-[#F3F3F6] text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>

          {activeResourceSub === 'intel' && (
            <IntelSection key={`intel-${opportunity.id}`} opportunity={opportunity} highlightedJudgeId={null} />
          )}
          {activeResourceSub === 'pitch' && (
            <PitchDocumentsSection
              key={`pitch-${opportunity.id}`}
              opportunity={opportunity}
              onLaunchCoach={() => setCoachModalOpen(true)}
            />
          )}
          {activeResourceSub === 'build' && (
            <div className="space-y-6">
              <IdeaSuggestionsEngine
                key={`ideas-${opportunity.id}`}
                opportunity={opportunity}
                workspaceId={opportunity.id}
              />
              <BuildSection key={`build-${opportunity.id}`} opportunity={opportunity} />
            </div>
          )}
          {activeResourceSub === 'team' && (
            <TeammateFinderBoard
              key={`team-${opportunity.id}`}
              workspaceId={opportunity.id}
              opportunityTitle={opportunity.title}
            />
          )}
          {activeResourceSub === 'logistics' && hasPhysicalLogistics && (
            <InPersonLogistics
              key={`logistics-${opportunity.id}`}
              workspaceId={opportunity.id}
              opportunityTitle={opportunity.title}
            />
          )}
          {activeResourceSub === 'results' && (
            <div className="space-y-6">
              <ShowcaseSection key={`showcase-${opportunity.id}`} opportunity={opportunity} />
              <ResultsSection key={`results-${opportunity.id}`} opportunity={opportunity} />
            </div>
          )}
        </div>
      )}

      {/* 4. NOTES TAB */}
      {activeTab === 'notes' && <NotesSection key={`notes-${opportunity.id}`} opportunity={opportunity} />}

      {/* Modals */}
      <ReusableVaultModal
        isOpen={vaultModalOpen}
        onClose={() => {
          setVaultModalOpen(false);
          setTargetVaultReq(null);
        }}
        targetRequirement={targetVaultReq}
        onInsertSnippet={(text) => {
          if (targetVaultReq?.id === firstPrompt?.id) {
            setProblemDraft(text);
          } else {
            setSolutionDraft(text);
          }
          if (targetVaultReq) {
            updateItemDraft(opportunity.id, targetVaultReq.id, text);
          }
        }}
      />

      <AccessibleModal
        isOpen={Boolean(templatePickerReq)}
        onClose={() => setTemplatePickerReq(null)}
        title="Insert a Template Outline"
        subtitle="Populate your working draft with a structured starting point."
        size="md"
      >
        <div className="space-y-2.5">
          {allTemplates.map((tpl) => (
            <div
              key={tpl.id}
              className="p-4 rounded-[8px] bg-[#F7F7F9] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="text-[11px] font-semibold text-[#63636B] uppercase tracking-[0.04em]">
                  {tpl.code}
                </div>
                <div className="text-[14px] font-semibold text-[#18181B]">{tpl.title}</div>
                <p className="text-[12px] text-[#52525B] line-clamp-1">{tpl.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (templatePickerReq?.id === firstPrompt?.id) {
                    setProblemDraft(tpl.body);
                  } else {
                    setSolutionDraft(tpl.body);
                  }
                  if (templatePickerReq) {
                    updateItemDraft(opportunity.id, templatePickerReq.id, tpl.body);
                  }
                  toast.success(`Inserted "${tpl.title}"`);
                  setTemplatePickerReq(null);
                }}
                className="btn-tactile-primary px-3.5 h-[34px] rounded-[6px] text-[12px] font-medium flex-shrink-0"
              >
                Use outline
              </button>
            </div>
          ))}
        </div>
      </AccessibleModal>

      {coachModalOpen && (
        <PresentationCoach
          isOpen={coachModalOpen}
          onClose={() => setCoachModalOpen(false)}
          slideDeck={
            effectiveWorkspace.slideDeck ||
            buildDeckFromTemplate(getDefaultTemplateIdForOpportunity(opportunity.type), {
              workspaceId: opportunity.id,
              opportunityTitle: opportunity.title,
              opportunity,
              repoUrl: effectiveWorkspace.githubRepoUrl,
            })
          }
          opportunityTitle={opportunity.title}
        />
      )}
    </div>
  );
};
