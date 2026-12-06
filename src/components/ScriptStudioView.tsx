import { useMemo, useState } from 'react';
import { Bookmark, Check, Copy } from 'lucide-react';
import type { GeneratedScript, ScriptBeat } from '../types';
import { copyToClipboard, countWords, formatScriptAsMarkdown } from '../utils/clipboard';
import { TeleprompterPreview } from './TeleprompterPreview';

interface ScriptStudioViewProps {
  script: GeneratedScript;
  onSaveToLibrary: () => void;
  isSaved: boolean;
}

export function ScriptStudioView({
  script,
  onSaveToLibrary,
  isSaved,
}: ScriptStudioViewProps) {
  const [activeBeatIndex, setActiveBeatIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    }
  };

  const allBeats = useMemo<Array<{ index: number; label: string; beat: ScriptBeat }>>(() => {
    return [
      { index: 0, label: 'Opening Hook', beat: script.openingHook },
      ...script.scenes.map((scene, i) => ({
        index: i + 1,
        label: `Scene ${scene.sceneNumber}`,
        beat: scene,
      })),
      {
        index: script.scenes.length + 1,
        label: 'Ending CTA',
        beat: script.endingCta,
      },
    ];
  }, [script]);

  const metrics = useMemo(() => {
    const totalWords = allBeats.reduce((sum, item) => sum + countWords(item.beat.voiceover), 0);
    const wpm = Math.round((totalWords / Math.max(1, script.durationSeconds)) * 60);
    return {
      totalWords,
      wpm,
      beatCount: allBeats.length,
    };
  }, [allBeats, script.durationSeconds]);

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {script.durationSeconds}s Script · {script.platform} · {script.language}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
            {script.title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {metrics.totalWords} spoken words · ~{metrics.wpm} WPM pace · {metrics.beatCount} timed beats
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onSaveToLibrary}
            disabled={isSaved}
            className="h-10 px-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSaved ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Bookmark className="w-3.5 h-3.5" />}
            {isSaved ? 'Saved' : 'Save Script'}
          </button>

          <button
            type="button"
            onClick={() => handleCopy('full-script', formatScriptAsMarkdown(script))}
            className="h-10 px-4 inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedId === 'full-script' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied Markdown
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Full Script
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Two-Column Production Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Scene-by-Scene Production Sheet */}
        <div className="xl:col-span-8 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-200 dark:divide-slate-800">
            {allBeats.map(({ index, label, beat }) => {
              const isSelected = index === activeBeatIndex;
              return (
                <div
                  key={`${label}-${index}`}
                  onClick={() => setActiveBeatIndex(index)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveBeatIndex(index);
                    }
                  }}
                  className={`p-5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose-500 ${
                    isSelected
                      ? 'bg-rose-50/50 dark:bg-rose-950/20'
                      : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
                        {beat.timeRange}
                      </span>
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {label}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(`vo-${index}`, beat.voiceover);
                      }}
                      className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copiedId === `vo-${index}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy Voiceover
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-7 space-y-2">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Voiceover / Dialogue
                      </p>
                      <p className="text-[15px] leading-relaxed text-slate-900 dark:text-slate-100 font-medium">
                        “{beat.voiceover}”
                      </p>
                    </div>

                    <div className="md:col-span-5 space-y-2.5 text-xs">
                      <div>
                        <p className="font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                          On-Screen Text
                        </p>
                        <p className="font-mono text-slate-900 dark:text-slate-100 font-medium">
                          {beat.onScreenText}
                        </p>
                      </div>
                      <div>
                        <p className="font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                          Suggested Visual
                        </p>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                          {beat.visual}
                        </p>
                      </div>
                      {beat.cameraOrEditingNote && (
                        <div>
                          <p className="font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                            Editing Note
                          </p>
                          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                            {beat.cameraOrEditingNote}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Production Notes, Quick Caption & Hashtags */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
            <div className="p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
                Production & Pacing Notes
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {script.productionNotes}
              </p>
            </div>

            <div className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-2 min-w-0">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Ready Caption & Hashtags
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {script.quickCaption}
                </p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 break-words">
                  {script.quickHashtags.join(' ')}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    'caption-tags',
                    `${script.quickCaption}\n\n${script.quickHashtags.join(' ')}`
                  )
                }
                className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedId === 'caption-tags' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Caption + Tags
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Sticky 9:16 Teleprompter Column */}
        <div className="xl:col-span-4 xl:sticky xl:top-6">
          <TeleprompterPreview
            script={script}
            activeBeatIndex={activeBeatIndex}
            onSelectBeat={setActiveBeatIndex}
          />
        </div>
      </div>
    </div>
  );
}
