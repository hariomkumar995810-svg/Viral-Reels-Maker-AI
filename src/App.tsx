import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Clapperboard,
  Flame,
  Hash,
  Lightbulb,
  Menu,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import type {
  CreatorBrief,
  GeneratedCaptionsHashtagsResult,
  GeneratedHooksResult,
  GeneratedIdeasResult,
  GeneratedScript,
  GeneratedTrendsResult,
  SavedLibraryItem,
  ScriptDuration,
  ShortsIdea,
  StudioLanguage,
  StudioPlatform,
  StudioToolId,
} from './types';
import { LANGUAGE_META, QUICK_PRESETS } from './utils/presets';
import { ScriptStudioView } from './components/ScriptStudioView';
import { HooksLabView } from './components/HooksLabView';
import { CaptionsHashtagsView } from './components/CaptionsHashtagsView';
import { ShortsIdeasView } from './components/ShortsIdeasView';
import { TrendsResearchView } from './components/TrendsResearchView';
import { LibraryView } from './components/LibraryView';

const STORAGE_KEY_LIBRARY = 'viral_reels_studio_library_v1';
const STORAGE_KEY_THEME = 'viral_reels_studio_theme_v1';

const NAV_ITEMS: Array<{
  id: StudioToolId;
  label: string;
  shortDesc: string;
  icon: typeof Clapperboard;
}> = [
  {
    id: 'script',
    label: 'Script Generator',
    shortDesc: '15s, 30s & 60s scripts',
    icon: Clapperboard,
  },
  {
    id: 'hooks',
    label: '3-Sec Hook Lab',
    shortDesc: '10 opening hooks',
    icon: Flame,
  },
  {
    id: 'captions',
    label: 'Captions & Hashtags',
    shortDesc: '6 caption styles + tags',
    icon: Hash,
  },
  {
    id: 'ideas',
    label: 'YouTube Shorts Ideas',
    shortDesc: '10 original concepts',
    icon: Lightbulb,
  },
  {
    id: 'trends',
    label: 'Trend Research',
    shortDesc: 'Live web-grounded trends',
    icon: TrendingUp,
  },
  {
    id: 'library',
    label: 'Saved Library',
    shortDesc: 'Your saved creations',
    icon: Bookmark,
  },
];

const INITIAL_BRIEF: CreatorBrief = {
  niche: 'Productivity & Focus',
  audience: 'Young professionals, students, and solo creators',
  platform: 'Instagram Reels',
  topic: '',
  duration: 30,
  language: 'English',
  tone: 'Energetic, practical, and clear',
  ctaGoal: 'Save & Follow',
};

export default function App() {
  const [activeTool, setActiveTool] = useState<StudioToolId>('script');
  const [brief, setBrief] = useState<CreatorBrief>(INITIAL_BRIEF);
  const [showAdvancedBrief, setShowAdvancedBrief] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_THEME) === 'dark';
    } catch {
      return false;
    }
  });

  // Tool results
  const [scriptResult, setScriptResult] = useState<GeneratedScript | null>(null);
  const [hooksResult, setHooksResult] = useState<GeneratedHooksResult | null>(null);
  const [captionsResult, setCaptionsResult] = useState<GeneratedCaptionsHashtagsResult | null>(null);
  const [ideasResult, setIdeasResult] = useState<GeneratedIdeasResult | null>(null);
  const [trendsResult, setTrendsResult] = useState<GeneratedTrendsResult | null>(null);

  // Loading & Error per active generation
  const [loadingTool, setLoadingTool] = useState<StudioToolId | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Saved Library
  const [library, setLibrary] = useState<SavedLibraryItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_LIBRARY);
      return raw ? (JSON.parse(raw) as SavedLibraryItem[]) : [];
    } catch {
      return [];
    }
  });

  // Track saved keys for active results
  const [savedSignature, setSavedSignature] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEY_THEME, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LIBRARY, JSON.stringify(library));
    } catch {
      // ignore storage errors
    }
  }, [library]);

  const activeNav = useMemo(
    () => NAV_ITEMS.find((n) => n.id === activeTool) ?? NAV_ITEMS[0],
    [activeTool]
  );

  const presets = QUICK_PRESETS[brief.language];
  const langCopy = LANGUAGE_META[brief.language];

  async function runGeneration(tool: Exclude<StudioToolId, 'library'>, overrideBrief?: Partial<CreatorBrief>) {
    const mergedBrief: CreatorBrief = { ...brief, ...overrideBrief };
    if (overrideBrief) {
      setBrief(mergedBrief);
    }

    const requiresTopic = tool !== 'ideas' && tool !== 'trends';
    if (requiresTopic && !mergedBrief.topic.trim()) {
      setErrorMessage('Please enter a video topic or choose one of the quick presets below.');
      return;
    }
    if (!requiresTopic && !mergedBrief.topic.trim() && !mergedBrief.niche.trim()) {
      setErrorMessage('Please enter a niche or topic first.');
      return;
    }

    setErrorMessage(null);
    setLoadingTool(tool);

    const endpointMap: Record<Exclude<StudioToolId, 'library'>, string> = {
      script: '/api/generate/script',
      hooks: '/api/generate/hooks',
      captions: '/api/generate/captions-hashtags',
      ideas: '/api/generate/ideas',
      trends: '/api/generate/trends',
    };

    try {
      const res = await fetch(endpointMap[tool], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mergedBrief),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Request failed. Please try again.');
      }

      if (tool === 'script') {
        setScriptResult(data as GeneratedScript);
        setSavedSignature((prev) => ({ ...prev, script: false }));
      } else if (tool === 'hooks') {
        setHooksResult(data as GeneratedHooksResult);
        setSavedSignature((prev) => ({ ...prev, hooks: false }));
      } else if (tool === 'captions') {
        setCaptionsResult(data as GeneratedCaptionsHashtagsResult);
        setSavedSignature((prev) => ({ ...prev, captions: false }));
      } else if (tool === 'ideas') {
        setIdeasResult(data as GeneratedIdeasResult);
        setSavedSignature((prev) => ({ ...prev, ideas: false }));
      } else if (tool === 'trends') {
        setTrendsResult(data as GeneratedTrendsResult);
        setSavedSignature((prev) => ({ ...prev, trends: false }));
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Something went wrong while generating.');
    } finally {
      setLoadingTool(null);
    }
  }

  function handleSaveCurrent(type: Exclude<StudioToolId, 'library'>) {
    let title = brief.topic || brief.niche;
    let payload: SavedLibraryItem['payload'] | null = null;

    if (type === 'script' && scriptResult) {
      title = scriptResult.title;
      payload = scriptResult;
    } else if (type === 'hooks' && hooksResult) {
      title = `10 Hooks: ${hooksResult.topic}`;
      payload = hooksResult;
    } else if (type === 'captions' && captionsResult) {
      title = `Captions & Tags: ${captionsResult.topic}`;
      payload = captionsResult;
    } else if (type === 'ideas' && ideasResult) {
      title = `10 Shorts Ideas: ${ideasResult.niche}`;
      payload = ideasResult;
    } else if (type === 'trends' && trendsResult) {
      title = `Trend Report: ${trendsResult.topic}`;
      payload = trendsResult;
    }

    if (!payload) return;

    const item: SavedLibraryItem = {
      id: `${type}-${Date.now()}`,
      type,
      title,
      topic: brief.topic || brief.niche,
      niche: brief.niche,
      language: brief.language,
      platform: brief.platform,
      createdAt: new Date().toISOString(),
      payload,
    };

    setLibrary((prev) => [item, ...prev]);
    setSavedSignature((prev) => ({ ...prev, [type]: true }));
  }

  function handleOpenLibraryItem(item: SavedLibraryItem) {
    setBrief((prev) => ({
      ...prev,
      topic: item.topic,
      niche: item.niche,
      language: item.language,
      platform: item.platform,
    }));

    if (item.type === 'script') {
      setScriptResult(item.payload as GeneratedScript);
    } else if (item.type === 'hooks') {
      setHooksResult(item.payload as GeneratedHooksResult);
    } else if (item.type === 'captions') {
      setCaptionsResult(item.payload as GeneratedCaptionsHashtagsResult);
    } else if (item.type === 'ideas') {
      setIdeasResult(item.payload as GeneratedIdeasResult);
    } else if (item.type === 'trends') {
      setTrendsResult(item.payload as GeneratedTrendsResult);
    }

    setSavedSignature((prev) => ({ ...prev, [item.type]: true }));
    setActiveTool(item.type);
  }

  function handleTurnIdeaIntoScript(idea: ShortsIdea) {
    setActiveTool('script');
    void runGeneration('script', {
      topic: `${idea.videoTitle} — Opening hook: "${idea.hook}" (${idea.suggestedFormat})`,
      duration: idea.estimatedDuration,
    });
  }

  function handleUseHookForScript(hookLine: string) {
    const baseTopic = brief.topic.trim() || hooksResult?.topic || 'this topic';
    setActiveTool('script');
    void runGeneration('script', {
      topic: `${baseTopic} (Start with this exact hook: "${hookLine}")`,
    });
  }

  function handleDraftScriptFromTrend(title: string, angle: string) {
    setActiveTool('script');
    void runGeneration('script', {
      topic: `${title}: ${angle}`,
    });
  }

  const currentResultExists =
    (activeTool === 'script' && Boolean(scriptResult)) ||
    (activeTool === 'hooks' && Boolean(hooksResult)) ||
    (activeTool === 'captions' && Boolean(captionsResult)) ||
    (activeTool === 'ideas' && Boolean(ideasResult)) ||
    (activeTool === 'trends' && Boolean(trendsResult));

  const generateButtonLabel: Record<Exclude<StudioToolId, 'library'>, string> = {
    script: `Generate ${brief.duration}s Script`,
    hooks: 'Generate 10 Hooks',
    captions: 'Generate Captions & Tags',
    ideas: 'Generate 10 Ideas',
    trends: 'Research Live Trends',
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Left Studio Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-150 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <span className="font-display font-bold text-base tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
            Viral Reels Studio
          </span>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Studio tools">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTool(item.id);
                  setErrorMessage(null);
                  setMobileNavOpen(false);
                }}
                className={`w-full px-3 py-2.5 rounded-lg flex items-center gap-3 text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold truncate flex items-center justify-between gap-2">
                    <span className="truncate">{item.label}</span>
                    {item.id === 'library' && library.length > 0 && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          isActive ? 'text-white/80 dark:text-slate-700' : 'text-slate-400'
                        }`}
                      >
                        {library.length}
                      </span>
                    )}
                  </div>
                  <div
                    className={`text-[11px] truncate ${
                      isActive
                        ? 'text-slate-300 dark:text-slate-600'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {item.shortDesc}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Global Language Selector in Sidebar Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Content Language
          </p>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(['English', 'Hinglish', 'Hindi'] as StudioLanguage[]).map((lang) => {
              const active = brief.language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setBrief((prev) => ({ ...prev, language: lang }))}
                  className={`py-1.5 px-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {lang === 'Hindi' ? 'हिन्दी' : lang}
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden h-10 w-10 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 dark:text-slate-400 hidden sm:inline whitespace-nowrap">
                Studio
              </span>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">/</span>
              <h1 className="font-display font-semibold text-slate-900 dark:text-slate-100 truncate">
                {activeNav.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {activeTool !== 'library' && (
              <button
                type="button"
                onClick={() => setActiveTool('library')}
                className="h-10 px-3.5 inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
              >
                <Bookmark className="w-3.5 h-3.5" />
                Saved ({library.length})
              </button>
            )}
          </div>
        </header>

        {/* Main Workspace Container */}
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* Creator Brief Form (shown on all 5 generator tools) */}
          {activeTool !== 'library' && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runGeneration(activeTool);
                }}
                className="space-y-4"
              >
                {/* Top Controls Row: Topic + Generate CTA */}
                <div className="flex flex-col lg:flex-row lg:items-end gap-3">
                  <div className="flex-1 space-y-1.5">
                    <label
                      htmlFor="topic-input"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {activeTool === 'ideas' || activeTool === 'trends'
                        ? 'Topic or Niche Focus'
                        : 'Video Topic or Idea'}
                    </label>
                    <input
                      id="topic-input"
                      type="text"
                      value={brief.topic}
                      onChange={(e) => setBrief((prev) => ({ ...prev, topic: e.target.value }))}
                      placeholder={
                        brief.language === 'Hindi'
                          ? 'उदाहरण: तेज़ी से काम करने के 3 नियम, अंग्रेज़ी बोलने के टिप्स...'
                          : brief.language === 'Hinglish'
                            ? 'e.g. 3 habits to work faster, Spoken English tips, SIP investing...'
                            : 'e.g. 3 habits to work faster, Spoken English tips, Morning cafe reel...'
                      }
                      className="w-full h-11 px-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/40"
                    />
                  </div>

                  {/* Duration selector when Script tool is active */}
                  {activeTool === 'script' && (
                    <div className="space-y-1.5 shrink-0">
                      <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Duration
                      </span>
                      <div className="h-11 flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                        {([15, 30, 60] as ScriptDuration[]).map((dur) => (
                          <button
                            key={dur}
                            type="button"
                            onClick={() => setBrief((prev) => ({ ...prev, duration: dur }))}
                            className={`h-9 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                              brief.duration === dur
                                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                            }`}
                          >
                            {dur}s
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowAdvancedBrief((prev) => !prev)}
                      className="h-11 px-3.5 inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      Brief Options
                    </button>

                    <button
                      type="submit"
                      disabled={loadingTool !== null}
                      className="h-11 px-5 inline-flex items-center justify-center rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {loadingTool === activeTool ? 'Generating...' : generateButtonLabel[activeTool]}
                    </button>
                  </div>
                </div>

                {/* Expandable Niche / Audience / Platform / Tone / CTA Grid */}
                {showAdvancedBrief && (
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Niche
                      </label>
                      <input
                        type="text"
                        value={brief.niche}
                        onChange={(e) => setBrief((prev) => ({ ...prev, niche: e.target.value }))}
                        className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/40"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Target Audience
                      </label>
                      <input
                        type="text"
                        value={brief.audience}
                        onChange={(e) => setBrief((prev) => ({ ...prev, audience: e.target.value }))}
                        className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/40"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Platform
                      </label>
                      <select
                        value={brief.platform}
                        onChange={(e) =>
                          setBrief((prev) => ({
                            ...prev,
                            platform: e.target.value as StudioPlatform,
                          }))
                        }
                        className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/40"
                      >
                        <option value="Instagram Reels">Instagram Reels</option>
                        <option value="YouTube Shorts">YouTube Shorts</option>
                        <option value="Both (Reels & Shorts)">Both (Reels & Shorts)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Tone
                      </label>
                      <input
                        type="text"
                        value={brief.tone}
                        onChange={(e) => setBrief((prev) => ({ ...prev, tone: e.target.value }))}
                        className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/40"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                        CTA Goal
                      </label>
                      <input
                        type="text"
                        value={brief.ctaGoal}
                        onChange={(e) => setBrief((prev) => ({ ...prev, ctaGoal: e.target.value }))}
                        className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/40"
                      />
                    </div>
                  </div>
                )}

                {/* Quick Presets & Active Brief Summary */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Quick fill:
                    </span>
                    {presets.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => void runGeneration(activeTool, preset.brief)}
                        disabled={loadingTool !== null}
                        className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {brief.niche} · {brief.platform} · {brief.language}
                  </p>
                </div>
              </form>
            </section>
          )}

          {/* Error Banner */}
          {errorMessage && (
            <div
              role="alert"
              className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-xl px-4 py-3 flex items-center justify-between gap-4"
            >
              <p className="text-sm text-rose-800 dark:text-rose-200">{errorMessage}</p>
              {activeTool !== 'library' && (
                <button
                  type="button"
                  onClick={() => void runGeneration(activeTool)}
                  className="h-8 px-3 inline-flex items-center gap-1.5 rounded-md bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Retry
                </button>
              )}
            </div>
          )}

          {/* Loading Skeleton */}
          {loadingTool === activeTool && activeTool !== 'library' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5 animate-pulse">
              <div className="space-y-2">
                <div className="h-3 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
                <div className="h-6 w-2/3 bg-slate-200 dark:bg-slate-800 rounded" />
              </div>
              <div className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-4">
                {[1, 2, 3, 4].map((row) => (
                  <div key={row} className="space-y-2">
                    <div className="h-3 w-28 bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="h-4 w-full bg-slate-100 dark:bg-slate-800/70 rounded" />
                    <div className="h-4 w-5/6 bg-slate-100 dark:bg-slate-800/70 rounded" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty State before first generation */}
          {activeTool !== 'library' && loadingTool !== activeTool && !currentResultExists && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 sm:p-10 space-y-8">
              <div className="max-w-2xl space-y-2.5">
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {activeNav.label} · {langCopy.nativeLabel}
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight text-balance">
                  {langCopy.welcomeTitle}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {langCopy.welcomeSub}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-6 border-t border-slate-200 dark:border-slate-800">
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    15s, 30s & 60s Scripts
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Timed scene-by-scene breakdowns with spoken voiceover, on-screen text, visuals, and a 9:16 teleprompter preview.
                  </p>
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Hooks, Captions & Shorts Ideas
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    10 categorized 3-second hooks, 6 caption styles, clean niche hashtags, and 10 ready-to-script Shorts concepts.
                  </p>
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Live Grounded Trend Research
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Separates verified current trends with source links from strategic creative predictions—never fabricated metrics.
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Active Tool Results */}
          {loadingTool !== activeTool && activeTool === 'script' && scriptResult && (
            <ScriptStudioView
              script={scriptResult}
              onSaveToLibrary={() => handleSaveCurrent('script')}
              isSaved={Boolean(savedSignature.script)}
            />
          )}

          {loadingTool !== activeTool && activeTool === 'hooks' && hooksResult && (
            <HooksLabView
              result={hooksResult}
              onUseHookForScript={handleUseHookForScript}
              onSaveToLibrary={() => handleSaveCurrent('hooks')}
              isSaved={Boolean(savedSignature.hooks)}
            />
          )}

          {loadingTool !== activeTool && activeTool === 'captions' && captionsResult && (
            <CaptionsHashtagsView
              result={captionsResult}
              onSaveToLibrary={() => handleSaveCurrent('captions')}
              isSaved={Boolean(savedSignature.captions)}
            />
          )}

          {loadingTool !== activeTool && activeTool === 'ideas' && ideasResult && (
            <ShortsIdeasView
              result={ideasResult}
              onTurnIntoScript={handleTurnIdeaIntoScript}
              onSaveToLibrary={() => handleSaveCurrent('ideas')}
              isSaved={Boolean(savedSignature.ideas)}
            />
          )}

          {loadingTool !== activeTool && activeTool === 'trends' && trendsResult && (
            <TrendsResearchView
              result={trendsResult}
              onDraftScriptFromTrend={handleDraftScriptFromTrend}
              onSaveToLibrary={() => handleSaveCurrent('trends')}
              isSaved={Boolean(savedSignature.trends)}
            />
          )}

          {activeTool === 'library' && (
            <LibraryView
              items={library}
              onOpenItem={handleOpenLibraryItem}
              onDeleteItem={(id) =>
                setLibrary((prev) => prev.filter((entry) => entry.id !== id))
              }
              onStartCreating={() => setActiveTool('script')}
            />
          )}
        </main>
      </div>
    </div>
  );
}
