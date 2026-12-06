import { ArrowRight, Bookmark, Check, ExternalLink, Globe } from 'lucide-react';
import type { GeneratedTrendsResult } from '../types';

interface TrendsResearchViewProps {
  result: GeneratedTrendsResult;
  onDraftScriptFromTrend: (title: string, angle: string) => void;
  onSaveToLibrary: () => void;
  isSaved: boolean;
}

export function TrendsResearchView({
  result,
  onDraftScriptFromTrend,
  onSaveToLibrary,
  isSaved,
}: TrendsResearchViewProps) {
  const formattedTime = new Date(result.researchedAt).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Trending Topic Research · {result.language} · Checked {formattedTime}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {result.topic}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {result.browsingAvailable
              ? `Live Google Search returned ${result.sources.length} reference source(s). Verified trends are separated from creative predictions below.`
              : 'Live web citations were not returned for this query; treat angles below as strategic creative concepts.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onSaveToLibrary}
          disabled={isSaved}
          className="h-10 px-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
        >
          {isSaved ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Bookmark className="w-3.5 h-3.5" />}
          {isSaved ? 'Saved' : 'Save Research'}
        </button>
      </div>

      {/* Fallback Raw Summary if JSON parse missed */}
      {result.rawSummary && result.verifiedTrends.length === 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
            Research Summary
          </h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
            {result.rawSummary}
          </p>
        </div>
      )}

      {/* Section 1: Verified Web Trends */}
      {result.verifiedTrends.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                01. Verified Current Trends
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Grounded in recent Google Search results — verify source links below before filming.
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {result.verifiedTrends.map((trend, idx) => (
              <div
                key={`${trend.title}-${idx}`}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                      Verified Trend
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{trend.dateContext}</span>
                  </div>
                  <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {trend.title}
                  </h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {trend.summary}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <span className="font-medium text-slate-800 dark:text-slate-200">Why it fits your audience:</span>{' '}
                    {trend.relevanceToNiche}
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <span className="font-medium text-rose-600 dark:text-rose-400">Recommended Reel Angle:</span>{' '}
                    {trend.contentAngle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onDraftScriptFromTrend(trend.title, trend.contentAngle)}
                  className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-center"
                >
                  Draft Script
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 2: Creative Predictions (Explicitly Separated) */}
      {result.creativePredictions.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              02. Creative Strategy Predictions
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Original content hypotheses and evergreen twists — these are strategic recommendations, not statistical guarantees.
            </p>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {result.creativePredictions.map((pred, idx) => (
              <div
                key={`${pred.angleTitle}-${idx}`}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-amber-700 dark:text-amber-400">
                      Creative Prediction
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{pred.formatSuggestion}</span>
                  </div>
                  <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {pred.angleTitle}
                  </h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {pred.concept}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {pred.rationale}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onDraftScriptFromTrend(pred.angleTitle, pred.concept)}
                  className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-center"
                >
                  Draft Script
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grounding Sources */}
      {result.sources.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Verified Search Sources ({result.sources.length})
            </h3>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {result.sources.map((src, i) => (
              <a
                key={`${src.uri}-${i}`}
                href={src.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 flex items-center justify-between gap-3 text-sm text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
              >
                <span className="truncate">{src.title}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              </a>
            ))}
          </div>

          {result.searchQueries.length > 0 && (
            <p className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
              Search queries used: {result.searchQueries.join(' · ')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
