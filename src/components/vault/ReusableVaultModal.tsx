import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FolderArchive, Plus, Sparkles } from 'lucide-react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { VaultCategory, VaultItem, VaultKind, ApplicationRequirement } from '../../types';
import { AccessibleModal } from '../ui/AccessibleModal';
import { StateSwap } from '../ui/StateSwap';
import { SearchIcon } from '../ui/FigmaIcons';
import { toast } from 'sonner';

interface ReusableVaultModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertSnippet?: (text: string, title?: string) => void;
  targetRequirement?: ApplicationRequirement | null;
  initialFormState?: {
    title: string;
    category: VaultCategory;
    content: string;
  } | null;
}

type VaultFilter = 'all' | VaultKind;

const CATEGORY_LABELS: Record<VaultCategory, string> = {
  bio: 'Bio',
  problem_statement: 'Problem statement',
  tam_model: 'Market size & metrics',
  personal_story: 'Origin story',
  tech_architecture: 'Architecture',
  general: 'Notes & other',
  document: 'Document',
  link: 'Link',
};

const KIND_LABELS: Record<VaultKind, string> = {
  answer: 'Answer',
  document: 'Document',
  link: 'Link',
};

function resolveVaultKind(item: VaultItem): VaultKind {
  if (item.kind) return item.kind;
  if (item.category === 'document' || item.category === 'tech_architecture') return 'document';
  if (item.category === 'link') return 'link';
  return 'answer';
}

export const ReusableVaultModal: React.FC<ReusableVaultModalProps> = ({
  isOpen,
  onClose,
  onInsertSnippet,
  targetRequirement,
  initialFormState,
}) => {
  const vaultItems = useWorkspaceStore((state) => state.vaultItems);
  const addVaultItem = useWorkspaceStore((state) => state.addVaultItem);
  const updateVaultItem = useWorkspaceStore((state) => state.updateVaultItem);
  const deleteVaultItem = useWorkspaceStore((state) => state.deleteVaultItem);
  const restoreVaultItem = useWorkspaceStore((state) => state.restoreVaultItem);

  const [selectedKind, setSelectedKind] = useState<VaultFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<VaultCategory>('bio');
  const [formContent, setFormContent] = useState('');

  useEffect(() => {
    if (initialFormState) {
      setFormTitle(initialFormState.title);
      setFormCategory(initialFormState.category);
      setFormContent(initialFormState.content);
      setIsAddingNew(true);
      setEditingId(null);
    }
  }, [initialFormState, isOpen]);

  const countWords = (str: string) => str.trim().split(/\s+/).filter(Boolean).length;

  const handleCopy = (item: VaultItem) => {
    navigator.clipboard.writeText(item.content);
    setCopiedId(item.id);
    toast.success('Copied to clipboard', {
      description: item.title,
    });
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleInsert = (item: VaultItem) => {
    if (onInsertSnippet) {
      onInsertSnippet(item.content, item.title);
      const targetName = targetRequirement ? targetRequirement.title : 'draft';
      toast.success(`Inserted into ${targetName}`, {
        description: item.title,
      });
      onClose();
    }
  };

  const handleDeleteWithUndo = (item: VaultItem) => {
    deleteVaultItem(item.id);
    toast('Snippet removed', {
      description: item.title,
      duration: 6000,
      action: {
        label: 'Undo',
        onClick: () => restoreVaultItem(item),
      },
    });
  };

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formContent.trim()) {
      toast.error('Enter both a title and snippet content');
      return;
    }

    const derivedKind: VaultKind =
      formCategory === 'document' || formCategory === 'tech_architecture'
        ? 'document'
        : formCategory === 'link'
        ? 'link'
        : 'answer';

    if (editingId) {
      updateVaultItem(editingId, {
        title: formTitle.trim(),
        category: formCategory,
        kind: derivedKind,
        content: formContent.trim(),
        wordCount: countWords(formContent),
      });
      toast.success('Snippet updated');
      setEditingId(null);
    } else {
      addVaultItem({
        title: formTitle.trim(),
        category: formCategory,
        kind: derivedKind,
        content: formContent.trim(),
        wordCount: countWords(formContent),
      });
      toast.success('Snippet saved to vault');
    }

    setIsAddingNew(false);
    setFormTitle('');
    setFormContent('');
    setFormCategory('bio');
  };

  const startEdit = (item: VaultItem) => {
    setEditingId(item.id);
    setFormTitle(item.title);
    setFormCategory(item.category);
    setFormContent(item.content);
    setIsAddingNew(true);
  };

  const kindCounts = useMemo(() => {
    const map = { all: vaultItems.length, answer: 0, document: 0, link: 0 };
    vaultItems.forEach((item) => {
      map[resolveVaultKind(item)] += 1;
    });
    return map;
  }, [vaultItems]);

  const filteredItems = vaultItems
    .filter((item) => selectedKind === 'all' || resolveVaultKind(item) === selectedKind)
    .filter((item) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return item.title.toLowerCase().includes(q) || item.content.toLowerCase().includes(q);
    });

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      titleId="vault-modal-title"
      descriptionId="vault-modal-desc"
      maxWidthClass="max-w-2xl"
      title="Reusable Vault"
      description="Store bios, origins, and core answers once to reuse across applications."
      icon={<FolderArchive className="w-4 h-4 stroke-[1.75]" />}
      closeLabel="Close Reusable Vault dialog"
    >
      <div className="space-y-4">
        {/* Target Requirement Context (calm lavender strip, never competes with Insert CTA) */}
        {targetRequirement && (
          <div className="px-3.5 py-2.5 rounded-[8px] bg-[#F5F0FB] flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles aria-hidden="true" className="w-3.5 h-3.5 text-[#3B0764] stroke-[2] flex-shrink-0" />
              <span className="text-[#3B0764] truncate">
                Inserting into <strong className="font-semibold">{targetRequirement.title}</strong>
              </span>
            </div>
            {targetRequirement.maxWords && (
              <span className="text-[11px] font-mono text-[#3B0764] flex-shrink-0 tabular-nums">
                {targetRequirement.maxWords}w max
              </span>
            )}
          </div>
        )}

        {/* Search + Add Toolbar */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <label htmlFor="vault-search" className="sr-only">
              Search reusable vault snippets
            </label>
            <SearchIcon className="w-3.5 h-3.5 text-[#8C8C95] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="vault-search"
              type="search"
              enterKeyHint="search"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saved snippets..."
              className="field-surface w-full rounded-[6px] ps-8 pe-12 h-[34px] text-base sm:text-[12px] font-medium placeholder:text-[#8C8C95]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 end-2 px-1.5 flex items-center text-[11px] font-medium text-[#52525B] hover:text-[#18181B]"
              >
                Clear
              </button>
            )}
          </div>

          {!isAddingNew && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setFormTitle('');
                setFormContent('');
                setFormCategory(
                  selectedKind === 'document'
                    ? 'document'
                    : selectedKind === 'link'
                    ? 'link'
                    : 'bio'
                );
                setIsAddingNew(true);
              }}
              className="bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] px-3 sm:px-3.5 h-[34px] rounded-[6px] text-[12px] font-medium inline-flex items-center justify-center gap-1.5 flex-shrink-0 transition-colors whitespace-nowrap"
            >
              <Plus aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
              <span>
                Add<span className="hidden sm:inline"> to vault</span>
              </span>
            </button>
          )}
        </div>

        {/* 4 Clean Filter Tabs (All, Answers, Documents, Links) */}
        <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Filter vault snippets">
          {(
            [
              { id: 'all', label: 'All items', count: kindCounts.all },
              { id: 'answer', label: 'Answers', count: kindCounts.answer },
              { id: 'document', label: 'Documents', count: kindCounts.document },
              { id: 'link', label: 'Links', count: kindCounts.link },
            ] as const
          ).map((tab) => {
            const isSelected = selectedKind === tab.id;
            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => setSelectedKind(tab.id)}
                aria-pressed={isSelected}
                className={`inline-flex items-center gap-1.5 px-3 h-[32px] rounded-[6px] text-[12px] font-medium transition-colors ${
                  isSelected
                    ? 'bg-[#18181B] text-white'
                    : 'bg-[#F3F3F6] text-[#52525B] hover:bg-[#EBEBEB] hover:text-[#18181B]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="tabular-nums opacity-75">{tab.count}</span>
              </button>
            );
          })}
        </div>

        {/* Add / Edit Form */}
        {isAddingNew && (
          <motion.form
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            onSubmit={handleSaveNew}
            className="p-5 rounded-[8px] bg-[#FDFDFD] border border-[#E4E4E7] space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[16px] leading-[24px] font-normal text-[#18181B]">
                {editingId ? 'Edit snippet' : 'New vault snippet'}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="text-xs font-medium text-[#52525B] hover:text-[#18181B]"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="vault-item-title" className="text-xs font-medium text-[#52525B] block mb-1.5">
                  Title
                </label>
                <input
                  id="vault-item-title"
                  type="text"
                  placeholder="e.g., Short founder bio"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="field-surface-white w-full rounded-[8px] px-3.5 h-[40px] text-base sm:text-[13px]"
                  required
                />
              </div>

              <div>
                <label htmlFor="vault-item-category" className="text-xs font-medium text-[#52525B] block mb-1.5">
                  Category
                </label>
                <select
                  id="vault-item-category"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as VaultCategory)}
                  className="field-surface-white w-full rounded-[8px] px-3.5 h-[40px] text-base sm:text-[13px]"
                >
                  {Object.entries(CATEGORY_LABELS).map(([catKey, label]) => (
                    <option key={catKey} value={catKey}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="vault-item-content" className="text-xs font-medium text-[#52525B]">
                  Content
                </label>
                <span className="text-xs font-mono text-[#52525B] tabular-nums">
                  {countWords(formContent)} words
                </span>
              </div>
              <textarea
                id="vault-item-content"
                rows={4}
                placeholder="Write or paste reusable text..."
                value={formContent}
                onChange={(e) => setFormContent(e.target.value)}
                className="field-surface-white w-full rounded-[8px] p-3.5 text-base sm:text-[13px] leading-relaxed"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] px-4 h-[34px] rounded-[6px] text-[12px] font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-tactile-primary px-4 h-[34px] rounded-[6px] text-[12px] font-medium"
              >
                {editingId ? 'Save changes' : 'Save snippet'}
              </button>
            </div>
          </motion.form>
        )}

        {/* Vault Items List (Single clear CTA per card + quiet metadata row) */}
        <div className="space-y-3">
          {filteredItems.length === 0 ? (
            <div className="p-8 rounded-[8px] bg-[#F7F7F9] text-center space-y-3">
              {searchQuery ? (
                <>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#18181B]">
                      No snippets match “{searchQuery}”
                    </p>
                    <p className="text-xs text-[#52525B] max-w-sm mx-auto">
                      Try a different keyword or clear the search filter.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="bg-white hover:bg-[#EBEBEB] text-[#18181B] px-4 h-[34px] rounded-[6px] text-[12px] font-medium transition-colors"
                  >
                    Clear search
                  </button>
                </>
              ) : (
                <>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#18181B]">No snippets here yet</p>
                    <p className="text-xs text-[#52525B] max-w-sm mx-auto">
                      Save your bio, answers, or links to reuse across applications.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setFormTitle('');
                      setFormContent('');
                      setFormCategory(
                        selectedKind === 'document'
                          ? 'document'
                          : selectedKind === 'link'
                          ? 'link'
                          : 'bio'
                      );
                      setIsAddingNew(true);
                    }}
                    className="bg-white hover:bg-[#EBEBEB] text-[#18181B] px-4 h-[34px] rounded-[6px] text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Plus aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                    <span>Add snippet</span>
                  </button>
                </>
              )}
            </div>
          ) : (
            filteredItems.map((item) => {
              const kind = resolveVaultKind(item);
              const maxWords = targetRequirement?.maxWords;
              const fits = !maxWords || item.wordCount <= maxWords;
              const diff = maxWords ? item.wordCount - maxWords : 0;

              return (
                <article
                  key={item.id}
                  className="group p-4 rounded-[8px] bg-[#F7F7F9] space-y-2.5"
                >
                  {/* Top Row: Eyebrow + Title + Single Primary CTA */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-0.5">
                      <span className="text-[10px] font-semibold leading-[15px] text-[#7E22CE] block">
                        {KIND_LABELS[kind]}
                      </span>
                      <h3 className="font-display text-[15px] leading-[22px] font-normal text-[#18181B] truncate">
                        {item.title}
                      </h3>
                    </div>

                    {onInsertSnippet ? (
                      <button
                        type="button"
                        onClick={() => handleInsert(item)}
                        className="btn-tactile-primary px-3.5 h-[32px] rounded-[6px] text-[12px] font-medium flex-shrink-0"
                      >
                        Insert
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleCopy(item)}
                        className="bg-white hover:bg-[#EBEBEB] text-[#18181B] px-3 h-[32px] rounded-[6px] text-[12px] font-medium min-w-[58px] inline-flex items-center justify-center flex-shrink-0 transition-colors"
                      >
                        <StateSwap stateKey={copiedId === item.id ? 'copied' : 'copy'}>
                          <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                        </StateSwap>
                      </button>
                    )}
                  </div>

                  {/* Content Preview */}
                  <p className="text-[13px] leading-[20px] text-[#52525B] line-clamp-3">
                    {item.content}
                  </p>

                  {/* Bottom Meta Row: Stats Left + Subtle Secondary Actions Right */}
                  <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] text-[#71717A]">
                    <div className="flex items-center gap-2 flex-wrap min-w-0 tabular-nums">
                      <span>{item.wordCount} words</span>
                      {maxWords && (
                        <span
                          className={`font-medium ${
                            fits ? 'text-[#065F46]' : 'text-[#92400E]'
                          }`}
                        >
                          · {fits ? 'Fits limit' : `${diff}w over limit`}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity duration-150">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="text-[11px] font-medium text-[#71717A] hover:text-[#18181B] px-1.5 py-0.5 rounded-[4px] hover:bg-[#EBEBEB] transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteWithUndo(item)}
                        className="text-[11px] font-medium text-[#71717A] hover:text-rose-700 px-1.5 py-0.5 rounded-[4px] hover:bg-rose-50 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </AccessibleModal>
  );
};
