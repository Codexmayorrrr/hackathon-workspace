import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { ExternalLink, Bookmark } from 'lucide-react';
import { WorkspaceStage, ApplicationRequirement, VaultCategory } from '../types';
import { BUILT_IN_TEMPLATES } from '../data/builtInTemplates';
import { useAllOpportunities, useWorkspaceStore } from '../store/useWorkspaceStore';
import { EventBanner } from '../components/ui/EventBanner';
import { formatEventDate, getRelativeDeadline, generateReminderCheckpoints } from '../utils/dateUtils';
import { buildDeckFromTemplate, getDefaultTemplateIdForOpportunity } from '../utils/deckTemplates';
import { MarkdownContent } from '../components/ui/MarkdownContent';
import { ReminderTimeline } from '../components/workspace/ReminderTimeline';
import { ApplicationHelperModal } from '../components/workspace/ApplicationHelperModal';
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
import { StateSwap } from '../components/ui/StateSwap';
import { CardSaveIcon } from '../components/ui/FigmaIcons';
import { toast } from 'sonner';

type WorkspacePrimaryTab = 'overview' | 'preparation' | 'resources' | 'notes';
type ResourceSubTab = 'intel' | 'pitch' | 'build' | 'team' | 'logistics' | 'results';

export const WorkspacePage: React.FC = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const allOpportunities = useAllOpportunities();
  const opportunity = allOpportunities.find((opp) => opp.id === workspaceId);
  const workspace = useWorkspaceStore((state) =>
    workspaceId ? state.getWorkspace(workspaceId) : undefined
  );
  const customTemplates = useWorkspaceStore((state) => state.customTemplates || []);

  const saveOpportunity = useWorkspaceStore((state) => state.saveOpportunity);
  const unsaveOpportunity = useWorkspaceStore((state) => state.unsaveOpportunity);
  const toggleItemCompleted = useWorkspaceStore((state) => state.toggleItemCompleted);
  const updateItemDraft = useWorkspaceStore((state) => state.updateItemDraft);
  const toggleReminders = useWorkspaceStore((state) => state.toggleReminders);

  const [helperModalOpen, setHelperModalOpen] = useState(false);
  const [activeHelperReq, setActiveHelperReq] = useState<ApplicationRequirement | null>(null);
  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [targetVaultReq, setTargetVaultReq] = useState<ApplicationRequirement | null>(null);
  const [initialVaultForm, setInitialVaultForm] = useState<{
    title: string;
    category: VaultCategory;
    content: string;
  } | null>(null);
  const [templatePickerReq, setTemplatePickerReq] = useState<ApplicationRequirement | null>(null);
  const [coachModalOpen, setCoachModalOpen] = useState(false);
  const [activeResourceSub, setActiveResourceSub] = useState<ResourceSubTab>('intel');

  const rawTab = searchParams.get('tab');
  let activeTab: WorkspacePrimaryTab = 'preparation';
  if (rawTab === 'overview') activeTab = 'overview';
  else if (rawTab === 'notes') activeTab = 'notes';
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

  // Interactive local states synced with Zustand drafts for Prompt 1 & Prompt 2
  const firstPrompt = opportunity?.requirements.find((r) => r.type === 'text_prompt') || opportunity?.requirements[0];
  const secondPrompt = opportunity?.requirements.filter((r) => r.type === 'text_prompt')[1] || opportunity?.requirements[1];

  const [problemDraft, setProblemDraft] = useState(
    'Small businesses need a simpler way to receive cross-border payments without navigating multiple services. We are exploring a stablecoin settlement flow that makes transaction status, fees, and delivery clear from the start.'
  );
  const [solutionDraft, setSolutionDraft] = useState(
    'A focused prototype: create a payment request, settle it through a stablecoin rail, and show both parties a transparent receipt.'
  );

  useEffect(() => {
    if (!workspace || !firstPrompt) return;
    const saved = workspace.items[firstPrompt.id]?.draftText;
    if (saved) setProblemDraft(saved);
  }, [workspace, firstPrompt?.id]);

  useEffect(() => {
    if (!workspace || !secondPrompt) return;
    const saved = workspace.items[secondPrompt.id]?.draftText;
    if (saved) setSolutionDraft(saved);
  }, [workspace, secondPrompt?.id]);

  if (!opportunity) {
    return (
      <div className="surface-panel py-16 px-6 text-center space-y-4">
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

  const isSavedInStore = Boolean(workspace);
  const deadline = getRelativeDeadline(opportunity.applicationDeadline);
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
    toast.success('Draft saved');
  };

  const wordCountProblem = problemDraft.trim()
    ? problemDraft.trim().split(/\s+/).filter(Boolean).length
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

  const getAutoCategory = (title: string): VaultCategory => {
    const t = title.toLowerCase();
    if (t.includes('bio') || t.includes('founder') || t.includes('team')) return 'bio';
    if (t.includes('problem') || t.includes('why')) return 'problem_statement';
    if (t.includes('market') || t.includes('tam')) return 'tam_model';
    if (t.includes('story')) return 'personal_story';
    if (t.includes('architecture') || t.includes('tech')) return 'tech_architecture';
    return 'general';
  };

  return (
    <div className="space-y-8 pb-20 min-w-0">
      {/* Top Heading matching 10-workspace.png */}
      <div className="space-y-2">
        <h1 className="font-display text-[30px] leading-[36px] font-normal text-[#18181B]">
          Opportunity workspace
        </h1>
        <p className="text-[14px] leading-[21px] text-[#52525B] max-w-[65ch]">
          Inspect the brief, prepare your answers, and build a submission you are proud of.
        </p>
      </div>

      {/* Horizontal Summary Card matching 10-workspace.png (270x212 image, zero overlay pill) */}
      <section className="surface-panel p-6 flex flex-col md:flex-row gap-6 items-start">
        <div className="w-full md:w-[270px] flex-shrink-0 rounded-[6px] overflow-hidden">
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
          <div className="flex items-center gap-3 flex-wrap">
            <span
              className={`px-2.5 h-6 inline-flex items-center rounded-[8px] text-[11px] font-semibold ${
                opportunity.format === 'Online'
                  ? 'bg-[#ECFDF5] text-[#065F46]'
                  : opportunity.format === 'In-Person'
                  ? 'bg-[#FFBF00] text-[#543F00]'
                  : 'bg-[#EFE6FF] text-[#3B0764]'
              }`}
            >
              {opportunity.format === 'In-Person' ? 'In Person' : opportunity.format}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#52525B] tabular-nums">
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
              <span>{deadline.label}</span>
            </span>
          </div>

          <div className="space-y-1">
            <h2 className="font-display text-[22px] sm:text-[24px] leading-[30px] font-normal text-[#18181B]">
              {opportunity.title}
            </h2>
            {opportunity.organizerName && (
              <p className="text-[13px] text-[#52525B]">
                Hosted by {opportunity.organizerName}
              </p>
            )}
          </div>

          <div className="space-y-0.5">
            <div className="text-[13px] font-semibold text-[#18181B] tabular-nums">
              {opportunity.prizePool}
            </div>
            <div className="text-[12px] text-[#52525B]">
              {opportunity.location || 'Online'}
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => {
                if (isSavedInStore) {
                  unsaveOpportunity(opportunity.id);
                  toast('Removed from Saved opportunities');
                } else {
                  saveOpportunity(opportunity.id);
                  toast.success('Saved to workspace');
                }
              }}
              className={`inline-flex items-center justify-center min-w-[75px] px-3.5 h-[36px] rounded-[12px] text-[12px] font-medium transition-[transform,background-color] duration-150 ${
                isSavedInStore
                  ? 'bg-[#DECAFF] text-[#18181B] hover:bg-[#D3BCFF]'
                  : 'bg-[#EFEFF2] text-[#18181B] hover:bg-[#E5E5EA]'
              }`}
            >
              <StateSwap stateKey={isSavedInStore ? 'saved' : 'save'}>
                {isSavedInStore ? (
                  <>
                    <CardSaveIcon filled className="w-3.5 h-3.5 text-[#18181B]" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark aria-hidden="true" className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </>
                )}
              </StateSwap>
            </button>

            <a
              href={opportunity.externalPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 h-[34px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#EBEBEB] text-[#18181B] text-[12px] font-medium transition-colors"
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
            <div className="surface-panel p-6 space-y-4">
              <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
                About the opportunity
              </h2>
              <MarkdownContent content={opportunity.descriptionMarkdown} />
            </div>

            <div className="surface-panel p-6 space-y-4">
              <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
                Key milestones
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-[8px] bg-white space-y-1">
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

            <TasksDeadlinesSection opportunity={opportunity} onOpenCalendarSync={() => {}} />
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

      {/* 2. PREPARATION TAB (Exact Figma 10-workspace.png Layout) */}
      {activeTab === 'preparation' && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-6 items-start">
          {/* Left 640px Editor Stack */}
          <div className="space-y-4 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-0.5">
                <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
                  Application preparation
                </h2>
                <p className="text-[12px] text-[#52525B]">
                  Personal preparation notes · confirm the final questions on the organizer’s site.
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

            {/* Prompt 1 Card (#FDFDFD matching 28:2476 — zero stroke/shadow) */}
            <article className="bg-[#FDFDFD] rounded-[8px] p-6 space-y-3">
              <div>
                <span className="inline-flex items-center px-2 h-[26px] rounded-[6px] bg-[#F3E8FF] text-[#3B0764] text-[12px] font-medium">
                  Draft
                </span>
              </div>

              <label
                htmlFor="prep-problem-textarea"
                className="font-display text-[18px] leading-[27px] font-normal text-[#18181B] block"
              >
                What problem are you solving?
              </label>

              <textarea
                id="prep-problem-textarea"
                value={problemDraft}
                onChange={(e) => setProblemDraft(e.target.value)}
                rows={4}
                className="bg-[#FEFEFE] hover:bg-white rounded-[8px] p-4 w-full resize-none text-base sm:text-[14px] leading-[21px] text-[#52525B] focus:text-[#18181B] focus-visible:outline-2 transition-colors"
              />

              <div className="text-[11px] leading-[17px] text-[#71717A] tabular-nums">
                {wordCountProblem} words · Personal draft
              </div>
            </article>

            {/* Prompt 2 Card (#FEFEFE matching 28:2483 — zero stroke/shadow) */}
            <article className="bg-[#FEFEFE] rounded-[8px] p-6 space-y-2.5">
              <label
                htmlFor="prep-solution-textarea"
                className="font-display text-[18px] leading-[27px] font-normal text-[#18181B] block"
              >
                How will your solution work?
              </label>

              <textarea
                id="prep-solution-textarea"
                value={solutionDraft}
                onChange={(e) => setSolutionDraft(e.target.value)}
                rows={3}
                className="bg-transparent rounded-[6px] p-0 w-full resize-none text-base sm:text-[14px] leading-[21px] text-[#52525B] focus:text-[#18181B] focus-visible:outline-2"
              />

              <div className="flex items-center gap-2 flex-wrap pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setTargetVaultReq(secondPrompt || firstPrompt || null);
                    setInitialVaultForm(null);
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
            </article>

            <p className="text-[11px] text-[#71717A]">
              Drafts are for preparation. Submit your final application on the organizer’s site.
            </p>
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
                { id: 'logistics', label: 'Logistics' },
                { id: 'results', label: 'Showcase & Results' },
              ] as const
            ).map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setActiveResourceSub(sub.id)}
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
            <IntelSection opportunity={opportunity} highlightedJudgeId={null} />
          )}
          {activeResourceSub === 'pitch' && (
            <PitchDocumentsSection
              opportunity={opportunity}
              onLaunchCoach={() => setCoachModalOpen(true)}
            />
          )}
          {activeResourceSub === 'build' && (
            <div className="space-y-6">
              <IdeaSuggestionsEngine opportunity={opportunity} workspaceId={opportunity.id} />
              <BuildSection opportunity={opportunity} />
            </div>
          )}
          {activeResourceSub === 'team' && (
            <TeammateFinderBoard workspaceId={opportunity.id} opportunityTitle={opportunity.title} />
          )}
          {activeResourceSub === 'logistics' && (
            <InPersonLogistics workspaceId={opportunity.id} opportunityTitle={opportunity.title} />
          )}
          {activeResourceSub === 'results' && (
            <div className="space-y-6">
              <ShowcaseSection opportunity={opportunity} />
              <ResultsSection opportunity={opportunity} />
            </div>
          )}
        </div>
      )}

      {/* 4. NOTES TAB */}
      {activeTab === 'notes' && <NotesSection opportunity={opportunity} />}

      {/* Modals */}
      {helperModalOpen && activeHelperReq && (
        <ApplicationHelperModal
          isOpen={helperModalOpen}
          onClose={() => {
            setHelperModalOpen(false);
            setActiveHelperReq(null);
          }}
          requirement={activeHelperReq}
          opportunity={opportunity}
          currentDraft={effectiveWorkspace.items[activeHelperReq.id]?.draftText || ''}
          onApplyDraft={(text) => updateItemDraft(opportunity.id, activeHelperReq.id, text)}
          onOpenVault={() => {
            setTargetVaultReq(activeHelperReq);
            setInitialVaultForm(null);
            setHelperModalOpen(false);
            setVaultModalOpen(true);
          }}
          onSaveToVault={(text) => {
            setTargetVaultReq(null);
            setInitialVaultForm({
              title: `${activeHelperReq.title} snippet`,
              category: getAutoCategory(activeHelperReq.title),
              content: text,
            });
            setHelperModalOpen(false);
            setVaultModalOpen(true);
          }}
        />
      )}

      <ReusableVaultModal
        isOpen={vaultModalOpen}
        onClose={() => {
          setVaultModalOpen(false);
          setTargetVaultReq(null);
          setInitialVaultForm(null);
        }}
        targetRequirement={targetVaultReq || activeHelperReq}
        initialFormState={initialVaultForm}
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
                  setSolutionDraft(tpl.body);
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
