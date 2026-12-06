import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, Trash2 } from 'lucide-react';
import type { SavedLibraryItem, StudioToolId } from '../types';

interface LibraryViewProps {
  items: SavedLibraryItem[];
  onOpenItem: (item: SavedLibraryItem) => void;
  onDeleteItem: (id: string) => void;
  onStartCreating: () => void;
}

const TYPE_LABELS: Record<Exclude<StudioToolId, 'library'>, string> = {
  script: 'Script',
  hooks: '10 Hooks',
  captions: 'Captions & Tags',
  ideas: 'Shorts Ideas',
  trends: 'Trend Research',
};

export function LibraryView({
  items,
  onOpenItem,
  onDeleteItem,
  onStartCreating,
}: LibraryViewProps) {
  const [filterType, setFilterType] = useState<'all' | Exclude<StudioToolId, 'library'>>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesType = filterType === 'all' || item.type === filterType;
      if (!matchesType) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.niche.toLowerCase().includes(q)
      );
    });
  }, [items, filterType, query]);

  if (items.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-4">
        <div className="space-y-1.5 max-w-md mx-auto">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Your Creator Library is empty
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Save generated scripts, hook packs, captions, Shorts ideas, or trend reports to build your reusable production library.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartCreating}
          className="h-10 px-5 inline-flex items-center justify-center rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors cursor-pointer"
        >
          Create Your First Script
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved scripts, hooks, or topics..."
            className="w-full h-10 pl-9 pr-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/40"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg overflow-x-auto max-w-full">
          {(['all', 'script', 'hooks', 'captions', 'ideas', 'trends'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterType === t
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {t === 'all' ? `All (${items.length})` : TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No saved items match your filter.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {TYPE_LABELS[item.type]} · {item.language} · {item.platform} ·{' '}
                  {new Date(item.createdAt).toLocaleDateString()}
                </p>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {item.niche}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onDeleteItem(item.id)}
                  className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Delete saved item"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenItem(item)}
                  className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open in Studio
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
