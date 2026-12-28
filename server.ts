import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Shared Gemini client for structured text extraction (API key stays strictly server-side)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

// Dedicated v1beta client for audio transcription via gemini-3.5-transcribe
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

const ALLOWED_ZONES = [
  'unit1',
  'saheed',
  'oldtown',
  'jaydev',
  'rasulgarh',
  'patia',
  'khandagiri',
  'balkati',
] as const;

const ALLOWED_AUDIO_MIMES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
  'audio/x-m4a',
]);

// In-memory store for synced synthetic prototype items
const syncedLog: Array<{ id: string; kind: string; syncedAt: string }> = [];

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '8mb' }));

function cleanString(val: unknown, maxLen: number): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

function cleanTime(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(val.trim());
  return match ? `${match[1]}:${match[2]}` : null;
}

function cleanPositiveNumber(val: unknown, max: number): number | null {
  if (typeof val !== 'number' || !Number.isFinite(val)) return null;
  if (val <= 0 || val > max) return null;
  return Math.round(val * 10) / 10;
}

function cleanGrade(val: unknown): 'A' | 'B' | 'C' | null {
  if (val === 'A' || val === 'B' || val === 'C') return val;
  return null;
}

function cleanZone(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  return (ALLOWED_ZONES as readonly string[]).includes(val) ? val : null;
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, hasGeminiKey: Boolean(process.env.GEMINI_API_KEY) });
});

app.post('/api/parse', async (req: Request, res: Response) => {
  const message = cleanString(req.body?.message, 1000);
  const role = req.body?.role === 'buyer' ? 'buyer' : 'farmer';
  const language =
    req.body?.language === 'hi' || req.body?.language === 'or' ? req.body.language : 'en';

  if (!message) {
    res.status(400).json({ error: 'Please enter or speak a message first.' });
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'AI message parsing is not configured right now. Please fill the form fields directly.',
    });
    return;
  }

  const systemInstruction = `You extract structured form fields from a short English, Hindi, or Odia message about selling or buying tomatoes in a local market.
STRICT RULES:
1. Extract ONLY values that are explicitly stated in the user message.
2. NEVER guess, assume, estimate, or invent any missing field. Return null for every field not clearly mentioned.
3. Convert 12-hour times explicitly mentioned into 24-hour "HH:MM" format (e.g. "8 AM" -> "08:00", "3 PM" -> "15:00", "11:30" -> "11:30"). If AM/PM is ambiguous and not clear, return null.
4. Map location ONLY if it clearly matches one of these zone IDs:
   - "unit1" (Unit 1 Mandi, यूनिट 1, ୟୁନିଟ୍ ୧)
   - "saheed" (Saheed Nagar, शहीद नगर, ସହିଦ ନଗର)
   - "oldtown" (Old Town, ओल्ड टाउन, ପୁରୁଣା ଭୁବନେଶ୍ୱର)
   - "jaydev" (Jaydev Vihar, जयदेव विहार, ଜୟଦେବ ବିହାର)
   - "rasulgarh" (Rasulgarh, रसूलगढ़, ରସୁଲଗଡ଼)
   - "patia" (Patia, पटिया, ପଟିଆ)
   - "khandagiri" (Khandagiri, खंडगिरी, ଖଣ୍ଡଗିରି)
   - "balkati" (Balianta Farm Belt, बलियंता, ବାଲିଅନ୍ତା)
   Otherwise return null.
5. Quality grade must be "A" (firm/ripe/table), "B" (standard/cooking), or "C" (soft/puree/urgent), or null if unmentioned.
6. Buyer type must be "kirana" (kirana/general/grocery store/किराना/କିରାନା) or "restaurant" (restaurant/hotel/dhaba/kitchen/tiffin/रेस्तरां/ढाबा/ରେଷ୍ଟୁରାଣ୍ଟ), or null if unmentioned.
7. Write followUpQuestion in language code "${language}" ("en"=English, "hi"=Hindi, "or"=Odia), politely asking only for the missing required fields in plain everyday words.
8. Return only valid JSON matching the schema.`;

  const requiredFieldsForRole =
    role === 'farmer'
      ? ['quantityKg', 'zoneId', 'pricePerKg', 'grade', 'availableFrom', 'availableUntil', 'sellBy']
      : ['quantityKg', 'zoneId', 'pricePerKg', 'grade', 'neededBy'];

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: `Role: ${role}\nUser UI language: ${language}\nMessage: """${message}"""`,
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            quantityKg: { type: ['number', 'null'] },
            zoneId: { type: ['string', 'null'] },
            pricePerKg: { type: ['number', 'null'] },
            grade: { type: ['string', 'null'] },
            availableFrom: { type: ['string', 'null'] },
            availableUntil: { type: ['string', 'null'] },
            sellBy: { type: ['string', 'null'] },
            neededBy: { type: ['string', 'null'] },
            name: { type: ['string', 'null'] },
            buyerType: { type: ['string', 'null'] },
            detectedLanguage: { type: 'string' },
            followUpQuestion: { type: 'string' },
          },
          required: [
            'quantityKg',
            'zoneId',
            'pricePerKg',
            'grade',
            'availableFrom',
            'availableUntil',
            'sellBy',
            'neededBy',
            'name',
            'buyerType',
            'detectedLanguage',
            'followUpQuestion',
          ],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'No structured output received. Please fill the form directly.' });
      return;
    }

    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    const sanitized = {
      role,
      quantityKg: cleanPositiveNumber(parsed.quantityKg, 50000),
      zoneId: cleanZone(parsed.zoneId),
      pricePerKg: cleanPositiveNumber(parsed.pricePerKg, 500),
      grade: cleanGrade(parsed.grade),
      availableFrom: role === 'farmer' ? cleanTime(parsed.availableFrom) : null,
      availableUntil: role === 'farmer' ? cleanTime(parsed.availableUntil) : null,
      sellBy: role === 'farmer' ? cleanTime(parsed.sellBy) : null,
      neededBy: role === 'buyer' ? cleanTime(parsed.neededBy) : null,
      name: cleanString(parsed.name, 80),
      buyerType:
        role === 'buyer' && (parsed.buyerType === 'kirana' || parsed.buyerType === 'restaurant')
          ? parsed.buyerType
          : null,
      detectedLanguage:
        parsed.detectedLanguage === 'hi' || parsed.detectedLanguage === 'or'
          ? parsed.detectedLanguage
          : 'en',
      missingFields: [] as string[],
      followUpQuestion: cleanString(parsed.followUpQuestion, 300) ?? '',
    };

    sanitized.missingFields = requiredFieldsForRole.filter(
      (field) => sanitized[field as keyof typeof sanitized] === null
    );

    res.json(sanitized);
  } catch (err) {
    console.error('[FreshMatch /api/parse] Error:', err instanceof Error ? err.message : 'Unknown error');
    res.status(502).json({
      error: 'Could not read that message right now. Please check your connection or fill the form directly.',
    });
  }
});

app.post('/api/transcribe', async (req: Request, res: Response) => {
  const audioBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64 : '';
  const rawMime = typeof req.body?.mimeType === 'string' ? req.body.mimeType.split(';')[0].trim().toLowerCase() : '';
  const language =
    req.body?.language === 'hi' ? 'Hindi' : req.body?.language === 'or' ? 'Odia' : 'English';

  if (!audioBase64 || audioBase64.length > 7_500_000) {
    res.status(400).json({ error: 'Invalid or overly large audio recording.' });
    return;
  }

  const mimeType = ALLOWED_AUDIO_MIMES.has(rawMime) ? rawMime : 'audio/webm';

  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'Voice transcription is unavailable right now. Please type your message or use the form.',
    });
    return;
  }

  try {
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        {
          type: 'audio',
          data: audioBase64,
          mime_type: mimeType,
        },
        {
          type: 'text',
          text: `Transcribe this short spoken tomato market message accurately in its spoken language (likely ${language}, Hindi, Odia, or English). Preserve numbers, kg, rupee prices, grades (A/B/C), and times faithfully. Output only the transcript text.`,
        },
      ],
      store: false,
    });

    const transcript = interaction.output_text?.trim() ?? '';
    if (!transcript) {
      res.status(422).json({ error: 'No speech detected in the recording. Please try again.' });
      return;
    }

    res.json({ transcript });
  } catch (err) {
    console.error(
      '[FreshMatch /api/transcribe] Error:',
      err instanceof Error ? err.message : 'Unknown error'
    );
    res.status(502).json({
      error: 'Voice transcription failed right now. Please type your message or use the form.',
    });
  }
});

app.post('/api/sync', (req: Request, res: Response) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  if (items.length > 100) {
    res.status(400).json({ error: 'Too many queued items in one sync batch.' });
    return;
  }

  const syncedAt = new Date().toISOString();
  const ackIds: string[] = [];

  for (const item of items) {
    if (item && typeof item === 'object' && typeof item.id === 'string' && typeof item.kind === 'string') {
      const safeId = item.id.slice(0, 80);
      ackIds.push(safeId);
      syncedLog.push({ id: safeId, kind: item.kind.slice(0, 32), syncedAt });
    }
  }

  if (syncedLog.length > 500) {
    syncedLog.splice(0, syncedLog.length - 500);
  }

  res.json({ ackIds, syncedAt, totalSynced: ackIds.length });
});

async function start() {
  if (!isProd) {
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
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FreshMatch server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start FreshMatch server:', err);
  process.exit(1);
});
