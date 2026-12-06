import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Check, Copy } from 'lucide-react';
import type { GeneratedHooksResult, HookCategory } from '../types';
import { copyToClipboard } from '../utils/clipboard';

interface HooksLabViewProps {
  result: GeneratedHooksResult;
  onUseHookForScript: (hookLine: string) => void;
  onSaveToLibrary: () => void;
  isSaved: boolean;
}

const CATEGORIES: Array<'All' | HookCategory> = [
  'All',
  'Curiosity',
  'Question',
  'Story',
  'Educational',
  'Surprise',
];

export function HooksLabView({
  result,
  onUseHookForScript,
  onSaveToLibrary,
  isSaved,
}: HooksLabViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | HookCategory>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredHooks = useMemo(() => {
    if (selectedCategory === 'All') return result.hooks;
    return result.hooks.filter(
      (h) => h.category.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [result.hooks, selectedCategory]);

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            First 3 Seconds Hook Lab · {result.hooks.length} Hooks · {result.language}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {result.topic}
          </h2>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onSaveToLibrary}
            disabled={isSaved}
            className="h-10 px-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSaved ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Bookmark className="w-3.5 h-3.5" />}
            {isSaved ? 'Saved' : 'Save Hooks'}
          </button>

          <button
            type="button"
            onClick={() =>
              handleCopy(
                'all-hooks',
                result.hooks
                  .map((h, i) => `${i + 1}. [${h.category}] "${h.hookLine}" (Text: ${h.onScreenText})`)
                  .join('\n')
              )
            }
            className="h-10 px-4 inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedId === 'all-hooks' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied All
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy All 10 Hooks
              </>
            )}
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg overflow-x-auto w-fit max-w-full">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Hooks List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
        {filteredHooks.map((hook, idx) => (
          <div key={hook.id || idx} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span className="font-mono font-semibold text-rose-600 dark:text-rose-400">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {hook.category} Hook
                </span>
                <span aria-hidden="true">·</span>
                <span>On-screen: {hook.onScreenText}</span>
              </div>

              <p className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                “{hook.hookLine}”
              </p>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <span className="font-medium text-slate-700 dark:text-slate-300">Visual:</span> {hook.visualTrigger}
                <span className="mx-2 text-slate-300 dark:text-slate-700">|</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">Why it holds attention:</span> {hook.whyItWorks}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCopy(`hook-${idx}`, hook.hookLine)}
                className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedId === `hook-${idx}` ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onUseHookForScript(hook.hookLine)}
                className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Build Script
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
