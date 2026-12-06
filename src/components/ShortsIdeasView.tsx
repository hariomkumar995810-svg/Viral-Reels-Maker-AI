import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Check, Copy, Search } from 'lucide-react';
import type { GeneratedIdeasResult, ScriptDuration, ShortsIdea } from '../types';
import { copyToClipboard } from '../utils/clipboard';

interface ShortsIdeasViewProps {
  result: GeneratedIdeasResult;
  onTurnIntoScript: (idea: ShortsIdea) => void;
  onSaveToLibrary: () => void;
  isSaved: boolean;
}

export function ShortsIdeasView({
  result,
  onTurnIntoScript,
  onSaveToLibrary,
  isSaved,
}: ShortsIdeasViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [durationFilter, setDurationFilter] = useState<'all' | ScriptDuration>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredIdeas = useMemo(() => {
    return result.ideas.filter((idea) => {
      const matchesDuration =
        durationFilter === 'all' || idea.estimatedDuration === durationFilter;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchesDuration;
      return (
        matchesDuration &&
        (idea.videoTitle.toLowerCase().includes(q) ||
          idea.topic.toLowerCase().includes(q) ||
          idea.hook.toLowerCase().includes(q) ||
          idea.suggestedFormat.toLowerCase().includes(q))
      );
    });
  }, [result.ideas, searchQuery, durationFilter]);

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
            YouTube Shorts & Reels Ideas · {result.ideas.length} Concepts · {result.language}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {result.niche}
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
            {isSaved ? 'Saved' : 'Save Ideas'}
          </button>

          <button
            type="button"
            onClick={() =>
              handleCopy(
                'all-ideas',
                result.ideas
                  .map(
                    (idea, i) =>
                      `${i + 1}. ${idea.videoTitle} (${idea.estimatedDuration}s · ${idea.suggestedFormat})\nHook: ${idea.hook}\nSummary: ${idea.shortDescription}`
                  )
                  .join('\n\n')
              )
            }
            className="h-10 px-4 inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedId === 'all-ideas' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied All 10
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy All Ideas
              </>
            )}
          </button>
        </div>
      </div>

      {/* Search & Duration Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter ideas by title, hook, or format..."
            className="w-full h-10 pl-9 pr-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/40"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg w-fit">
          {(['all', 15, 30, 60] as const).map((dur) => (
            <button
              key={dur}
              type="button"
              onClick={() => setDurationFilter(dur)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                durationFilter === dur
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {dur === 'all' ? 'All Lengths' : `${dur}s`}
            </button>
          ))}
        </div>
      </div>

      {/* Ideas List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
        {filteredIdeas.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No ideas match your current search or duration filter.
          </div>
        ) : (
          filteredIdeas.map((idea, idx) => (
            <div
              key={idea.id || idx}
              className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span className="font-mono font-semibold text-rose-600 dark:text-rose-400">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{idea.topic}</span>
                  <span aria-hidden="true">·</span>
                  <span>{idea.suggestedFormat}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{idea.estimatedDuration}s</span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {idea.videoTitle}
                </h3>

                <p className="text-sm text-slate-700 dark:text-slate-300">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">Hook:</span> “{idea.hook}”
                </p>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {idea.shortDescription}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      `idea-${idx}`,
                      `${idea.videoTitle}\nHook: ${idea.hook}\nFormat: ${idea.suggestedFormat} (${idea.estimatedDuration}s)\n${idea.shortDescription}`
                    )
                  }
                  className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === `idea-${idx}` ? (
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
                  onClick={() => onTurnIntoScript(idea)}
                  className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Write Script
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
