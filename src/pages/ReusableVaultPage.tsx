import React, { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { VaultCategory, VaultItem, VaultKind } from '../types';
import { AccessibleModal } from '../components/ui/AccessibleModal';
import { StateSwap } from '../components/ui/StateSwap';
import { SearchIcon } from '../components/ui/FigmaIcons';
import { toast } from 'sonner';

type VaultFilter = 'all' | VaultKind;
type VaultSort = 'recent' | 'used' | 'alpha';

function resolveVaultKind(item: VaultItem): VaultKind {
  if (item.kind) return item.kind;
  if (item.category === 'document' || item.category === 'tech_architecture') return 'document';
  if (item.category === 'link') return 'link';
  return 'answer';
}

const KIND_META: Record<VaultKind, { label: string; colorClass: string }> = {
  answer: { label: 'Answer', colorClass: 'text-[#7E22CE]' },
  document: { label: 'Document', colorClass: 'text-[#7E22CE]' },
  link: { label: 'Link', colorClass: 'text-[#7E22CE]' },
};

export const ReusableVaultPage: React.FC = () => {
  const vaultItems = useWorkspaceStore((state) => state.vaultItems);
  const addVaultItem = useWorkspaceStore((state) => state.addVaultItem);
  const deleteVaultItem = useWorkspaceStore((state) => state.deleteVaultItem);
  const restoreVaultItem = useWorkspaceStore((state) => state.restoreVaultItem);

  const [searchQuery, setSearchQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<VaultFilter>('all');
  const [sortBy, setSortBy] = useState<VaultSort>('recent');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [titleInput, setTitleInput] = useState('');
  const [kindInput, setKindInput] = useState<VaultKind>('answer');
  const [contentInput, setContentInput] = useState('');

  const counts = useMemo(() => {
    const result = { all: vaultItems.length, answer: 0, document: 0, link: 0 };
    vaultItems.forEach((item) => {
      result[resolveVaultKind(item)] += 1;
    });
    return result;
  }, [vaultItems]);

  const filteredItems = useMemo(() => {
    return vaultItems
      .filter((item) => {
        const k = resolveVaultKind(item);
        if (kindFilter !== 'all' && k !== kindFilter) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            item.title.toLowerCase().includes(q) ||
            item.content.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'alpha') return a.title.localeCompare(b.title);
        if (sortBy === 'used') return (b.usedInWorkspaces || 0) - (a.usedInWorkspaces || 0);
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [vaultItems, kindFilter, searchQuery, sortBy]);

  const handleCopy = (item: VaultItem) => {
    navigator.clipboard?.writeText(item.content);
    setCopiedId(item.id);
    toast.success(`Copied "${item.title}"`);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleDelete = (item: VaultItem) => {
    deleteVaultItem(item.id);
    toast('Removed from Vault', {
      description: item.title,
      action: {
        label: 'Undo',
        onClick: () => restoreVaultItem(item),
      },
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim() || !contentInput.trim()) return;
    const categoryMap: Record<VaultKind, VaultCategory> = {
      answer: 'general',
      document: 'document',
      link: 'link',
    };
    const words = contentInput.trim().split(/\s+/).filter(Boolean).length;
    addVaultItem({
      title: titleInput.trim(),
      kind: kindInput,
      category: categoryMap[kindInput],
      content: contentInput.trim(),
      wordCount: words,
      usedInWorkspaces: 0,
    });
    setTitleInput('');
    setContentInput('');
    setAddOpen(false);
    toast.success('Added snippet to Reusable Vault');
  };

  const formatFooterMeta = (item: VaultItem, kind: VaultKind) => {
    const dateStr = new Date(item.updatedAt).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    const isToday = new Date(item.updatedAt).toDateString() === new Date().toDateString();
    const when = isToday ? 'Updated today' : `Updated ${dateStr}`;
    if (kind === 'link') return `Project link · ${when}`;
    if (kind === 'document') return `${item.wordCount}w · ${when}`;
    const usage =
      (item.usedInWorkspaces ?? 0) > 0
        ? `Used in ${item.usedInWorkspaces} workspace${item.usedInWorkspaces === 1 ? '' : 's'}`
        : 'Not used yet';
    return `${when} · ${usage}`;
  };

  return (
    <div className="space-y-8 pb-16 min-w-0">
      {/* Header matching 08-vault.png */}
      <div className="space-y-2">
        <h1 className="font-display text-[30px] leading-[36px] font-normal text-[#18181B]">
          Reusable Vault
        </h1>
        <p className="text-[14px] leading-[21px] text-[#52525B] max-w-[65ch]">
          Your best answers, links, and resources. Ready for the next application.
        </p>
      </div>

      {/* Search + Add Bar matching vault-v2.png (356px search with magnifying glass) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-[356px]">
            <label htmlFor="vault-page-search" className="sr-only">
              Search your vault for saved templates
            </label>
            <SearchIcon className="w-3.5 h-3.5 text-[#8C8C95] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="vault-page-search"
              type="search"
              placeholder="Search your vault for saved templates"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="field-surface w-full rounded-[6px] ps-8 pe-3 h-[34px] text-base sm:text-[12px] font-medium placeholder:text-[#8C8C95]"
            />
          </div>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="btn-tactile-primary inline-flex items-center px-3.5 h-[34px] rounded-[6px] text-[12px] font-medium self-start sm:self-auto"
          >
            + Add to vault
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 flex-wrap">
          {(
            [
              { id: 'all', label: 'All items', count: counts.all },
              { id: 'answer', label: 'Answers', count: counts.answer },
              { id: 'document', label: 'Documents', count: counts.document },
              { id: 'link', label: 'Links', count: counts.link },
            ] as const
          ).map((tab) => {
            const active = kindFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setKindFilter(tab.id)}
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
        </div>
      </div>

      {/* Library Section Header + 2-Col Cards matching 08-vault.png */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
            Ready to reuse
          </h2>

          <div>
            <label htmlFor="vault-sort" className="sr-only">
              Sort vault items
            </label>
            <select
              id="vault-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as VaultSort)}
              className="field-surface rounded-[6px] px-3 h-[34px] text-base sm:text-[12px] font-medium text-[#18181B]"
            >
              <option value="recent">Recently updated ▾</option>
              <option value="used">Most used</option>
              <option value="alpha">Alphabetical</option>
            </select>
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="bg-[#FDFDFD] rounded-[8px] p-10 text-center space-y-2">
            <p className="text-[14px] font-semibold text-[#18181B]">No matching Vault snippets</p>
            <p className="text-[13px] text-[#52525B]">
              Try clearing your filter or add a reusable answer block.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredItems.map((item) => {
              const kind = resolveVaultKind(item);
              const meta = KIND_META[kind];
              return (
                <article
                  key={item.id}
                  className="group bg-[#FDFDFD] surface-article-interactive rounded-[8px] p-5 flex flex-col justify-between gap-3 min-w-0 transition-colors duration-150"
                >
                  <div className="space-y-2 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-semibold leading-[15px] ${meta.colorClass}`}
                      >
                        {meta.label}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          aria-label={`Delete ${item.title}`}
                          className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded-[6px] text-[#71717A] hover:text-rose-600 transition-opacity"
                        >
                          <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopy(item)}
                          className="inline-flex items-center justify-center px-3 h-[34px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] text-[12px] font-medium min-w-[58px]"
                        >
                          <StateSwap stateKey={copiedId === item.id ? 'copied' : 'copy'}>
                            <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                          </StateSwap>
                        </button>
                      </div>
                    </div>

                    <h3 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
                      {item.title}
                    </h3>

                    <p className="text-[13px] leading-[20px] text-[#52525B] line-clamp-2">
                      {item.content}
                    </p>
                  </div>

                  <div className="text-[11px] text-[#71717A] pt-1">
                    {formatFooterMeta(item, kind)}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom #FDFDFD Callout matching vault-v2.png */}
      <section className="bg-[#FDFDFD] rounded-[8px] p-5 space-y-1.5">
        <h2 className="font-display text-[17px] leading-[26px] font-normal text-[#18181B]">
          Reuse the foundation. Tailor the story.
        </h2>
        <p className="text-[13px] leading-[20px] text-[#52525B]">
          Bring a saved answer into any workspace, then adapt it to the opportunity’s exact questions and criteria.
        </p>
      </section>

      {/* Add to Vault Modal */}
      <AccessibleModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add to Reusable Vault"
        subtitle="Store approved wording or canonical project links once and reuse everywhere."
        size="sm"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="v-new-title" className="text-[13px] font-medium text-[#18181B] block">
              Title
            </label>
            <input
              id="v-new-title"
              type="text"
              required
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder="e.g., Team architecture summary"
              className="field-surface w-full rounded-[6px] px-3.5 py-2 text-base sm:text-[13px]"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-[13px] font-medium text-[#18181B] block">Item type</span>
            <div className="flex items-center gap-2">
              {(['answer', 'document', 'link'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKindInput(k)}
                  className={`px-3 h-[32px] rounded-[6px] text-[12px] font-medium capitalize ${
                    kindInput === k
                      ? 'bg-[#18181B] text-white'
                      : 'bg-[#F3F3F6] text-[#52525B]'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="v-new-content" className="text-[13px] font-medium text-[#18181B] block">
              Content
            </label>
            <textarea
              id="v-new-content"
              rows={5}
              required
              value={contentInput}
              onChange={(e) => setContentInput(e.target.value)}
              placeholder="Paste text snippet, outline, or canonical URL..."
              className="field-surface w-full rounded-[6px] p-3 text-base sm:text-[13px]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-4 h-[34px] rounded-[6px] bg-[#F3F3F6] text-[#18181B] text-[12px] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-tactile-primary px-4 h-[34px] rounded-[6px] text-[12px] font-medium"
            >
              Save snippet
            </button>
          </div>
        </form>
      </AccessibleModal>
    </div>
  );
};
