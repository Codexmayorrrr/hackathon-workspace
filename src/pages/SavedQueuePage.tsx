import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookmarkCheck, Compass, X } from 'lucide-react';
import { useAllOpportunities, useWorkspaceStore } from '../store/useWorkspaceStore';
import { getRelativeDeadline } from '../utils/dateUtils';
import { OpportunityCard } from '../components/discovery/OpportunityCard';
import { AccessibleModal } from '../components/ui/AccessibleModal';
import { toast } from 'sonner';

type SavedFilterTab = 'all' | 'preparing' | 'not_started';

export const SavedQueuePage: React.FC = () => {
  const allOpportunities = useAllOpportunities();
  const savedWorkspaces = useWorkspaceStore((state) => state.savedWorkspaces);
  const collections = useWorkspaceStore((state) => state.collections || []);
  const addCollection = useWorkspaceStore((state) => state.addCollection);
  const deleteCollection = useWorkspaceStore((state) => state.deleteCollection);

  const [activeTab, setActiveTab] = useState<SavedFilterTab>('all');
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(null);
  const [collectionModalOpen, setCollectionModalOpen] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [selectedOppIds, setSelectedOppIds] = useState<string[]>([]);

  const savedList = useMemo(() => {
    return Object.values(savedWorkspaces)
      .map((ws) => {
        const opp = allOpportunities.find((o) => o.id === ws.opportunityId);
        return { workspace: ws, opportunity: opp };
      })
      .filter((item) => Boolean(item.opportunity))
      .sort(
        (a, b) =>
          new Date(a.opportunity!.applicationDeadline).getTime() -
          new Date(b.opportunity!.applicationDeadline).getTime()
      );
  }, [savedWorkspaces, allOpportunities]);

  const getChecklistStats = (ws: typeof savedList[number]['workspace'], opp: NonNullable<typeof savedList[number]['opportunity']>) => {
    const reqIds = opp.requirements.slice(0, 5).map((r) => r.id);
    const total = reqIds.length || 5;
    const done = reqIds.filter((id) => Boolean(ws.items[id]?.completed)).length;
    const hasDraft = Object.values(ws.items).some((it) => Boolean(it.draftText?.trim())) || Boolean(ws.proposalDraft?.trim());
    const hasProgress = ws.stage === 'preparing' || ws.stage === 'applied' || ws.stage === 'results' || done > 0 || hasDraft;
    return { total, done, pct: Math.round((done / total) * 100), hasProgress };
  };

  const preparingItems = savedList.filter((item) =>
    getChecklistStats(item.workspace, item.opportunity!).hasProgress
  );
  const notStartedItems = savedList.filter(
    (item) => !preparingItems.some((p) => p.workspace.id === item.workspace.id)
  );

  const closingThisWeekCount = savedList.filter((item) => {
    const hrs = getRelativeDeadline(item.opportunity!.applicationDeadline).hoursRemaining;
    return hrs > 0 && hrs <= 24 * 7;
  }).length;

  const activeCollection = collections.find((c) => c.id === selectedCollectionId) || null;

  const filteredItems = useMemo(() => {
    let base = savedList;
    if (activeTab === 'preparing') base = preparingItems;
    else if (activeTab === 'not_started') base = notStartedItems;
    if (activeCollection) {
      const idSet = new Set(activeCollection.opportunityIds);
      base = base.filter((item) => idSet.has(item.opportunity!.id));
    }
    return base;
  }, [activeTab, activeCollection, savedList, preparingItems, notStartedItems]);

  const featuredEntry = useMemo(() => {
    if (selectedWorkspaceId) {
      const explicit = filteredItems.find((i) => i.workspace.id === selectedWorkspaceId);
      if (explicit) return explicit;
    }
    return filteredItems[0] || null;
  }, [filteredItems, selectedWorkspaceId]);

  const shortlistRest = filteredItems.filter(
    (entry) => entry.workspace.id !== featuredEntry?.workspace.id
  );

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCollectionName.trim();
    if (!trimmed) return;
    const created = addCollection(trimmed, selectedOppIds);
    setNewCollectionName('');
    setSelectedOppIds([]);
    setCollectionModalOpen(false);
    setSelectedCollectionId(created.id);
    toast.success(`Collection "${trimmed}" created`, { id: 'saved-collection' });
  };

  const getShortMeta = (type: string, tags: string[]) => {
    const typeLabel =
      type === 'grant'
        ? 'Grant'
        : type === 'venture_hub'
        ? 'Accelerator'
        : type === 'event'
        ? 'Conference'
        : 'Hackathon';
    const topic = tags[0] || 'Technology';
    return `${typeLabel} · ${topic}`;
  };

  return (
    <div className="space-y-8 pb-16 min-w-0">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="font-display text-[30px] leading-[36px] font-normal text-[#18181B]">
          Saved opportunities
        </h1>
        <p className="text-[14px] leading-[21px] text-[#52525B] max-w-[65ch]">
          Organize your shortlist and pick up preparation where you left off.
        </p>
      </div>

      {/* 3 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="surface-panel p-5 space-y-0.5">
          <div className="font-display text-[28px] leading-[42px] font-normal text-[#18181B] tabular-nums">
            {savedList.length}
          </div>
          <div className="text-[12px] font-medium text-[#52525B]">Saved opportunities</div>
        </div>
        <div className="surface-panel p-5 space-y-0.5">
          <div className="font-display text-[28px] leading-[42px] font-normal text-[#18181B] tabular-nums">
            {preparingItems.length}
          </div>
          <div className="text-[12px] font-medium text-[#52525B]">Workspace in progress</div>
        </div>
        <div className="surface-panel p-5 space-y-0.5">
          <div className="font-display text-[28px] leading-[42px] font-normal text-[#18181B] tabular-nums">
            {closingThisWeekCount}
          </div>
          <div className="text-[12px] font-medium text-[#52525B]">Closing this week</div>
        </div>
      </div>

      {/* Your Shortlist + Filter Row matching Figma 03-saved.png */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
            Your shortlist
          </h2>

          <button
            type="button"
            onClick={() => setCollectionModalOpen(true)}
            className="inline-flex items-center px-3.5 h-[34px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] text-[12px] font-medium flex-shrink-0"
          >
            + New collection
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(
            [
              { id: 'all', label: 'All saved', count: savedList.length },
              { id: 'preparing', label: 'Preparing', count: preparingItems.length },
              { id: 'not_started', label: 'Not started', count: notStartedItems.length },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id && !selectedCollectionId;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSelectedCollectionId(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3 h-[34px] rounded-[6px] text-[12px] font-medium transition-colors ${
                  active
                    ? 'bg-[#18181B] text-white'
                    : 'bg-[#F3F3F6] text-[#52525B] hover:text-[#18181B] hover:bg-[#E5E5EA]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="tabular-nums">{tab.count}</span>
              </button>
            );
          })}

          {collections.map((col) => {
            const active = selectedCollectionId === col.id;
            return (
              <div key={col.id} className="inline-flex items-center rounded-[6px] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setSelectedCollectionId(active ? null : col.id)}
                  className={`inline-flex items-center gap-1.5 ps-3 pe-2 h-[34px] text-[12px] font-medium transition-colors ${
                    active
                      ? 'bg-[#3B0764] text-white'
                      : 'bg-[#F3E8FF] text-[#3B0764] hover:bg-[#E9D5FF]'
                  }`}
                >
                  <span>{col.name}</span>
                  <span className="tabular-nums text-[11px] opacity-80">{col.opportunityIds.length}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (active) setSelectedCollectionId(null);
                    deleteCollection(col.id);
                    toast('Collection removed', { id: 'saved-collection', description: col.name });
                  }}
                  aria-label={`Delete collection ${col.name}`}
                  className={`pe-2.5 ps-1 h-[34px] inline-flex items-center justify-center transition-colors ${
                    active
                      ? 'bg-[#3B0764] text-white/80 hover:text-white'
                      : 'bg-[#F3E8FF] text-[#3B0764]/70 hover:text-[#3B0764]'
                  }`}
                >
                  <X aria-hidden="true" className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Main Split Layout (309px Card Left + 611px Right) */}
        {filteredItems.length === 0 ? (
          <div className="bg-[#FDFDFD] rounded-[8px] p-10 sm:p-14 text-center space-y-4">
            <div className="w-11 h-11 rounded-[8px] bg-[#F3F3F6] flex items-center justify-center text-[#52525B] mx-auto">
              <BookmarkCheck aria-hidden="true" className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-[18px] text-[#18181B]">
                No saved opportunities in this view
              </h3>
              <p className="text-[13px] text-[#52525B] max-w-sm mx-auto">
                Save opportunities from Discover to build your shortlist.
              </p>
            </div>
            <Link
              to="/discover"
              className="btn-tactile-primary inline-flex items-center gap-2 px-4 h-[34px] rounded-[6px] text-[12px] font-medium"
            >
              <Compass aria-hidden="true" className="w-4 h-4" />
              <span>Explore opportunities</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[309px_minmax(0,1fr)] gap-6 items-start">
            {/* Compact OpportunityCard (Article Variant2 58:1564) matching saved-v2.png */}
            <div className="min-w-0">
              {featuredEntry?.opportunity && (
                <OpportunityCard opportunity={featuredEntry.opportunity} variant="compact" />
              )}
            </div>

            {/* Right Column: On-going + Also in your shortlist */}
            <div className="space-y-4 min-w-0">
              {featuredEntry?.opportunity && (() => {
                const { total: totalTasks, done: doneTasks, pct, hasProgress } = getChecklistStats(
                  featuredEntry.workspace,
                  featuredEntry.opportunity
                );
                const shortName = featuredEntry.opportunity.title.split(' ').slice(0, 2).join(' ');
                const remaining = totalTasks - doneTasks;

                return (
                  <section className="surface-panel p-6 space-y-4">
                    <div>
                      <span className="inline-flex items-center px-3 h-[34px] rounded-[6px] bg-[#F3E8FF] text-[#3B0764] text-[12px] font-medium">
                        {hasProgress ? 'On-going' : 'Ready to start'}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="font-display text-[20px] leading-[30px] font-normal text-[#18181B]">
                        {pct === 100
                          ? `${shortName} is ready to submit`
                          : 'Make your next submission count'}
                      </h3>
                      <p className="text-[13px] leading-[20px] text-[#52525B]">
                        {pct === 100
                          ? `All ${totalTasks} checklist tasks are complete for ${featuredEntry.opportunity.title}.`
                          : `${featuredEntry.opportunity.title} is ${pct}% ready · ${remaining} checklist ${remaining === 1 ? 'task' : 'tasks'} left.`}
                      </p>
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="h-[5px] w-full rounded-full bg-[#E4E4E7] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#18181B] transition-[width] duration-300"
                          style={{ width: `${Math.max(pct, 4)}%` }}
                        />
                      </div>
                      <div className="text-[11px] text-[#52525B] tabular-nums">
                        {doneTasks} of {totalTasks} preparation tasks complete
                      </div>
                    </div>

                    <div className="pt-1">
                      <Link
                        to={`/workspaces/${featuredEntry.opportunity.id}`}
                        className="btn-tactile-primary inline-flex items-center px-3.5 h-[34px] rounded-[6px] text-[12px] font-medium"
                      >
                        <span>Continue</span>
                      </Link>
                    </div>
                  </section>
                );
              })()}

              {/* Also in your shortlist */}
              {shortlistRest.length > 0 && (
                <div className="space-y-4 pt-1">
                  <h3 className="font-display text-[16px] leading-[24px] font-normal text-[#18181B]">
                    Also in your shortlist
                  </h3>

                  <div className="space-y-4">
                    {shortlistRest.map(({ workspace, opportunity }) => {
                      const opp = opportunity!;
                      const { hasProgress } = getChecklistStats(workspace, opp);
                      return (
                        <div
                          key={workspace.id}
                          className="bg-[#FDFDFD] surface-article-interactive rounded-[8px] p-4 flex items-center justify-between gap-4 transition-colors duration-150"
                        >
                          <button
                            type="button"
                            data-no-press
                            onClick={() => setSelectedWorkspaceId(workspace.id)}
                            className="text-start min-w-0 flex-1 space-y-1 group"
                          >
                            <div className="font-display text-[15px] leading-[23px] font-normal text-[#18181B] group-hover:underline truncate">
                              {opp.title}
                            </div>
                            <div className="text-[11px] text-[#52525B]">
                              {getShortMeta(opp.type, opp.tags)}
                            </div>
                          </button>

                          <Link
                            to={`/workspaces/${opp.id}`}
                            className="px-3 h-[34px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#EBEBEB] text-[#18181B] text-[12px] font-medium inline-flex items-center flex-shrink-0 transition-colors"
                          >
                            {hasProgress ? 'In progress' : 'Not started'}
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* New Collection Modal */}
      <AccessibleModal
        isOpen={collectionModalOpen}
        onClose={() => setCollectionModalOpen(false)}
        title="Create Saved Collection"
        subtitle="Group related hackathons, grants, or accelerators under a shared theme."
        size="sm"
      >
        <form onSubmit={handleCreateCollection} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="collection-name" className="text-[13px] font-medium text-[#18181B] block">
              Collection name
            </label>
            <input
              id="collection-name"
              type="text"
              required
              value={newCollectionName}
              onChange={(e) => setNewCollectionName(e.target.value)}
              placeholder="e.g., Lagos Q4 Builds"
              className="field-surface w-full rounded-[6px] px-3.5 py-2 text-base sm:text-[13px]"
            />
          </div>

          {savedList.length > 0 && (
            <div className="space-y-2">
              <div className="text-[13px] font-medium text-[#18181B]">Include opportunities</div>
              <div className="space-y-1.5 max-h-44 overflow-y-auto">
                {savedList.map(({ opportunity }) => {
                  const opp = opportunity!;
                  const checked = selectedOppIds.includes(opp.id);
                  return (
                    <label
                      key={opp.id}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-[6px] bg-[#F7F7F9] cursor-pointer text-[13px]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedOppIds((prev) =>
                            checked ? prev.filter((id) => id !== opp.id) : [...prev, opp.id]
                          )
                        }
                        className="rounded accent-[#18181B]"
                      />
                      <span className="truncate text-[#18181B]">{opp.title}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCollectionModalOpen(false)}
              className="px-4 h-[34px] rounded-[6px] bg-[#F3F3F6] text-[#18181B] text-[12px] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-tactile-primary px-4 h-[34px] rounded-[6px] text-[12px] font-medium"
            >
              Save collection
            </button>
          </div>
        </form>
      </AccessibleModal>
    </div>
  );
};
