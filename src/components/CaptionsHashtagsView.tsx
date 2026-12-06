import { useState } from 'react';
import { Bookmark, Check, Copy } from 'lucide-react';
import type { GeneratedCaptionsHashtagsResult } from '../types';
import { copyToClipboard } from '../utils/clipboard';

interface CaptionsHashtagsViewProps {
  result: GeneratedCaptionsHashtagsResult;
  onSaveToLibrary: () => void;
  isSaved: boolean;
}

const CAPTION_SECTIONS: Array<{
  key: keyof GeneratedCaptionsHashtagsResult['captions'];
  label: string;
  description: string;
}> = [
  { key: 'short', label: 'Short Captions', description: 'Fast, punchy single-line captions for quick scrollers.' },
  { key: 'engaging', label: 'Engaging Captions', description: 'Conversation starters built to encourage replies.' },
  { key: 'educational', label: 'Educational Captions', description: 'Mini takeaways that prompt saves and bookmarks.' },
  { key: 'funny', label: 'Funny Captions', description: 'Lighthearted, relatable lines with natural humor.' },
  { key: 'promotional', label: 'Business Promotional', description: 'Clean product or service tie-ins without hard selling.' },
  { key: 'ctaLines', label: 'Call-to-Action Lines', description: 'Direct closing prompts you can append to any post.' },
];

export function CaptionsHashtagsView({
  result,
  onSaveToLibrary,
  isSaved,
}: CaptionsHashtagsViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    }
  };

  const allHashtags = [
    ...result.hashtags.nicheSpecific,
    ...result.hashtags.broadDiscovery,
    ...result.hashtags.communityLanguage,
  ].join(' ');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Captions & Hashtags · {result.platform} · {result.language}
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
            {isSaved ? 'Saved' : 'Save Set'}
          </button>

          <button
            type="button"
            onClick={() => handleCopy('all-hashtags', allHashtags)}
            className="h-10 px-4 inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedId === 'all-hashtags' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied All Hashtags
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy All Hashtags
              </>
            )}
          </button>
        </div>
      </div>

      {/* Two-Column Captions + Hashtags */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Captions Grid */}
        <div className="xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
          {CAPTION_SECTIONS.map((section) => {
            const items = result.captions[section.key] ?? [];
            return (
              <div key={section.key} className="p-5 space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {section.label}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {section.description}
                  </p>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {items.map((caption, idx) => {
                    const key = `${section.key}-${idx}`;
                    return (
                      <div
                        key={key}
                        className="py-3 first:pt-1 last:pb-0 flex items-start justify-between gap-4"
                      >
                        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                          {caption}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleCopy(key, caption)}
                          className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {copiedId === key ? (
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
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Hashtag Sets */}
        <div className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
          <div className="p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Relevant Hashtag Groups
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              {result.hashtags.usageTip}
            </p>
          </div>

          {[
            { id: 'niche', title: 'Niche-Specific', tags: result.hashtags.nicheSpecific },
            { id: 'broad', title: 'Broad Discovery', tags: result.hashtags.broadDiscovery },
            { id: 'community', title: 'Audience & Language', tags: result.hashtags.communityLanguage },
          ].map((group) => (
            <div key={group.id} className="p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {group.title} ({group.tags.length})
                </h4>
                <button
                  type="button"
                  onClick={() => handleCopy(`group-${group.id}`, group.tags.join(' '))}
                  className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === `group-${group.id}` ? 'Copied' : 'Copy group'}
                </button>
              </div>
              <p className="text-xs font-mono text-slate-700 dark:text-slate-300 leading-relaxed break-words">
                {group.tags.join(' ')}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
