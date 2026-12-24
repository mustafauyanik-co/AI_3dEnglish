import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execFile, spawn } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const MEDIA_DIR = '/tmp/abarti_media';
fs.mkdirSync(MEDIA_DIR, { recursive: true });

// Shared server-side Gemini SDK clients
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const mediaBetaAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    timeout: 300_000,
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    timeout: 120_000,
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

function sanitizeErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const statusMatch = raw.match(/\b(400|401|403|404|429|500|503)\b/);
  const status = statusMatch ? Number(statusMatch[1]) : 500;

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      message:
        'API anahtarı bulunamadı. Lütfen Settings > Secrets panelinden geçerli bir anahtar ekleyin.',
    };
  }
  if (raw.includes('PERMISSION_DENIED') || status === 403 || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message:
        'API anahtarı yetkilendirilemedi. Lütfen Settings > Secrets panelinden faturalandırmaya açık anahtarınızı kontrol edin.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || status === 429) {
    return {
      status: 429,
      message:
        'Kota sınırına ulaşıldı veya bu model ücretli anahtar gerektiriyor. Settings > Secrets panelinden faturalandırmaya açık bir anahtar seçebilirsiniz.',
    };
  }
  if (status === 404 || raw.includes('NOT_FOUND')) {
    return {
      status: 404,
      message: 'Seçilen medya modeli şu anda bulunamadı. Lütfen birkaç saniye sonra tekrar deneyin.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: raw.slice(0, 320) || 'İstek sırasında beklenmeyen bir hata oluştu.',
  };
}

function getCharacterRefBase64(expression?: string): { data: string; mimeType: string } {
  const candidates = [
    path.resolve(__dirname, 'public/assets/character/hero_8yo.png'),
    path.resolve(
      __dirname,
      'public/assets/aistudio/_ocukluktan_Gen_li_e_Karakter_Geli_imi_6126c7a3.png'
    ),
  ];

  // If requesting an exaggerated reaction close-up with a valid expression tile, keep hero full body as primary
  if (expression) {
    const allowedExpr = ['mutlu', 'saskin', 'uzgun', 'kizgin', 'neseli', 'dusunen'];
    if (allowedExpr.includes(expression)) {
      // Primary ref remains full 8yo body so outfit & proportions stay consistent
      candidates.unshift(path.resolve(__dirname, 'public/assets/character/hero_8yo.png'));
    }
  }

  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      const buf = fs.readFileSync(filePath);
      return { data: buf.toString('base64'), mimeType: 'image/png' };
    }
  }
  throw new Error('Karakter referans görseli sunucuda bulunamadı.');
}

function safeId(prefix: string): string {
  const rand = crypto.randomBytes(6).toString('hex');
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'clip';
  return `${cleanPrefix}_${Date.now()}_${rand}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // Serve public assets cleanly
  const publicDir = path.resolve(__dirname, 'public');
  if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir));
  }

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      hasKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // Stream generated MP4 / WAV with Range support for video seeking
  app.get('/api/media/:filename', (req: Request, res: Response) => {
    const filename = String(req.params.filename || '');
    if (!/^[a-zA-Z0-9_-]+\.(mp4|wav|mp3|png|cpp)$/.test(filename)) {
      res.status(400).json({ error: 'Geçersiz dosya adı.' });
      return;
    }
    const filePath = path.join(MEDIA_DIR, filename);
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Dosya bulunamadı.' });
      return;
    }

    const stat = fs.statSync(filePath);
    const total = stat.size;
    const ext = path.extname(filename).toLowerCase();
    const contentType =
      ext === '.mp4'
        ? 'video/mp4'
        : ext === '.wav'
        ? 'audio/wav'
        : ext === '.mp3'
        ? 'audio/mpeg'
        : ext === '.cpp'
        ? 'text/plain; charset=utf-8'
        : 'image/png';

    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : total - 1;
      if (isNaN(start) || start >= total || end >= total || start > end) {
        res.status(416).set('Content-Range', `bytes */${total}`).end();
        return;
      }
      const chunkSize = end - start + 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': contentType,
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': total,
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes',
      });
      fs.createReadStream(filePath).pipe(res);
    }
  });

  // Generate real 2.5D animated clip via gemini-omni-1.2-flash
  app.post('/api/generate-scene-video', async (req: Request, res: Response) => {
    try {
      const {
        sceneId = 'sahne',
        mode = 'abarti',
        prompt,
        durationSeconds = 10,
        aspectRatio = '16:9',
        resolution = '720p',
        expression = 'mutlu',
      } = req.body ?? {};

      if (!prompt || typeof prompt !== 'string' || prompt.trim().length < 8) {
        res.status(400).json({ error: 'Geçerli bir sahne açıklaması gereklidir.' });
        return;
      }

      const clampedDuration = Math.min(15, Math.max(4, Math.round(Number(durationSeconds) || 10)));
      const validAspect = aspectRatio === '9:16' ? '9:16' : '16:9';
      const validRes = ['360p', '720p', '1080p'].includes(resolution) ? resolution : '720p';
      const ref = getCharacterRefBase64(typeof expression === 'string' ? expression : undefined);

      const styleEnvelope =
        mode === 'abarti'
          ? 'Editorial documentary video-essay format: the animated 8-year-old host stands calmly on the LEFT side of the frame speaking warmly directly to the camera with expressive hand gestures, NO running or fighting, while the RIGHT two-thirds behind him features a vivid golden-graded realistic DSLR photograph with gentle Ken Burns motion matching the story.'
          : 'Clean modern educational YouTube storytelling format: the animated 8-year-old host sits or stands calmly on the LEFT side speaking clearly to the viewer with warm natural gestures, NO running or fighting, while the background displays a crisp realistic photograph smoothly panning to illustrate what he describes.';

      const characterLock =
        'Match the EXACT 8-year-old boy from the reference image in realistic stylized 3D CGI: fluffy wavy chestnut-brown hair, large warm expressive brown eyes, rosy cheeks with subtle freckles, open slate-blue zip-up hoodie over a white t-shirt, rolled-up blue denim shorts. Always positioned calmly on the LEFT side as the narrator host; never wearing helmets, swords, or fighting. No text, no watermarks, no subtitles.';

      const fullPrompt = `${characterLock} ${styleEnvelope} Scene action: ${prompt.trim()}`;

      const interaction = await mediaBetaAi.interactions.create(
        {
          model: 'gemini-omni-1.2-flash',
          input: [
            {
              type: 'image',
              mime_type: ref.mimeType,
              data: ref.data,
            },
            {
              type: 'text',
              text: fullPrompt,
            },
          ],
          background: false,
          store: false,
          stream: false,
          response_format: {
            type: 'video',
            aspect_ratio: validAspect,
            duration: `${clampedDuration}s` as '10s',
            resolution: validRes as '720p',
          },
        },
        { timeout: 300_000 }
      );

      const videoPart = interaction.output_video;
      let videoBuffer: Buffer;
      if (videoPart?.data) {
        videoBuffer = Buffer.from(videoPart.data, 'base64');
      } else if (videoPart?.uri) {
        const parsedUri = new URL(videoPart.uri);
        if (
          parsedUri.protocol !== 'https:' ||
          parsedUri.hostname !== 'generativelanguage.googleapis.com'
        ) {
          throw new Error(`Beklenmeyen video kaynağı: ${parsedUri.origin}`);
        }
        const upstream = await fetch(parsedUri, {
          headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY ?? '' },
        });
        if (!upstream.ok) {
          throw new Error(`Video indirme başarısız: HTTP ${upstream.status}`);
        }
        videoBuffer = Buffer.from(await upstream.arrayBuffer());
      } else {
        throw new Error(
          `Video çıktısı alınamadı (durum: ${interaction.status ?? 'bilinmiyor'}).`
        );
      }

      const filename = `${safeId(`${sceneId}_${mode}`)}.mp4`;
      const outPath = path.join(MEDIA_DIR, filename);
      fs.writeFileSync(outPath, videoBuffer);

      res.json({
        url: `/api/media/${filename}`,
        filename,
        sizeBytes: videoBuffer.length,
        durationSeconds: clampedDuration,
        mode,
      });
    } catch (err) {
      const info = sanitizeErrorMessage(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  // Generate English voiceover (en-US default) via gemini-3.8-flash-lite-tts
  app.post('/api/generate-voiceover', async (req: Request, res: Response) => {
    try {
      const {
        sceneId = 'sahne',
        mode = 'abarti',
        text,
        voice = 'Puck',
        language = 'en-US',
        style,
      } = req.body ?? {};

      if (!text || typeof text !== 'string' || text.trim().length < 2) {
        res.status(400).json({ error: 'Seslendirilecek metin boş olamaz.' });
        return;
      }

      const validVoice = ['Puck', 'Kore', 'Zephyr', 'Charon', 'Fenrir'].includes(voice)
        ? voice
        : 'Puck';
      const validLang = language === 'tr-TR' ? 'tr-TR' : 'en-US';

      const defaultStyle =
        mode === 'abarti'
          ? 'Clear, friendly, energetic English narrator speaking as a cheerful 8-year-old storyteller teaching A2-B1 English through a hilarious exaggerated everyday story. Crisp pronunciation, lively expressive pacing, zero awkward long silence.'
          : 'Warm, clear, articulate English narrator telling the funny real-life version of a daily moment for A2-B1 English learners. Friendly natural cadence, crisp pronunciation, zero dead air.';

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: text.trim().slice(0, 3200),
            annotations: [
              {
                type: 'speech_metadata',
                style: typeof style === 'string' && style.trim() ? style.trim() : defaultStyle,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: validLang,
              voice: validVoice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        throw new Error(`Ses çıktısı alınamadı (durum: ${interaction.status ?? 'bilinmiyor'}).`);
      }

      const wavBuffer = Buffer.from(audio.data, 'base64');
      const filename = `${safeId(`tts_${sceneId}_${mode}`)}.wav`;
      fs.writeFileSync(path.join(MEDIA_DIR, filename), wavBuffer);

      res.json({
        url: `/api/media/${filename}`,
        filename,
        sizeBytes: wavBuffer.length,
        mode,
      });
    } catch (err) {
      const info = sanitizeErrorMessage(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  // Concatenate rendered MP4 clips into a single downloadable short film via ffmpeg
  app.post('/api/merge-videos', async (req: Request, res: Response) => {
    try {
      const { filenames } = req.body ?? {};
      if (!Array.isArray(filenames) || filenames.length < 2) {
        res.status(400).json({ error: 'Birleştirmek için en az 2 video klip gereklidir.' });
        return;
      }

      const verifiedPaths: string[] = [];
      for (const name of filenames.slice(0, 20)) {
        if (typeof name !== 'string' || !/^[a-zA-Z0-9_-]+\.mp4$/.test(name)) {
          res.status(400).json({ error: 'Geçersiz klip dosya adı.' });
          return;
        }
        const full = path.join(MEDIA_DIR, name);
        if (!fs.existsSync(full)) {
          res.status(404).json({ error: `Klip bulunamadı: ${name}` });
          return;
        }
        verifiedPaths.push(full);
      }

      const listFile = path.join(MEDIA_DIR, `${safeId('list')}.txt`);
      const listContent = verifiedPaths.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join('\n');
      fs.writeFileSync(listFile, listContent, 'utf-8');

      const outFilename = `${safeId('abarti_film')}.mp4`;
      const outPath = path.join(MEDIA_DIR, outFilename);

      try {
        await execFileAsync('ffmpeg', [
          '-y',
          '-f',
          'concat',
          '-safe',
          '0',
          '-i',
          listFile,
          '-c',
          'copy',
          '-movflags',
          '+faststart',
          outPath,
        ]);
      } catch {
        // Fallback re-encode if clips differ in codec/framerate
        await execFileAsync('ffmpeg', [
          '-y',
          '-f',
          'concat',
          '-safe',
          '0',
          '-i',
          listFile,
          '-c:v',
          'libx264',
          '-preset',
          'veryfast',
          '-pix_fmt',
          'yuv420p',
          '-c:a',
          'aac',
          '-b:a',
          '128k',
          '-movflags',
          '+faststart',
          outPath,
        ]);
      } finally {
        if (fs.existsSync(listFile)) fs.unlinkSync(listFile);
      }

      const stat = fs.statSync(outPath);
      res.json({
        url: `/api/media/${outFilename}`,
        filename: outFilename,
        sizeBytes: stat.size,
        clipCount: verifiedPaths.length,
      });
    } catch (err) {
      const info = sanitizeErrorMessage(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  // Compile and render a real procedural 3D C++17 MP4 clip matching petergpt/cpp-3d-styles recipes
  app.post('/api/render-cpp-style', async (req: Request, res: Response) => {
    const parseHexRgb = (hex: unknown, fallback: [number, number, number]): [number, number, number] => {
      if (typeof hex !== 'string') return fallback;
      const m = hex.trim().match(/^#([0-9a-fA-F]{6})$/);
      if (!m) return fallback;
      const v = parseInt(m[1], 16);
      return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
    };

    const {
      sceneId = 'scene',
      title = 'Ege 3D Backdrop',
      styleId = 'cpp-503',
      palette,
      wetRoad = false,
      fogDensity = 0.12,
      cameraOrbit = 0.2,
      durationSeconds = 4,
    } = req.body ?? {};

    const cleanScene = String(sceneId).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'scene';
    const cleanStyle = String(styleId).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'natural';
    const cleanTitle = String(title).replace(/[^\x20-\x7E]/g, '').replace(/[/*\\"]/g, ' ').slice(0, 60) || 'Ege Scene';
    const dur = Math.min(6, Math.max(3, Math.round(Number(durationSeconds) || 4)));
    const fps = 24;
    const totalFrames = dur * fps;
    const fog = Math.min(0.35, Math.max(0.02, Number(fogDensity) || 0.12));
    const orbit = Math.min(0.45, Math.max(0.04, Number(cameraOrbit) || 0.2));
    const isWet = Boolean(wetRoad);

    const defaults: [number, number, number][] = [
      [0.12, 0.14, 0.15],
      [0.18, 0.33, 0.36],
      [0.33, 0.23, 0.19],
      [0.48, 0.43, 0.35],
      [0.76, 0.69, 0.53],
    ];
    const palArr = Array.isArray(palette) ? palette : [];
    const c0 = parseHexRgb(palArr[0], defaults[0]);
    const c1 = parseHexRgb(palArr[1], defaults[1]);
    const c2 = parseHexRgb(palArr[2], defaults[2]);
    const c3 = parseHexRgb(palArr[3], defaults[3]);
    const c4 = parseHexRgb(palArr[4], defaults[4]);

    const fmt = (c: [number, number, number]) =>
      `{${c[0].toFixed(4)}f, ${c[1].toFixed(4)}f, ${c[2].toFixed(4)}f}`;

    const cppSource = `// Generated for Abarti Defteri using petergpt/cpp-3d-styles cinematography principles
// Scene: ${cleanTitle} | Style: ${cleanStyle} | WetRoad: ${isWet ? 'true' : 'false'}
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <vector>

struct Vec3 {
  float x, y, z;
  Vec3 operator+(const Vec3& o) const { return {x + o.x, y + o.y, z + o.z}; }
  Vec3 operator-(const Vec3& o) const { return {x - o.x, y - o.y, z - o.z}; }
  Vec3 operator*(float s) const { return {x * s, y * s, z * s}; }
  Vec3 operator*(const Vec3& o) const { return {x * o.x, y * o.y, z * o.z}; }
};

static inline float dot(const Vec3& a, const Vec3& b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline Vec3 norm(const Vec3& a) {
  float len = std::sqrt(dot(a, a));
  return len > 1e-6f ? a * (1.0f / len) : Vec3{0.0f, 1.0f, 0.0f};
}
static inline float clampf(float v, float lo, float hi) { return std::max(lo, std::min(hi, v)); }
static inline Vec3 lerp3(const Vec3& a, const Vec3& b, float t) { return a * (1.0f - t) + b * t; }

// ACES Filmic tone mapping
static inline Vec3 aces(const Vec3& x) {
  const float a = 2.51f, b = 0.03f, c = 2.43f, d = 0.59f, e = 0.14f;
  return {
    clampf((x.x * (a * x.x + b)) / (x.x * (c * x.x + d) + e), 0.0f, 1.0f),
    clampf((x.y * (a * x.y + b)) / (x.y * (c * x.y + d) + e), 0.0f, 1.0f),
    clampf((x.z * (a * x.z + b)) / (x.z * (c * x.z + d) + e), 0.0f, 1.0f),
  };
}

static inline float hash21(float x, float y) {
  float n = std::sin(x * 127.1f + y * 311.7f) * 43758.5453f;
  return n - std::floor(n);
}

static inline Vec3 skyShade(const Vec3& rd, const Vec3& sunDir, const Vec3& c0, const Vec3& c1, const Vec3& c3, const Vec3& c4) {
  float h = clampf(rd.y * 0.5f + 0.5f, 0.0f, 1.0f);
  Vec3 zenith = lerp3(c0, c1, 0.45f);
  Vec3 horizon = lerp3(c3, c4, 0.55f);
  Vec3 col = lerp3(horizon, zenith, std::pow(clampf(rd.y * 1.15f, 0.0f, 1.0f), 0.58f));
  float bands = 0.04f * std::sin(rd.x * 5.0f + rd.y * 11.0f) * (1.0f - clampf(rd.y, 0.0f, 1.0f));
  col = col + c4 * bands;
  float sd = clampf(dot(rd, sunDir), 0.0f, 1.0f);
  col = col + c4 * (std::pow(sd, 12.0f) * 0.55f + std::pow(sd, 140.0f) * 1.85f);
  if (h < 0.0f) col = c0;
  return col;
}

static inline float hitBox(const Vec3& ro, const Vec3& rd, const Vec3& bmin, const Vec3& bmax, Vec3& nOut) {
  float tmin = -1e9f, tmax = 1e9f;
  int hitAxis = 0;
  float hitSign = 1.0f;
  const float roA[3] = {ro.x, ro.y, ro.z};
  const float rdA[3] = {rd.x, rd.y, rd.z};
  const float mnA[3] = {bmin.x, bmin.y, bmin.z};
  const float mxA[3] = {bmax.x, bmax.y, bmax.z};
  for (int i = 0; i < 3; ++i) {
    if (std::fabs(rdA[i]) < 1e-6f) {
      if (roA[i] < mnA[i] || roA[i] > mxA[i]) return -1.0f;
      continue;
    }
    float inv = 1.0f / rdA[i];
    float t1 = (mnA[i] - roA[i]) * inv;
    float t2 = (mxA[i] - roA[i]) * inv;
    float s = -1.0f;
    if (t1 > t2) { std::swap(t1, t2); s = 1.0f; }
    if (t1 > tmin) { tmin = t1; hitAxis = i; hitSign = s; }
    tmax = std::min(tmax, t2);
    if (tmin > tmax) return -1.0f;
  }
  if (tmin < 0.02f) return -1.0f;
  nOut = {0.0f, 0.0f, 0.0f};
  if (hitAxis == 0) nOut.x = hitSign;
  else if (hitAxis == 1) nOut.y = hitSign;
  else nOut.z = hitSign;
  return tmin;
}

int main() {
  const int W = 960;
  const int H = 540;
  const int FRAMES = ${totalFrames};
  const float FOG_DENSITY = ${fog.toFixed(4)}f;
  const float ORBIT = ${orbit.toFixed(4)}f;
  const bool WET_ROAD = ${isWet ? 'true' : 'false'};

    const Vec3 c0 = ${fmt(c0)};
  const Vec3 c1 = ${fmt(c1)};
  const Vec3 c2 = ${fmt(c2)};
  const Vec3 c3 = ${fmt(c3)};
  const Vec3 c4 = ${fmt(c4)};
  const Vec3 fogCol = lerp3(c1, c3, 0.55f);
  const float invW = 1.0f / W;
  const float invH = 1.0f / H;
  const float aspect = static_cast<float>(W) / H;

  std::vector<uint8_t> frame(static_cast<size_t>(W) * H * 3);

  for (int f = 0; f < FRAMES; ++f) {
    float t = static_cast<float>(f) / static_cast<float>(FRAMES);
    float angle = std::sin(t * 6.2831853f) * ORBIT;
    float forward = t * 4.5f;

    Vec3 ro = {std::sin(angle) * 2.1f, 1.55f + 0.08f * std::sin(t * 6.2831853f), -4.5f + forward};
    Vec3 target = {0.65f * std::sin(t * 3.14159f), 1.45f, 14.0f + forward};
    Vec3 fwd = norm(target - ro);
    Vec3 right = norm({fwd.z, 0.0f, -fwd.x});
    Vec3 up = {
      right.y * fwd.z - right.z * fwd.y,
      right.z * fwd.x - right.x * fwd.z,
      right.x * fwd.y - right.y * fwd.x
    };
    Vec3 sunDir = norm({0.28f + 0.14f * std::cos(t * 6.2831853f), 0.24f, 0.92f});
    float baseZ0 = std::floor((ro.z + 2.0f) / 5.5f) * 5.5f;
    float rainSlice = std::floor(t * 24.0f);

    for (int y = 0; y < H; ++y) {
      float ny = (1.0f - 2.0f * (y + 0.5f) * invH);
      Vec3 fwdUp = fwd * 1.48f + up * ny;
      for (int x = 0; x < W; ++x) {
        float nx = (2.0f * (x + 0.5f) * invW - 1.0f) * aspect;
        Vec3 rd = norm(fwdUp + right * nx);

        Vec3 sky = skyShade(rd, sunDir, c0, c1, c3, c4);
        Vec3 col = sky;
        float bestT = 1e9f;

        // Ground plane (y = 0) with reflective wet street mode
        if (rd.y < -0.001f) {
          float tg = -ro.y / rd.y;
          if (tg > 0.02f && tg < bestT) {
            bestT = tg;
            Vec3 p = ro + rd * tg;
            float stripe = std::fmod(std::fabs(p.z * 0.45f), 1.0f);
            float lane = std::exp(-p.x * p.x * 0.35f) * (stripe < 0.42f ? 0.16f : 0.0f);
            Vec3 gBase = lerp3(c0 * 0.55f, c2 * 0.72f, clampf(std::fabs(p.x) / 6.0f, 0.0f, 1.0f)) + c3 * lane;

            float ripple = WET_ROAD
              ? (0.016f * std::sin(p.x * 9.0f + p.z * 6.0f + t * 12.56f) + 0.011f * std::cos(p.z * 11.0f - t * 6.28f))
              : 0.0f;
            Vec3 gn = norm({ripple, 1.0f, ripple * 0.7f});
            float ndotv = clampf(dot(gn, rd * -1.0f), 0.0f, 1.0f);
            float om = 1.0f - ndotv;
            float fres = om * om * om;
            Vec3 reflDir = rd - gn * (2.0f * dot(rd, gn));
            Vec3 reflSky = skyShade(norm(reflDir), sunDir, c0, c1, c3, c4);
            float reflAmt = WET_ROAD ? (0.32f + 0.62f * fres) : (0.06f + 0.18f * fres);
            col = lerp3(gBase, reflSky, clampf(reflAmt, 0.0f, 0.92f));
          }
        }

        // Architectural colonnade pillars along both sides of the stage
        if (std::fabs(rd.x) > 0.03f) {
          for (int i = 0; i < 5; ++i) {
            float zBase = baseZ0 + i * 5.5f;
            int side = rd.x > 0.0f ? 1 : -1;
            float px = side * 4.4f;
            Vec3 bn;
            float tb = hitBox(ro, rd, {px - 0.36f, 0.0f, zBase - 0.36f}, {px + 0.36f, 4.9f, zBase + 0.36f}, bn);
            if (tb > 0.0f && tb < bestT) {
              bestT = tb;
              float diff = clampf(dot(bn, sunDir), 0.0f, 1.0f);
              float om = 1.0f - clampf(dot(bn, rd * -1.0f), 0.0f, 1.0f);
              float rim = om * om;
              Vec3 base = (i & 1) == 0 ? lerp3(c0, c1, 0.55f) : lerp3(c0, c2, 0.55f);
              col = base * (0.28f + 0.72f * diff) + c4 * (rim * 0.42f + (side < 0 ? 0.08f : 0.04f));
            }
            Vec3 ln;
            float tl = hitBox(ro, rd, {px - side * 0.38f - 0.12f, 2.55f, zBase - 0.14f}, {px - side * 0.38f + 0.12f, 2.95f, zBase + 0.14f}, ln);
            if (tl > 0.0f && tl < bestT) {
              bestT = tl;
              col = c4 * 1.9f + c3 * 0.4f;
            }
          }
        }

        // Exponential atmospheric distance fog matching cpp-3d-styles recipes
        if (bestT < 1e8f) {
          float fogAmt = 1.0f - std::exp(-std::min(bestT, 80.0f) * FOG_DENSITY * 0.38f);
          col = lerp3(col, fogCol, clampf(fogAmt, 0.0f, 0.94f));
        }

        // Subtle drifting rain streaks in wet street mode
        if (WET_ROAD) {
          float cell = hash21(std::floor((x + y * 0.18f) * 0.25f), rainSlice);
          if (cell > 0.988f && ((y + f * 37) % 140) < 42) {
            col = col + c4 * 0.28f;
          }
        }

        // Vignette + subtle film grain + ACES filmic tone mapping
        float vig = 1.0f - 0.32f * (nx * nx * 0.32f + ny * ny * 0.48f);
        col = aces(col * (1.15f * clampf(vig, 0.55f, 1.0f)));
        float grain = ((((x * 374761393u + y * 668265263u + f * 2246822519u) >> 24) & 255) / 255.0f - 0.5f) * 0.016f;

        size_t idx = (static_cast<size_t>(y) * W + x) * 3;
        frame[idx + 0] = static_cast<uint8_t>(clampf(std::sqrt(col.x) + grain, 0.0f, 1.0f) * 255.0f);
        frame[idx + 1] = static_cast<uint8_t>(clampf(std::sqrt(col.y) + grain, 0.0f, 1.0f) * 255.0f);
        frame[idx + 2] = static_cast<uint8_t>(clampf(std::sqrt(col.z) + grain, 0.0f, 1.0f) * 255.0f);
      }
    }
    std::fwrite(frame.data(), 1, frame.size(), stdout);
  }
  return 0;
}
`;

    const baseId = safeId(`cpp_${cleanScene}_${cleanStyle}`);
    const cppFilename = `${baseId}.cpp`;
    const mp4Filename = `${baseId}.mp4`;
    const cppPath = path.join(MEDIA_DIR, cppFilename);
    const binPath = path.join(MEDIA_DIR, `${baseId}.bin`);
    const mp4Path = path.join(MEDIA_DIR, mp4Filename);

    try {
      fs.writeFileSync(cppPath, cppSource, 'utf-8');

      // 1. Compile C++17 source with -O3
      await execFileAsync('g++', ['-O3', '-std=c++17', cppPath, '-o', binPath, '-lm'], {
        timeout: 30_000,
      });

      // 2. Pipe raw RGB24 frames from compiled C++ binary directly into ffmpeg H.264 encoder
      await new Promise<void>((resolve, reject) => {
        const cppProc = spawn(binPath, [], { stdio: ['ignore', 'pipe', 'pipe'] });
        const ffProc = spawn(
          'ffmpeg',
          [
            '-y',
            '-f', 'rawvideo',
            '-pix_fmt', 'rgb24',
            '-s', '960x540',
            '-r', String(fps),
            '-i', '-',
            '-vf', 'scale=1280:720:flags=lanczos',
            '-c:v', 'libx264',
            '-preset', 'veryfast',
            '-crf', '21',
            '-pix_fmt', 'yuv420p',
            '-movflags', '+faststart',
            mp4Path,
          ],
          { stdio: ['pipe', 'ignore', 'pipe'] }
        );

        let stderrBuf = '';
        let settled = false;
        let cppCode: number | null = null;
        let ffCode: number | null = null;

        const timer = setTimeout(() => {
          if (settled) return;
          settled = true;
          cppProc.kill('SIGKILL');
          ffProc.kill('SIGKILL');
          reject(new Error('C++ video render zaman aşımına uğradı.'));
        }, 60_000);

        const maybeFinish = () => {
          if (settled || cppCode === null || ffCode === null) return;
          clearTimeout(timer);
          settled = true;
          if (cppCode === 0 && ffCode === 0) resolve();
          else reject(new Error(`C++ render hatası (g++:${cppCode}, ffmpeg:${ffCode}): ${stderrBuf.slice(-240)}`));
        };

        cppProc.stderr.on('data', (d) => { stderrBuf += String(d); });
        ffProc.stderr.on('data', (d) => { stderrBuf += String(d); });

        ffProc.stdin.on('error', () => {});
        cppProc.stdout.pipe(ffProc.stdin);

        cppProc.on('error', (err) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          ffProc.kill('SIGKILL');
          reject(err);
        });
        ffProc.on('error', (err) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          cppProc.kill('SIGKILL');
          reject(err);
        });

        cppProc.on('close', (code) => { cppCode = code ?? 1; maybeFinish(); });
        ffProc.on('close', (code) => { ffCode = code ?? 1; maybeFinish(); });
      });

      const stat = fs.statSync(mp4Path);
      res.json({
        videoUrl: `/api/media/${mp4Filename}`,
        videoFilename: mp4Filename,
        sourceUrl: `/api/media/${cppFilename}`,
        sourceFilename: cppFilename,
        sizeBytes: stat.size,
        durationSeconds: dur,
        styleId: cleanStyle,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      res.status(500).json({ error: msg.slice(0, 320) || 'C++ 3D video üretilemedi.' });
    } finally {
      if (fs.existsSync(binPath)) {
        try { fs.unlinkSync(binPath); } catch { /* ignore */ }
      }
    }
  });

  // Generate a complete 5-7 minute gap-free 100% English A2-B1 learning episode via gemini-helium
  app.post('/api/generate-episode', async (req: Request, res: Response) => {
    try {
      const {
        idea,
        cefrLevel = 'A2–B1',
        topic = 'Daily Storytelling & Reactions',
        durationMinutes = 6,
      } = req.body ?? {};

      if (!idea || typeof idea !== 'string' || idea.trim().length < 4) {
        res.status(400).json({ error: 'Lütfen Ege’nin gününden kısa bir an yazın.' });
        return;
      }

      const clampedMin = Math.min(7, Math.max(5, Math.round(Number(durationMinutes) || 6)));
      const targetSeconds = clampedMin * 60;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'You are an award-winning ESL curriculum designer creating a 100% ENGLISH YouTube-style English learning channel for A2–B1 learners (Speaking & Listening focus). The host and narrator is Ege, a friendly 8-year-old boy positioned calmly on the LEFT side of the video frame speaking directly to the viewer — he NEVER runs, fights, or wears costumes! Behind him, realistic photographs bring each moment of his day to life. EVERY episode grows organically from a fresh, ordinary daily moment (avoid dragons, monsters, kitchen swords, or bathrooms!). CRITICAL RULES: (1) ALL episode text must be 100% natural, clear ENGLISH (zero Turkish inside the episode!). (2) Write 7 CONTINUOUS, GAP-FREE scenes totaling 5 to 7 minutes (~300–420 seconds). Each spoken script (gercekText and abartiText) must be ~80–110 natural spoken words. (3) Follow the 7-part teaching arc: 1. Hook & Photo Intro -> 2. Story Part 1 -> 3. Story Part 2 -> 4. Key Vocabulary & Phrases -> 5. Grammar Spotlight -> 6. Quick Listening Challenge -> 7. Speak With Me & Outro. (4) Keep gercekText calm/everyday and abartiText lively/vivid documentary storytelling while teaching the exact same A2–B1 vocabulary & grammar! (5) Choose matching photoKey values from: bus_clouds, bus_rain, bus_puddle, bus_tea, desk_mess, sofa_search, park_bench, library_shelves, market_overview, market_tomatoes, market_bakery, market_honey. Choose narratorPose values from: explain, pointRight, count, shrug, listen, wave, think, laugh, shock, sad. (6) Include 5 vocabulary items, 4 listening comprehension questions, and 4 speaking shadowing prompts.',
        input: `Daily moment idea (may be given in Turkish or English, write the entire episode output 100% in English!): "${idea.trim()}". Target CEFR level: ${cefrLevel}. Theme/Focus: ${topic}. Target duration: ${targetSeconds} seconds (~${clampedMin} minutes) across 7 continuous gap-free English scenes.`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              logline: { type: 'string' },
              moral: { type: 'string' },
              episodeNumber: { type: 'integer' },
              targetAge: { type: 'string' },
              cefrLevel: { type: 'string', enum: ['A2', 'A2–B1', 'B1'] },
              topic: { type: 'string' },
              grammarFocus: { type: 'string' },
              vocabulary: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    term: { type: 'string' },
                    partOfSpeech: { type: 'string' },
                    definition: { type: 'string' },
                    example: { type: 'string' },
                  },
                  required: ['term', 'partOfSpeech', 'definition', 'example'],
                },
              },
              listeningQuestions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    question: { type: 'string' },
                    options: { type: 'array', items: { type: 'string' } },
                    correctIndex: { type: 'integer' },
                    explanation: { type: 'string' },
                    sceneIndex: { type: 'integer' },
                  },
                  required: ['question', 'options', 'correctIndex', 'explanation', 'sceneIndex'],
                },
              },
              speakingPrompts: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    phrase: { type: 'string' },
                    focusTip: { type: 'string' },
                    stressHint: { type: 'string' },
                    sceneIndex: { type: 'integer' },
                  },
                  required: ['phrase', 'focusTip', 'stressHint', 'sceneIndex'],
                },
              },
              scenes: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    beat: { type: 'string' },
                    durationSeconds: { type: 'integer' },
                    expression: {
                      type: 'string',
                      enum: ['mutlu', 'saskin', 'uzgun', 'kizgin', 'neseli', 'dusunen'],
                    },
                    settingTheme: {
                      type: 'string',
                      enum: ['balcony', 'bedroom', 'kitchen', 'park', 'school', 'space', 'forest', 'sea'],
                    },
                    cameraCue: { type: 'string' },
                    sfx: { type: 'string' },
                    photoKey: {
                      type: 'string',
                      enum: [
                        'bus_clouds',
                        'bus_rain',
                        'bus_puddle',
                        'bus_tea',
                        'desk_mess',
                        'sofa_search',
                        'park_bench',
                        'library_shelves',
                        'market_overview',
                        'market_tomatoes',
                        'market_bakery',
                        'market_honey',
                      ],
                    },
                    photoCaption: { type: 'string' },
                    narratorPose: {
                      type: 'string',
                      enum: ['explain', 'pointRight', 'count', 'shrug', 'listen', 'wave', 'think', 'laugh', 'shock', 'sad'],
                    },
                    gercekText: { type: 'string' },
                    abartiText: { type: 'string' },
                    gercekBadge: { type: 'string' },
                    abartiBadge: { type: 'string' },
                    videoPromptGercek: { type: 'string' },
                    videoPromptAbarti: { type: 'string' },
                  },
                  required: [
                    'title',
                    'beat',
                    'durationSeconds',
                    'expression',
                    'settingTheme',
                    'cameraCue',
                    'sfx',
                    'photoKey',
                    'photoCaption',
                    'narratorPose',
                    'gercekText',
                    'abartiText',
                    'gercekBadge',
                    'abartiBadge',
                    'videoPromptGercek',
                    'videoPromptAbarti',
                  ],
                },
              },
            },
            required: [
              'title',
              'logline',
              'moral',
              'episodeNumber',
              'targetAge',
              'cefrLevel',
              'topic',
              'grammarFocus',
              'vocabulary',
              'listeningQuestions',
              'speakingPrompts',
              'scenes',
            ],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        throw new Error('Senaryo metni üretilemedi.');
      }
      const parsed = JSON.parse(raw);
      res.json({ episode: parsed });
    } catch (err) {
      const info = sanitizeErrorMessage(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  // Mount Vite in dev or serve dist in prod
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Abartı Defteri running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
