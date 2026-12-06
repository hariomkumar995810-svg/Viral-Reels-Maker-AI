import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new ApiError(
      'GEMINI_API_KEY is not configured. Please check your key in the Settings > Secrets panel.',
      400,
      'API_KEY_MISSING'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function normalizeError(err: unknown): { status: number; code: string; message: string } {
  if (err instanceof ApiError) {
    return { status: err.status, code: err.code, message: err.message };
  }
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      status: 403,
      code: 'API_KEY_INVALID',
      message: 'Gemini API key is invalid or unauthorized. Please verify your API key in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message: 'Rate limit or quota exceeded. Wait a moment and retry, or check your quota in Settings > Secrets.',
    };
  }
  if (msg.includes('NOT_FOUND') || msg.includes('404')) {
    return {
      status: 404,
      code: 'MODEL_NOT_FOUND',
      message: 'Requested Gemini model could not be found. Please check model availability.',
    };
  }
  return {
    status: 500,
    code: 'GENERATION_FAILED',
    message: msg || 'Failed to generate content. Please try again.',
  };
}

function languageInstruction(language: string): string {
  if (language === 'Hindi') {
    return 'Respond strictly in natural, conversational Hindi using Devanagari script (हिन्दी). Keep words simple, punchy, and relatable for Indian short-form video viewers. Hashtags may include standard English discovery tags alongside Hindi tags.';
  }
  if (language === 'Hinglish') {
    return 'Respond strictly in natural, engaging Hinglish (conversational Hindi written in Roman script mixed with everyday English words, the way top Indian creators speak on Reels/Shorts). Avoid stiff textbook phrasing.';
  }
  return 'Respond strictly in crisp, natural, creator-friendly English.';
}

function durationWordGuide(duration: number): string {
  if (duration === 15) {
    return 'Target total spoken voiceover across hook + scenes + CTA: 35–45 words total, paced cleanly for a 15-second video (include 2 concise body scenes between hook and CTA).';
  }
  if (duration === 60) {
    return 'Target total spoken voiceover across hook + scenes + CTA: 135–165 words total, paced cleanly for a 60-second video (include 4–5 detailed body scenes between hook and CTA).';
  }
  return 'Target total spoken voiceover across hook + scenes + CTA: 70–88 words total, paced cleanly for a 30-second video (include 3 tight body scenes between hook and CTA).';
}

function stripJsonFence(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

const CORE_STRATEGIST_RULES = `You are Viral Reels Maker AI, an advanced social media content strategist and short-form video script creator.
Rules:
- Make content original, practical, and ready to film immediately.
- Use strong, curiosity-driven, honest hooks.
- NEVER promise guaranteed virality, views, or follower counts.
- NEVER fabricate statistics, fake studies, or made-up trend metrics.
- Keep visuals realistic for solo creators, influencers, or small businesses to shoot with a phone or simple setup.`;

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, model: MODEL_NAME });
  });

  // 1. Viral Script Generator (15s, 30s, 60s)
  app.post('/api/generate/script', async (req: Request, res: Response) => {
    try {
      const {
        niche = 'General Creator',
        audience = 'Young professionals and creators',
        platform = 'Instagram Reels',
        topic,
        duration = 30,
        language = 'English',
        tone = 'Energetic and practical',
        ctaGoal = 'Save & Follow',
      } = req.body ?? {};

      if (!topic || typeof topic !== 'string' || !topic.trim()) {
        res.status(400).json({ error: 'Please enter a video topic first.' });
        return;
      }

      const validDuration = duration === 15 || duration === 60 ? duration : 30;
      const ai = getAiClient();

      const prompt = `Create a complete ${validDuration}-second short-form video script.
Niche: ${niche}
Target Audience: ${audience}
Platform: ${platform}
Topic: ${topic.trim()}
Creator Tone: ${tone}
CTA Goal: ${ctaGoal}
Language: ${language}`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `${CORE_STRATEGIST_RULES}\n${languageInstruction(language)}\n${durationWordGuide(validDuration)}\nEnsure timestamps sequentially add up cleanly to 0-${validDuration}s.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              durationSeconds: { type: Type.INTEGER },
              language: { type: Type.STRING },
              platform: { type: Type.STRING },
              openingHook: {
                type: Type.OBJECT,
                properties: {
                  timeRange: { type: Type.STRING },
                  visual: { type: Type.STRING },
                  onScreenText: { type: Type.STRING },
                  voiceover: { type: Type.STRING },
                  cameraOrEditingNote: { type: Type.STRING },
                },
                required: ['timeRange', 'visual', 'onScreenText', 'voiceover'],
              },
              scenes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    sceneNumber: { type: Type.INTEGER },
                    timeRange: { type: Type.STRING },
                    visual: { type: Type.STRING },
                    onScreenText: { type: Type.STRING },
                    voiceover: { type: Type.STRING },
                    cameraOrEditingNote: { type: Type.STRING },
                  },
                  required: ['sceneNumber', 'timeRange', 'visual', 'onScreenText', 'voiceover'],
                },
              },
              endingCta: {
                type: Type.OBJECT,
                properties: {
                  timeRange: { type: Type.STRING },
                  visual: { type: Type.STRING },
                  onScreenText: { type: Type.STRING },
                  voiceover: { type: Type.STRING },
                  cameraOrEditingNote: { type: Type.STRING },
                },
                required: ['timeRange', 'visual', 'onScreenText', 'voiceover'],
              },
              productionNotes: { type: Type.STRING },
              quickCaption: { type: Type.STRING },
              quickHashtags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'title',
              'durationSeconds',
              'language',
              'platform',
              'openingHook',
              'scenes',
              'endingCta',
              'productionNotes',
              'quickCaption',
              'quickHashtags',
            ],
          },
        },
      });

      const parsed = JSON.parse(stripJsonFence(response.text ?? '{}'));
      res.json({
        ...parsed,
        durationSeconds: validDuration,
        language,
        platform,
      });
    } catch (err) {
      const normalized = normalizeError(err);
      res.status(normalized.status).json({ error: normalized.message, code: normalized.code });
    }
  });

  // 2. First 3 Seconds Hook Generator (10 hooks across 5 categories)
  app.post('/api/generate/hooks', async (req: Request, res: Response) => {
    try {
      const {
        niche = 'General Creator',
        audience = 'Short-form video viewers',
        platform = 'Instagram Reels',
        topic,
        language = 'English',
      } = req.body ?? {};

      if (!topic || typeof topic !== 'string' || !topic.trim()) {
        res.status(400).json({ error: 'Please enter a topic to generate opening hooks.' });
        return;
      }

      const ai = getAiClient();
      const prompt = `Generate exactly 10 distinct first-3-seconds opening hooks for a ${platform} video:
- 2 Curiosity hooks
- 2 Question hooks
- 2 Story hooks
- 2 Educational hooks
- 2 Surprise hooks

Niche: ${niche}
Target Audience: ${audience}
Topic: ${topic.trim()}
Language: ${language}`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `${CORE_STRATEGIST_RULES}\n${languageInstruction(language)}\nEach hook must be speakable in under 3 seconds (max 14 words) and paired with crisp on-screen text and a visual pattern-interrupt.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              topic: { type: Type.STRING },
              language: { type: Type.STRING },
              hooks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    category: { type: Type.STRING },
                    hookLine: { type: Type.STRING },
                    onScreenText: { type: Type.STRING },
                    visualTrigger: { type: Type.STRING },
                    whyItWorks: { type: Type.STRING },
                  },
                  required: ['id', 'category', 'hookLine', 'onScreenText', 'visualTrigger', 'whyItWorks'],
                },
              },
            },
            required: ['topic', 'language', 'hooks'],
          },
        },
      });

      const parsed = JSON.parse(stripJsonFence(response.text ?? '{}'));
      res.json({
        ...parsed,
        language,
      });
    } catch (err) {
      const normalized = normalizeError(err);
      res.status(normalized.status).json({ error: normalized.message, code: normalized.code });
    }
  });

  // 3. Caption & Hashtag Generator
  app.post('/api/generate/captions-hashtags', async (req: Request, res: Response) => {
    try {
      const {
        niche = 'General Creator',
        audience = 'Short-form video viewers',
        platform = 'Instagram Reels',
        topic,
        language = 'English',
        ctaGoal = 'Save & Comment',
      } = req.body ?? {};

      if (!topic || typeof topic !== 'string' || !topic.trim()) {
        res.status(400).json({ error: 'Please enter a topic to generate captions and hashtags.' });
        return;
      }

      const ai = getAiClient();
      const prompt = `Generate social media captions (2 options per style) and relevant hashtags for:
Niche: ${niche}
Target Audience: ${audience}
Platform: ${platform}
Topic: ${topic.trim()}
CTA Focus: ${ctaGoal}
Language: ${language}

Caption styles required (2 each):
- short (punchy 1-liner)
- engaging (conversation starter)
- educational (value takeaway)
- funny (lighthearted/relatable)
- promotional (subtle business/offer tie-in)
- ctaLines (direct call-to-action lines)

Hashtags:
- 6 nicheSpecific hashtags (highly relevant, no spam)
- 5 broadDiscovery hashtags
- 4 communityLanguage hashtags (matching ${language} & audience)
- 1 brief practical usageTip on hashtag placement and avoiding irrelevant tags.`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `${CORE_STRATEGIST_RULES}\n${languageInstruction(language)}\nAvoid spammy, irrelevant, or misleading hashtags like #fyp #viral #explorepage overload unless genuinely relevant to the platform context.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              topic: { type: Type.STRING },
              language: { type: Type.STRING },
              platform: { type: Type.STRING },
              captions: {
                type: Type.OBJECT,
                properties: {
                  short: { type: Type.ARRAY, items: { type: Type.STRING } },
                  engaging: { type: Type.ARRAY, items: { type: Type.STRING } },
                  educational: { type: Type.ARRAY, items: { type: Type.STRING } },
                  funny: { type: Type.ARRAY, items: { type: Type.STRING } },
                  promotional: { type: Type.ARRAY, items: { type: Type.STRING } },
                  ctaLines: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['short', 'engaging', 'educational', 'funny', 'promotional', 'ctaLines'],
              },
              hashtags: {
                type: Type.OBJECT,
                properties: {
                  nicheSpecific: { type: Type.ARRAY, items: { type: Type.STRING } },
                  broadDiscovery: { type: Type.ARRAY, items: { type: Type.STRING } },
                  communityLanguage: { type: Type.ARRAY, items: { type: Type.STRING } },
                  usageTip: { type: Type.STRING },
                },
                required: ['nicheSpecific', 'broadDiscovery', 'communityLanguage', 'usageTip'],
              },
            },
            required: ['topic', 'language', 'platform', 'captions', 'hashtags'],
          },
        },
      });

      const parsed = JSON.parse(stripJsonFence(response.text ?? '{}'));
      res.json({
        ...parsed,
        language,
        platform,
      });
    } catch (err) {
      const normalized = normalizeError(err);
      res.status(normalized.status).json({ error: normalized.message, code: normalized.code });
    }
  });

  // 4. YouTube Shorts & Reels Content Ideas (10 original ideas)
  app.post('/api/generate/ideas', async (req: Request, res: Response) => {
    try {
      const {
        niche = 'General Creator',
        audience = 'Short-form video viewers',
        topic = '',
        language = 'English',
      } = req.body ?? {};

      if ((!topic || !topic.trim()) && (!niche || !niche.trim())) {
        res.status(400).json({ error: 'Please provide a niche or topic to generate ideas.' });
        return;
      }

      const ai = getAiClient();
      const prompt = `Generate 10 original YouTube Shorts / Reels content ideas.
Niche: ${niche}
Target Audience: ${audience}
Focus Topic / Angle: ${topic.trim() || 'Core niche growth topics'}
Language: ${language}

Each idea must include:
- id (1 to 10)
- videoTitle (searchable, clickable title without clickbait lies)
- topic (concise subtopic)
- hook (exact opening line for first 3 seconds)
- shortDescription (2 sentences explaining the payoff)
- suggestedFormat (e.g., Talking Head, Faceless B-Roll, Screen Demo, Myth vs Fact, POV Skit, Fast Listicle)
- estimatedDuration (15, 30, or 60)`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `${CORE_STRATEGIST_RULES}\n${languageInstruction(language)}\nEnsure all 10 ideas cover varied angles and formats—no repetitive templates.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              niche: { type: Type.STRING },
              language: { type: Type.STRING },
              ideas: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    videoTitle: { type: Type.STRING },
                    topic: { type: Type.STRING },
                    hook: { type: Type.STRING },
                    shortDescription: { type: Type.STRING },
                    suggestedFormat: { type: Type.STRING },
                    estimatedDuration: { type: Type.INTEGER },
                  },
                  required: [
                    'id',
                    'videoTitle',
                    'topic',
                    'hook',
                    'shortDescription',
                    'suggestedFormat',
                    'estimatedDuration',
                  ],
                },
              },
            },
            required: ['niche', 'language', 'ideas'],
          },
        },
      });

      const parsed = JSON.parse(stripJsonFence(response.text ?? '{}'));
      res.json({
        ...parsed,
        language,
      });
    } catch (err) {
      const normalized = normalizeError(err);
      res.status(normalized.status).json({ error: normalized.message, code: normalized.code });
    }
  });

  // 5. Trending Topic Research (Google Search Grounding)
  app.post('/api/generate/trends', async (req: Request, res: Response) => {
    try {
      const {
        niche = 'Content Creation',
        audience = 'Short-form video viewers',
        platform = 'Instagram Reels & YouTube Shorts',
        topic = '',
        language = 'English',
      } = req.body ?? {};

      const querySubject = topic.trim() || niche.trim();
      if (!querySubject) {
        res.status(400).json({ error: 'Please provide a niche or topic to research current trends.' });
        return;
      }

      const ai = getAiClient();
      const currentDate = new Date().toISOString().slice(0, 10);

      const prompt = `Today's date is ${currentDate}. Use Google Search to research current, recent topics, conversations, and trends relevant to:
Niche: ${niche}
Topic / Focus: ${querySubject}
Target Audience: ${audience}
Platform: ${platform}
Response Language: ${language}

Return ONLY valid JSON (no surrounding markdown prose) matching this exact structure:
{
  "verifiedTrends": [
    {
      "title": "Short trend headline",
      "summary": "What is actually happening right now based on search results",
      "dateContext": "Publication or timeframe seen in search results (e.g. Dec 2026 or recent week)",
      "relevanceToNiche": "Why ${audience} care about this",
      "contentAngle": "Specific Reel/Short angle to cover this trend"
    }
  ],
  "creativePredictions": [
    {
      "angleTitle": "Creative angle title",
      "concept": "Original content prediction or evergreen twist",
      "formatSuggestion": "Recommended format (e.g. 30s Reaction, Myth Bust, Breakdown)",
      "rationale": "Strategic reason this resonates without claiming guaranteed views"
    }
  ]
}

Critical truthfulness rules:
- Strictly separate "verifiedTrends" (ONLY events, news, product releases, or discussions confirmed in Google Search results) from "creativePredictions" (strategic creative angles you propose).
- Never invent dates, view counts, or fake trend percentages.
- Write all text fields in ${language}.`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          systemInstruction: `${CORE_STRATEGIST_RULES}\n${languageInstruction(language)}\nPrioritize recent, verified search results. Always separate verified trends from creative predictions.`,
        },
      });

      const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
      const rawChunks = groundingMetadata?.groundingChunks ?? [];
      const sources: Array<{ title: string; uri: string }> = [];
      const seenUris = new Set<string>();

      for (const chunk of rawChunks) {
        const uri = chunk.web?.uri;
        const title = chunk.web?.title;
        if (uri && !seenUris.has(uri)) {
          seenUris.add(uri);
          sources.push({
            title: title || uri,
            uri,
          });
        }
      }

      const searchQueries: string[] = groundingMetadata?.webSearchQueries ?? [];
      const rawText = response.text ?? '';

      let verifiedTrends = [];
      let creativePredictions = [];
      let rawSummary: string | undefined;

      try {
        const parsed = JSON.parse(stripJsonFence(rawText));
        verifiedTrends = Array.isArray(parsed.verifiedTrends) ? parsed.verifiedTrends : [];
        creativePredictions = Array.isArray(parsed.creativePredictions) ? parsed.creativePredictions : [];
      } catch {
        rawSummary = rawText;
      }

      res.json({
        topic: querySubject,
        language,
        researchedAt: new Date().toISOString(),
        browsingAvailable: sources.length > 0 || searchQueries.length > 0,
        verifiedTrends,
        creativePredictions,
        sources,
        searchQueries,
        rawSummary,
      });
    } catch (err) {
      const normalized = normalizeError(err);
      res.status(normalized.status).json({ error: normalized.message, code: normalized.code });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Viral Reels Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
