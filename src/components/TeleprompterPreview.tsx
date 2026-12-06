import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import type { GeneratedScript, ScriptBeat } from '../types';

interface TeleprompterPreviewProps {
  script: GeneratedScript;
  activeBeatIndex: number;
  onSelectBeat: (index: number) => void;
}

interface TimelineBeat extends ScriptBeat {
  label: string;
  startSec: number;
  endSec: number;
}

function parseTimeRange(range: string, fallbackStart: number, fallbackEnd: number): { start: number; end: number } {
  const matches = range.match(/\d+(?:\.\d+)?/g);
  if (matches && matches.length >= 2) {
    const start = Number(matches[0]);
    const end = Number(matches[1]);
    if (!Number.isNaN(start) && !Number.isNaN(end) && end > start) {
      return { start, end };
    }
  }
  return { start: fallbackStart, end: fallbackEnd };
}

export function TeleprompterPreview({
  script,
  activeBeatIndex,
  onSelectBeat,
}: TeleprompterPreviewProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const beats = useMemo<TimelineBeat[]>(() => {
    const total = script.durationSeconds || 30;
    const rawList: Array<{ label: string; beat: ScriptBeat }> = [
      { label: 'Opening Hook', beat: script.openingHook },
      ...script.scenes.map((scene) => ({
        label: `Scene ${scene.sceneNumber}`,
        beat: scene,
      })),
      { label: 'Ending CTA', beat: script.endingCta },
    ];

    const slice = total / Math.max(1, rawList.length);
    return rawList.map((item, idx) => {
      const { start, end } = parseTimeRange(
        item.beat.timeRange,
        Math.round(idx * slice),
        Math.round((idx + 1) * slice)
      );
      return {
        ...item.beat,
        label: item.label,
        startSec: start,
        endSec: end,
      };
    });
  }, [script]);

  const totalDuration = useMemo(() => {
    const last = beats[beats.length - 1];
    return Math.max(script.durationSeconds || 30, last?.endSec || 30);
  }, [beats, script.durationSeconds]);

  useEffect(() => {
    setIsPlaying(false);
    setElapsedSec(0);
  }, [script]);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = Number((prev + 0.2).toFixed(1));
        if (next >= totalDuration) {
          setIsPlaying(false);
          return totalDuration;
        }
        return next;
      });
    }, 200);
    return () => window.clearInterval(interval);
  }, [isPlaying, totalDuration]);

  useEffect(() => {
    if (!isPlaying) return;
    const idx = beats.findIndex((b) => elapsedSec >= b.startSec && elapsedSec < b.endSec);
    if (idx !== -1 && idx !== activeBeatIndex) {
      onSelectBeat(idx);
    }
  }, [elapsedSec, isPlaying, beats, activeBeatIndex, onSelectBeat]);

  const safeIndex = Math.min(Math.max(0, activeBeatIndex), beats.length - 1);
  const currentBeat = beats[safeIndex];

  const handleSelectBeat = (idx: number) => {
    const clamped = Math.min(Math.max(0, idx), beats.length - 1);
    onSelectBeat(clamped);
    setElapsedSec(beats[clamped]?.startSec ?? 0);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setElapsedSec(0);
    onSelectBeat(0);
  };

  const handleTogglePlay = () => {
    if (elapsedSec >= totalDuration) {
      setElapsedSec(0);
      onSelectBeat(0);
    }
    setIsPlaying((prev) => !prev);
  };

  if (!currentBeat) return null;

  const progressPct = Math.min(100, Math.max(0, (elapsedSec / totalDuration) * 100));

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            9:16 Teleprompter Preview
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Beat {safeIndex + 1} of {beats.length} · {currentBeat.timeRange}
          </p>
        </div>
        <span className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
          {Math.floor(elapsedSec)}s / {totalDuration}s
        </span>
      </div>

      <div className="p-4 flex flex-col items-center">
        {/* 9:16 Vertical Stage */}
        <div className="w-full max-w-[280px] aspect-[9/16] bg-slate-950 text-white rounded-xl border border-slate-800 relative flex flex-col justify-between p-4 overflow-hidden select-none">
          {/* Top progress segments */}
          <div className="space-y-2 z-10">
            <div className="flex items-center gap-1">
              {beats.map((b, idx) => {
                const isDone = idx < safeIndex;
                const isCurrent = idx === safeIndex;
                return (
                  <button
                    key={`${b.label}-${idx}`}
                    type="button"
                    onClick={() => handleSelectBeat(idx)}
                    aria-label={`Jump to ${b.label}`}
                    className="h-1 flex-1 rounded-full bg-white/20 overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                  >
                    <div
                      className={`h-full transition-all duration-150 ${
                        isDone
                          ? 'w-full bg-white'
                          : isCurrent
                            ? 'w-full bg-rose-500'
                            : 'w-0 bg-transparent'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono tabular-nums">
              <span>{currentBeat.label}</span>
              <span>{currentBeat.timeRange}</span>
            </div>
          </div>

          {/* Center On-Screen Text Overlay Simulation */}
          <div className="my-auto py-4 text-center space-y-4 z-10">
            <div className="inline-block bg-white text-slate-950 font-display font-bold text-base leading-snug px-3.5 py-2 rounded-lg shadow-sm max-w-full break-words">
              {currentBeat.onScreenText}
            </div>

            <div className="pt-2 border-t border-white/10 text-left">
              <p className="text-[11px] font-medium text-slate-400 mb-1">
                Voiceover Cue
              </p>
              <p className="text-sm leading-relaxed text-slate-100 font-medium">
                “{currentBeat.voiceover}”
              </p>
            </div>
          </div>

          {/* Bottom Visual & Safe-Area Cue */}
          <div className="pt-3 border-t border-white/10 space-y-1 z-10">
            <p className="text-[11px] font-medium text-slate-400">
              Visual Action
            </p>
            <p className="text-xs leading-relaxed text-slate-300 line-clamp-3">
              {currentBeat.visual}
            </p>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="w-full max-w-[280px] mt-4 space-y-3">
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-rose-600 transition-all duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Reset preview"
              title="Reset"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectBeat(safeIndex - 1)}
                disabled={safeIndex === 0}
                className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                aria-label="Previous beat"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleTogglePlay}
                className="h-10 px-4 inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    Play Beat Timer
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleSelectBeat(safeIndex + 1)}
                disabled={safeIndex >= beats.length - 1}
                className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                aria-label="Next beat"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
