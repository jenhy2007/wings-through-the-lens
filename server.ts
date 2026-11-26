import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_CATEGORIES = [
  'Warblers & Songbirds',
  'Waterfowl, Herons & Shorebirds',
  'Birds of Prey & Owls',
  'Woodpeckers & Bark Foragers',
  'Backyard Finches, Cardinals & Sparrows',
  'Hummingbirds & Flycatchers',
] as const;

const BIRD_GUIDE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    commonName: {
      type: Type.STRING,
      description: 'Standard English common name of the bird species (e.g., Cedar Waxwing).',
    },
    scientificName: {
      type: Type.STRING,
      description: 'Scientific binomial name (e.g., Bombycilla cedrorum).',
    },
    category: {
      type: Type.STRING,
      description: `Must be strictly one of: ${VALID_CATEGORIES.join(' | ')}`,
    },
    sizeSilhouette: {
      type: Type.STRING,
      description:
        'Concise size comparison and silhouette summary (e.g., "Robin-sized (7 in) · Sleek crested songbird with silky plumage and black mask").',
    },
    plumageVariations: {
      type: Type.OBJECT,
      properties: {
        adultMale: {
          type: Type.STRING,
          description: 'Visual description of Adult Male plumage and key distinguishing features.',
        },
        adultFemale: {
          type: Type.STRING,
          description: 'Visual description of Adult Female plumage and how it differs from the male.',
        },
        immature: {
          type: Type.STRING,
          description: 'Visual description of 1st-Year / Immature plumage and juvenile markings.',
        },
        nonBreeding: {
          type: Type.STRING,
          description: 'Visual description of Non-Breeding / Fall plumage and seasonal molt changes.',
        },
      },
      required: ['adultMale', 'adultFemale', 'immature', 'nonBreeding'],
    },
    callsAndSongs: {
      type: Type.OBJECT,
      properties: {
        mnemonic: {
          type: Type.STRING,
          description: 'Memorable phonetic song mnemonic (e.g., "Sweet, sweet, sweet, I\'m so sweet!").',
        },
        earIdTips: {
          type: Type.STRING,
          description: 'Practical field ear-ID tips covering pitch, rhythm, call notes, and vocal habitat.',
        },
      },
      required: ['mnemonic', 'earIdTips'],
    },
    fieldMarks: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '4 to 5 concise, high-signal visual identification points.',
    },
    lookAlikes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          species: { type: Type.STRING, description: 'Common name of look-alike species.' },
          howToDistinguish: {
            type: Type.STRING,
            description: 'Clear 1-2 sentence tip explaining how to tell them apart in the field.',
          },
        },
        required: ['species', 'howToDistinguish'],
      },
      description: '2 to 3 closely resembling species for "Don\'t Confuse With".',
    },
    habitatAndFeeder: {
      type: Type.STRING,
      description: 'Typical habitat, foraging strata, and backyard feeder/plant preferences.',
    },
    funFacts: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2 to 3 vivid, ornithologically accurate fun facts about behavior, migration, or biology.',
    },
  },
  required: [
    'commonName',
    'scientificName',
    'category',
    'sizeSilhouette',
    'plumageVariations',
    'callsAndSongs',
    'fieldMarks',
    'lookAlikes',
    'habitatAndFeeder',
    'funFacts',
  ],
};

function normalizeCategory(raw: string): (typeof VALID_CATEGORIES)[number] {
  const exact = VALID_CATEGORIES.find((c) => c.toLowerCase() === raw.trim().toLowerCase());
  if (exact) return exact;
  const lower = raw.toLowerCase();
  if (lower.includes('heron') || lower.includes('duck') || lower.includes('water') || lower.includes('shore') || lower.includes('gull') || lower.includes('egret')) {
    return 'Waterfowl, Herons & Shorebirds';
  }
  if (lower.includes('hawk') || lower.includes('owl') || lower.includes('eagle') || lower.includes('falcon') || lower.includes('prey') || lower.includes('raptor')) {
    return 'Birds of Prey & Owls';
  }
  if (lower.includes('woodpecker') || lower.includes('nuthatch') || lower.includes('creeper') || lower.includes('bark') || lower.includes('sapsucker')) {
    return 'Woodpeckers & Bark Foragers';
  }
  if (lower.includes('finch') || lower.includes('cardinal') || lower.includes('sparrow') || lower.includes('junco') || lower.includes('grosbeak') || lower.includes('bunting')) {
    return 'Backyard Finches, Cardinals & Sparrows';
  }
  if (lower.includes('hummingbird') || lower.includes('flycatcher') || lower.includes('kingbird') || lower.includes('phoebe') || lower.includes('pewee')) {
    return 'Hummingbirds & Flycatchers';
  }
  return 'Warblers & Songbirds';
}

async function generateWithRetry(ai: GoogleGenAI, prompt: string) {
  const modelsToTry = ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'];
  let lastError: unknown;

  for (const model of modelsToTry) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction:
              'You are an expert ornithologist and field-guide author writing concise, vivid, field-tested bird identification guides for wildlife photographers and birders. Return accurate structured JSON matching the exact schema.',
            responseMimeType: 'application/json',
            responseSchema: BIRD_GUIDE_SCHEMA,
          },
        });
        return { text: response.text, modelUsed: model };
      } catch (err: unknown) {
        lastError = err;
        const status = (err as { status?: number })?.status;
        const msg = err instanceof Error ? err.message : String(err);

        // If 404 model not found, try next model immediately
        if (status === 404 || msg.includes('404') || msg.includes('NOT_FOUND')) {
          break;
        }
        // If 429 rate limited or 5xx transient, back off and retry
        if (status === 429 || (status && status >= 500)) {
          const waitMs = 1500 * Math.pow(2, attempt);
          await new Promise((resolve) => setTimeout(resolve, waitMs));
          continue;
        }
        throw err;
      }
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/generate-bird-guide', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(500).json({
          error: 'GEMINI_API_KEY is not configured on the server. Please add it in Settings > Secrets.',
        });
        return;
      }

      const rawName = typeof req.body?.commonName === 'string' ? req.body.commonName.trim() : '';
      if (!rawName || rawName.length > 120) {
        res.status(400).json({ error: 'Please provide a valid bird species name.' });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const prompt = `Create a comprehensive, concise field-guide entry for the bird species named "${rawName}".
Assign the species to the single best matching category from this exact list:
- Warblers & Songbirds
- Waterfowl, Herons & Shorebirds
- Birds of Prey & Owls
- Woodpeckers & Bark Foragers
- Backyard Finches, Cardinals & Sparrows
- Hummingbirds & Flycatchers

Provide accurate North American/worldwide ornithological details for plumage variations (Adult Male, Adult Female, 1st-Year / Immature, Non-Breeding / Fall), phonetic song mnemonic and ear-ID tips, 4-5 key field marks, 2-3 look-alikes with clear distinguishing tips, habitat & feeder preferences, and 2-3 memorable fun facts.`;

      const { text, modelUsed } = await generateWithRetry(ai, prompt);
      if (!text) {
        res.status(502).json({ error: 'Gemini returned an empty response.' });
        return;
      }

      const parsed = JSON.parse(text.trim());
      parsed.category = normalizeCategory(String(parsed.category || ''));

      res.json({ guide: parsed, modelUsed });
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      const message = err instanceof Error ? err.message : 'Failed to generate bird field guide.';
      console.error('Error generating bird guide:', err);

      if (status === 429) {
        res.status(429).json({
          error: 'Gemini API rate limit reached. Please wait a moment and try again.',
        });
        return;
      }
      if (status === 403 || status === 400) {
        res.status(status).json({
          error: 'Gemini API key error. Please check your API key in Settings > Secrets.',
        });
        return;
      }
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Wings Through the Lens server running on http://localhost:${port}`);
  });
}

startServer();
