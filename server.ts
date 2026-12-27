import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

// Dedicated module-scope audioAi client using v1beta for Gemini 3.8 TTS
const audioAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// In-memory LRU-like cache for generated story narrations
const ttsCache = new Map<string, string>();
const MAX_CACHE_ITEMS = 40;

const ALLOWED_VOICES = new Set(['Charon', 'Zephyr', 'Kore', 'Puck', 'Fenrir']);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, ttsAvailable: Boolean(audioAi) });
  });

  // Calm AI Storytelling Arabic TTS endpoint (returns complete audio/wav base64)
  app.post('/api/tts', async (req, res) => {
    try {
      if (!audioAi) {
        res.status(503).json({
          error: 'خدمة الصوت الذكي غير متاحة حالياً، سيتم استخدام صوت الجهاز كبديل.',
        });
        return;
      }

      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const rawVoice = typeof req.body?.voice === 'string' ? req.body.voice : 'Charon';
      const voice = ALLOWED_VOICES.has(rawVoice) ? rawVoice : 'Charon';

      if (!rawText || rawText.length > 3000) {
        res.status(400).json({ error: 'النص المطلوب غير صالح أو طويل جداً.' });
        return;
      }

      const cacheKey = `${voice}::${rawText}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
        return;
      }

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: rawText,
            annotations: [
              {
                type: 'speech_metadata',
                style:
                  'Calm, warm, reverent, gentle classical Arabic storyteller narrating a peaceful spiritual story of the prophets with natural slow pauses and soothing tone.',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'ar-EG',
              voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: 'لم يتم توليد الصوت، يرجى المحاولة مرة أخرى.' });
        return;
      }

      if (ttsCache.size >= MAX_CACHE_ITEMS) {
        const firstKey = ttsCache.keys().next().value;
        if (firstKey) ttsCache.delete(firstKey);
      }
      ttsCache.set(cacheKey, audio.data);

      res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
        cached: false,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'TTS generation error';
      console.error('[/api/tts] error:', msg);
      res.status(500).json({
        error: 'تعذر توليد الصوت الهادئ حالياً — سيتم التبديل لصوت الجهاز التلقائي.',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Afaq Al-Seerah server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
