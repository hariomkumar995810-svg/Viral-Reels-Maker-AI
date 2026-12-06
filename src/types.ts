export type StudioLanguage = 'English' | 'Hinglish' | 'Hindi';

export type StudioPlatform = 'Instagram Reels' | 'YouTube Shorts' | 'Both (Reels & Shorts)';

export type ScriptDuration = 15 | 30 | 60;

export type StudioToolId =
  | 'script'
  | 'hooks'
  | 'captions'
  | 'ideas'
  | 'trends'
  | 'library';

export interface CreatorBrief {
  niche: string;
  audience: string;
  platform: StudioPlatform;
  topic: string;
  duration: ScriptDuration;
  language: StudioLanguage;
  tone: string;
  ctaGoal: string;
}

export interface ScriptBeat {
  timeRange: string;
  visual: string;
  onScreenText: string;
  voiceover: string;
  cameraOrEditingNote?: string;
}

export interface GeneratedScript {
  title: string;
  durationSeconds: ScriptDuration;
  language: StudioLanguage;
  platform: StudioPlatform;
  openingHook: ScriptBeat;
  scenes: Array<ScriptBeat & { sceneNumber: number }>;
  endingCta: ScriptBeat;
  productionNotes: string;
  quickCaption: string;
  quickHashtags: string[];
}

export type HookCategory =
  | 'Curiosity'
  | 'Question'
  | 'Story'
  | 'Educational'
  | 'Surprise';

export interface GeneratedHook {
  id: string;
  category: HookCategory;
  hookLine: string;
  onScreenText: string;
  visualTrigger: string;
  whyItWorks: string;
}

export interface GeneratedHooksResult {
  topic: string;
  language: StudioLanguage;
  hooks: GeneratedHook[];
}

export interface GeneratedCaptionsHashtagsResult {
  topic: string;
  language: StudioLanguage;
  platform: StudioPlatform;
  captions: {
    short: string[];
    engaging: string[];
    educational: string[];
    funny: string[];
    promotional: string[];
    ctaLines: string[];
  };
  hashtags: {
    nicheSpecific: string[];
    broadDiscovery: string[];
    communityLanguage: string[];
    usageTip: string;
  };
}

export interface ShortsIdea {
  id: string;
  videoTitle: string;
  topic: string;
  hook: string;
  shortDescription: string;
  suggestedFormat: string;
  estimatedDuration: ScriptDuration;
}

export interface GeneratedIdeasResult {
  niche: string;
  language: StudioLanguage;
  ideas: ShortsIdea[];
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface VerifiedTrend {
  title: string;
  summary: string;
  dateContext: string;
  relevanceToNiche: string;
  contentAngle: string;
}

export interface CreativePrediction {
  angleTitle: string;
  concept: string;
  formatSuggestion: string;
  rationale: string;
}

export interface GeneratedTrendsResult {
  topic: string;
  language: StudioLanguage;
  researchedAt: string;
  browsingAvailable: boolean;
  verifiedTrends: VerifiedTrend[];
  creativePredictions: CreativePrediction[];
  sources: GroundingSource[];
  searchQueries: string[];
  rawSummary?: string;
}

export interface SavedLibraryItem {
  id: string;
  type: Exclude<StudioToolId, 'library'>;
  title: string;
  topic: string;
  niche: string;
  language: StudioLanguage;
  platform: StudioPlatform;
  createdAt: string;
  payload:
    | GeneratedScript
    | GeneratedHooksResult
    | GeneratedCaptionsHashtagsResult
    | GeneratedIdeasResult
    | GeneratedTrendsResult;
}
