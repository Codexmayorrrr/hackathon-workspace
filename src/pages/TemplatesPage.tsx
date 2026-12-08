import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Trash2 } from 'lucide-react';
import { BUILT_IN_TEMPLATES, FigmaWorkspaceTemplate } from '../data/builtInTemplates';
import { TemplateCategory, WorkspaceTemplate } from '../types';
import { useAllOpportunities, useWorkspaceStore } from '../store/useWorkspaceStore';
import { AccessibleModal } from '../components/ui/AccessibleModal';
import { StateSwap } from '../components/ui/StateSwap';
import { toast } from 'sonner';

type TemplateFilterTab = 'all' | TemplateCategory;

export const TemplatesPage: React.FC = () => {
  const customTemplates = useWorkspaceStore((state) => state.customTemplates || []);
  const addCustomTemplate = useWorkspaceStore((state) => state.addCustomTemplate);
  const deleteCustomTemplate = useWorkspaceStore((state) => state.deleteCustomTemplate);
  const addVaultItem = useWorkspaceStore((state) => state.addVaultItem);
  const savedWorkspaces = useWorkspaceStore((state) => state.savedWorkspaces);
  const updateWorkspaceProposalDraft = useWorkspaceStore((state) => state.updateWorkspaceProposalDraft);
  const updateItemDraft = useWorkspaceStore((state) => state.updateItemDraft);
  const allOpportunities = useAllOpportunities();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<TemplateFilterTab>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<WorkspaceTemplate | null>(null);
  const [targetWorkspaceId, setTargetWorkspaceId] = useState(
    () => Object.keys(savedWorkspaces)[0] || 'lagos-fintech-buildathon'
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Create template form
  const [tplTitle, setTplTitle] = useState('');
  const [tplSubtitle, setTplSubtitle] = useState('');
  const [tplCategory, setTplCategory] = useState<TemplateCategory>('applications');
  const [tplBody, setTplBody] = useState('');

  const allTemplates = useMemo<FigmaWorkspaceTemplate[]>(() => {
    const customMapped: FigmaWorkspaceTemplate[] = customTemplates.map((t) => ({
      ...t,
      promptTitle: t.previewSections?.[0]?.label || t.title,
      promptQuestion: t.previewSections?.[0]?.lines || t.subtitle,
      metaLabel: `${t.category.replace('_', ' ')} · Custom`,
    }));
    return [...customMapped, ...BUILT_IN_TEMPLATES];
  }, [customTemplates]);

  const visibleTemplates = useMemo(() => {
    return allTemplates.filter((tpl) => {
      if (activeTab !== 'all' && tpl.category !== activeTab) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          tpl.title.toLowerCase().includes(q) ||
          tpl.promptTitle.toLowerCase().includes(q) ||
          tpl.promptQuestion.toLowerCase().includes(q) ||
          tpl.code.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allTemplates, activeTab, searchQuery]);

  const handleCreateTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplTitle.trim() || !tplBody.trim()) return;
    addCustomTemplate({
      title: tplTitle.trim(),
      subtitle: tplSubtitle.trim() || 'A clear starting point, made yours.',
      category: tplCategory,
      previewSections: [
        { label: tplTitle.trim(), lines: tplBody.trim().slice(0, 90) },
      ],
      body: tplBody.trim(),
    });
    setTplTitle('');
    setTplSubtitle('');
    setTplBody('');
    setCreateOpen(false);
    toast.success('Custom template saved');
  };

  const handleCopyTemplate = (tpl: WorkspaceTemplate) => {
    navigator.clipboard?.writeText(tpl.body);
    setCopiedId(tpl.id);
    toast.success('Copied template structure to clipboard');
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleSaveTemplateToVault = (tpl: WorkspaceTemplate) => {
    const words = tpl.body.trim().split(/\s+/).filter(Boolean).length;
    addVaultItem({
      title: tpl.title,
      category: 'document',
      kind: 'document',
      content: tpl.body,
      wordCount: words,
      usedInWorkspaces: 0,
    });
    toast.success(`Added "${tpl.title}" to Reusable Vault`);
    setSelectedTemplate(null);
  };

  const handleInsertIntoWorkspace = (tpl: WorkspaceTemplate) => {
    if (!targetWorkspaceId) return;
    const opp = allOpportunities.find((o) => o.id === targetWorkspaceId);
    const firstPrompt =
      opp?.requirements.find((r) => r.type === 'text_prompt') || opp?.requirements[0];
    updateWorkspaceProposalDraft(targetWorkspaceId, tpl.body);
    if (firstPrompt) {
      updateItemDraft(targetWorkspaceId, firstPrompt.id, tpl.body);
    }
    toast.success('Applied template to workspace', {
      description: opp?.title || targetWorkspaceId,
    });
    setSelectedTemplate(null);
  };

  return (
    <div className="space-y-8 pb-16 min-w-0">
      {/* Header matching 04-templates.png */}
      <div className="space-y-2">
        <h1 className="font-display text-[30px] leading-[36px] font-normal text-[#18181B]">
          Templates
        </h1>
        <p className="text-[14px] leading-[21px] text-[#52525B] max-w-[65ch]">
          A stronger starting point for every application, pitch, and build.
        </p>
      </div>

      {/* Toolbar & Category Pills */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="w-full sm:w-44">
            <label htmlFor="templates-search" className="sr-only">
              Search templates
            </label>
            <input
              id="templates-search"
              type="search"
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="field-surface w-full rounded-[6px] px-3 h-[34px] text-base sm:text-[12px] font-medium placeholder:text-[#18181B]"
            />
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="btn-tactile-primary inline-flex items-center gap-1.5 px-3.5 h-[34px] rounded-[6px] text-[12px] font-medium self-start sm:self-auto"
          >
            + Create template
          </button>
        </div>

        {/* Category Filter Tabs (rounded-[6px] h-[34px]) */}
        <div className="flex items-center gap-2 flex-wrap">
          {(
            [
              { id: 'all', label: 'All templates' },
              { id: 'applications', label: 'Applications' },
              { id: 'pitch_decks', label: 'Pitch decks' },
              { id: 'build_planning', label: 'Build planning' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 h-[34px] rounded-[6px] text-[12px] font-medium transition-colors ${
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
      </div>

      {/* 3-Column Template Grid matching exact templates-v2.png (#FDFDFD cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleTemplates.map((tpl) => (
          <article
            key={tpl.id}
            className="bg-[#FDFDFD] rounded-[8px] p-5 flex flex-col justify-between gap-4 min-w-0 transition-colors duration-150"
          >
            {/* TOP: White inset preview box matching 04-templates.png */}
            <div className="bg-white rounded-[8px] p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#71717A]">
                    {tpl.code}
                  </span>
                  {tpl.isCustom && (
                    <button
                      type="button"
                      onClick={() => {
                        deleteCustomTemplate(tpl.id);
                        toast('Template removed', {
                          id: 'template-delete',
                          description: tpl.title,
                          action: {
                            label: 'Undo',
                            onClick: () =>
                              addCustomTemplate({
                                title: tpl.title,
                                subtitle: tpl.subtitle,
                                category: tpl.category,
                                previewSections: tpl.previewSections,
                                body: tpl.body,
                              }),
                          },
                        });
                      }}
                      aria-label={`Delete ${tpl.title}`}
                      className="p-0.5 text-[#63636B] hover:text-rose-600 rounded"
                    >
                      <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <h3 className="font-display text-[17px] leading-[24px] font-normal text-[#18181B]">
                  {tpl.promptTitle}
                </h3>
                <p className="text-[12px] leading-[18px] text-[#52525B] line-clamp-2">
                  {tpl.promptQuestion}
                </p>
              </div>


            </div>

            {/* BOTTOM: Template Title, Meta & Compact Button */}
            <div className="space-y-3">
              <div className="space-y-0.5">
                <h2 className="font-display text-[17px] leading-[26px] font-normal text-[#18181B]">
                  {tpl.title}
                </h2>
                <div className="text-[11px] leading-[17px] text-[#52525B]">
                  {tpl.metaLabel}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTemplate(tpl)}
                className="bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] px-3 h-[34px] rounded-[6px] text-[12px] font-medium inline-flex items-center gap-1.5"
              >
                <span>Use template</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Bottom #F5F0FB Callout Banner matching 04-templates.png */}
      <section className="callout-lavender p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
            Found an answer worth keeping?
          </h2>
          <p className="text-[13px] text-[#52525B]">
            Turn a great application into a reusable starting point in your Vault.
          </p>
        </div>

        <Link
          to="/vault"
          className="bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] inline-flex items-center gap-1.5 px-3.5 h-[34px] rounded-[6px] text-[12px] font-medium self-start sm:self-center flex-shrink-0"
        >
          <span>Open Reusable Vault</span>
          <span aria-hidden="true">→</span>
        </Link>
      </section>

      {/* Template Action / Preview Modal */}
      <AccessibleModal
        isOpen={Boolean(selectedTemplate)}
        onClose={() => setSelectedTemplate(null)}
        title={selectedTemplate?.title || ''}
        subtitle={selectedTemplate?.subtitle}
        size="md"
      >
        {selectedTemplate && (
          <div className="space-y-4">
            <pre className="p-4 rounded-[8px] bg-[#F7F7F9] text-[12px] leading-[19px] text-[#18181B] whitespace-pre-wrap font-sans max-h-60 overflow-y-auto">
              {selectedTemplate.body}
            </pre>

            {Object.keys(savedWorkspaces).length > 0 && (
              <div className="space-y-1.5">
                <label htmlFor="tpl-ws-select" className="text-[12px] font-semibold text-[#18181B] block">
                  Apply to workspace draft
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    id="tpl-ws-select"
                    value={targetWorkspaceId}
                    onChange={(e) => setTargetWorkspaceId(e.target.value)}
                    className="field-surface flex-1 rounded-[6px] px-3 py-2 text-base sm:text-[13px]"
                  >
                    {Object.keys(savedWorkspaces).map((wsId) => {
                      const opp = allOpportunities.find((o) => o.id === wsId);
                      return (
                        <option key={wsId} value={wsId}>
                          {opp?.title || wsId}
                        </option>
                      );
                    })}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleInsertIntoWorkspace(selectedTemplate)}
                    className="btn-tactile-primary px-4 h-[36px] rounded-[6px] text-[12px] font-medium flex-shrink-0"
                  >
                    Insert into Workspace
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 flex-wrap">
              <button
                type="button"
                onClick={() => handleSaveTemplateToVault(selectedTemplate)}
                className="px-4 h-[34px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] text-[12px] font-medium"
              >
                Save to Vault
              </button>
              <button
                type="button"
                onClick={() => handleCopyTemplate(selectedTemplate)}
                className="inline-flex items-center justify-center min-w-[104px] px-4 h-[34px] rounded-[6px] bg-[#18181B] text-white text-[12px] font-medium"
              >
                <StateSwap stateKey={copiedId === selectedTemplate.id ? 'copied' : 'copy'}>
                  {copiedId === selectedTemplate.id ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy text</span>
                    </>
                  )}
                </StateSwap>
              </button>
            </div>
          </div>
        )}
      </AccessibleModal>

      {/* Create Template Modal */}
      <AccessibleModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Custom Template"
        subtitle="Build your own reusable prompt or checklist outline."
        size="sm"
      >
        <form onSubmit={handleCreateTemplate} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="tpl-title" className="text-[13px] font-medium text-[#18181B] block">
              Template title
            </label>
            <input
              id="tpl-title"
              type="text"
              required
              value={tplTitle}
              onChange={(e) => setTplTitle(e.target.value)}
              placeholder="e.g., Ecosystem Grant Technical Spec"
              className="field-surface w-full rounded-[6px] px-3.5 py-2 text-base sm:text-[13px]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="tpl-sub" className="text-[13px] font-medium text-[#18181B] block">
              Short description
            </label>
            <input
              id="tpl-sub"
              type="text"
              value={tplSubtitle}
              onChange={(e) => setTplSubtitle(e.target.value)}
              placeholder="Optional summary"
              className="field-surface w-full rounded-[6px] px-3.5 py-2 text-base sm:text-[13px]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="tpl-cat" className="text-[13px] font-medium text-[#18181B] block">
              Category
            </label>
            <select
              id="tpl-cat"
              value={tplCategory}
              onChange={(e) => setTplCategory(e.target.value as TemplateCategory)}
              className="field-surface w-full rounded-[6px] px-3.5 py-2 text-base sm:text-[13px]"
            >
              <option value="applications">Applications</option>
              <option value="pitch_decks">Pitch decks</option>
              <option value="build_planning">Build planning</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="tpl-body" className="text-[13px] font-medium text-[#18181B] block">
              Outline body
            </label>
            <textarea
              id="tpl-body"
              rows={5}
              required
              value={tplBody}
              onChange={(e) => setTplBody(e.target.value)}
              placeholder="Write sections or prompts..."
              className="field-surface w-full rounded-[6px] p-3 text-base sm:text-[13px]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 h-[34px] rounded-[6px] bg-[#F3F3F6] text-[#18181B] text-[12px] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-tactile-primary px-4 h-[34px] rounded-[6px] text-[12px] font-medium"
            >
              Save template
            </button>
          </div>
        </form>
      </AccessibleModal>
    </div>
  );
};
