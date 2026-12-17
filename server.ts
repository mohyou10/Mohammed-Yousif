import express, { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { enforceScheduleRestAndSafety } from './src/utils/trainingIntelligence';

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '10mb' }));

// Local JSON Database for persistent user storage
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'prome_store.json');
const LEGACY_DB_FILE = path.join(DATA_DIR, 'pro11_store.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

interface UserDataStore {
  users: Record<string, any>;
}

function loadDatabase(): UserDataStore {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    }
    if (fs.existsSync(LEGACY_DB_FILE)) {
      const raw = fs.readFileSync(LEGACY_DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2), 'utf-8');
      return parsed;
    }
  } catch (err) {
    console.error('Error reading database file:', err);
  }
  return { users: {} };
}

function saveDatabase(data: UserDataStore) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving database file:', err);
  }
}

// Gemini AI Client helper
function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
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

// ----------------------------------------------------
// REST API ROUTES
// ----------------------------------------------------

// Health & System status
app.get('/api/health', (req: Request, res: Response) => {
  const hasApiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  res.json({
    status: 'ok',
    app: 'PROME',
    aiConfigured: hasApiKey,
    geminiKeyConfigured: hasApiKey,
    storage: 'json-store',
    timestamp: new Date().toISOString(),
  });
});

// Authentication / Profile
app.post('/api/auth/login-or-register', (req: Request, res: Response) => {
  const { name, email, position, experience } = req.body;
  if (!name || typeof name !== 'string') {
    return res.status(400).json({ error: 'Name is required' });
  }

  const userId = (email && email.trim()) ? email.trim().toLowerCase() : name.trim().toLowerCase().replace(/\s+/g, '_');
  const db = loadDatabase();

  if (!db.users[userId]) {
    // Create new clean profile without fake history
    db.users[userId] = {
      id: userId,
      name: name.trim(),
      email: email?.trim() || '',
      position: position || 'Central Midfielder',
      experience: experience || 'Intermediate',
      preferredFoot: 'Right',
      age: 18,
      createdAt: new Date().toISOString(),
      trainingDaysPerWeek: 4,
      equipment: ['Football', 'Cones', 'Wall/Rebounder'],
      trainingLocation: 'Pitch / Grass',
      strengths: ['Passing', 'Vision', 'Work rate'],
      weaknesses: ['Weak foot finishing', 'Acceleration over 10m'],
      goals: [
        {
          id: 'goal-1',
          title: 'Master 100 consecutive weak-foot wall passes',
          category: 'Technical',
          targetDate: '2026-12-01',
          progress: 0,
          milestones: [
            { text: 'Complete 30 clean touches against wall', completed: false },
            { text: 'Complete 60 two-touch weak-foot passes', completed: false },
            { text: 'Achieve 100 one-touch weak-foot rhythm', completed: false }
          ],
          aiTip: 'Keep your standing foot planted firmly 15cm from the ball, locking your weak ankle through impact.'
        }
      ],
      sessions: [],
      bookmarks: [],
      masteredSkills: [],
      personalRecords: {
        jugglingRecord: 0,
        sprintTime30m: null,
        wallPasses60s: 0,
        beepTestLevel: null
      },
      mentalJournal: [],
      recoveryLogs: [],
      unlockedBadges: []
    };
    saveDatabase(db);
  }

  return res.json({ user: db.users[userId] });
});

// Get user data
app.get('/api/user-data', (req: Request, res: Response) => {
  const userId = (req.query.userId as string) || 'default_player';
  const db = loadDatabase();
  const user = db.users[userId] || null;
  res.json({ user });
});

// Save user data
app.post('/api/user-data', (req: Request, res: Response) => {
  const { userId, data } = req.body;
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }
  const db = loadDatabase();
  db.users[userId] = {
    ...(db.users[userId] || {}),
    ...data,
    updatedAt: new Date().toISOString(),
  };
  saveDatabase(db);
  res.json({ success: true, user: db.users[userId] });
});

// ----------------------------------------------------
// CENTRAL MEDIA DATABASE & VALIDATION ENGINE
// ----------------------------------------------------
const MEDIA_DB_FILE = path.join(DATA_DIR, 'media_database.json');

function loadMediaDatabase(): Record<string, any> {
  try {
    if (fs.existsSync(MEDIA_DB_FILE)) {
      const raw = fs.readFileSync(MEDIA_DB_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Error reading media database file:', err);
  }
  return {};
}

function saveMediaDatabase(data: Record<string, any>) {
  try {
    fs.writeFileSync(MEDIA_DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving media database file:', err);
  }
}

async function validateYouTubeOembed(videoIdOrUrl: string): Promise<{ valid: boolean; videoId?: string; title?: string; author?: string; error?: string }> {
  if (!videoIdOrUrl) {
    return { valid: false, error: 'Empty video ID or URL' };
  }
  const trimmed = videoIdOrUrl.trim();
  const rawMatch = trimmed.match(/^[a-zA-Z0-9_-]{11}$/);
  let id = rawMatch ? rawMatch[0] : null;

  if (!id) {
    const patterns = [
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/watch\?(?:[^&]+&)*v=([a-zA-Z0-9_-]{11})/i,
      /(?:https?:\/\/)?(?:www\.)?youtu\.be\/([a-zA-Z0-9_-]{11})/i,
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/i,
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/live\/([a-zA-Z0-9_-]{11})/i,
      /(?:https?:\/\/)?(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([a-zA-Z0-9_-]{11})/i,
    ];
    for (const p of patterns) {
      const m = trimmed.match(p);
      if (m && m[1]) {
        id = m[1];
        break;
      }
    }
  }

  if (!id) {
    return { valid: false, error: 'Invalid YouTube URL or ID format' };
  }

  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`;
    const res = await fetch(oembedUrl, {
      headers: { 'User-Agent': 'PROME-Media-Validator/1.0' },
      signal: AbortSignal.timeout(6000),
    });

    if (res.ok) {
      const data: any = await res.json();
      return {
        valid: true,
        videoId: id,
        title: data.title,
        author: data.author_name,
      };
    } else {
      return {
        valid: false,
        videoId: id,
        error: `YouTube oEmbed returned HTTP ${res.status} (video is private, deleted, or embeds disabled)`,
      };
    }
  } catch (err: any) {
    return { valid: false, videoId: id, error: `Validation request error: ${err.message}` };
  }
}

async function validateImageUrl(url: string): Promise<{ valid: boolean; contentType?: string; status?: number; error?: string }> {
  if (!url || (!url.startsWith('http') && !url.startsWith('/'))) {
    return { valid: false, error: 'Invalid URL format' };
  }
  if (url.startsWith('/')) {
    const localPath = path.resolve(process.cwd(), 'public', url.replace(/^\/+/, ''));
    return fs.existsSync(localPath)
      ? { valid: true, contentType: 'image/jpeg', status: 200 }
      : { valid: false, status: 404, error: 'Local asset missing' };
  }
  try {
    let res = await fetch(url, {
      method: 'HEAD',
      headers: { 'User-Agent': 'PROME-Media-Validator/1.0' },
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok && (res.status === 405 || res.status === 403)) {
      res = await fetch(url, {
        method: 'GET',
        headers: {
          'User-Agent': 'PROME-Media-Validator/1.0',
          'Range': 'bytes=0-100',
        },
        signal: AbortSignal.timeout(6000),
      });
    }

    if (res.ok) {
      const contentType = res.headers.get('content-type') || '';
      return {
        valid: true,
        contentType,
        status: res.status,
      };
    } else {
      return {
        valid: false,
        status: res.status,
        error: `HTTP ${res.status}`,
      };
    }
  } catch (err: any) {
    return { valid: false, error: err.message };
  }
}

// 1. Get all media records
app.get('/api/media', (req: Request, res: Response) => {
  const mediaDb = loadMediaDatabase();
  res.json({ records: Object.values(mediaDb), total: Object.keys(mediaDb).length });
});

// 2. Get media audit summary
app.get('/api/media/audit', (req: Request, res: Response) => {
  const mediaDb = loadMediaDatabase();
  const records = Object.values(mediaDb);
  const total = records.length;

  let verifiedVideos = 0;
  let needsReviewVideos = 0;
  let brokenVideos = 0;
  let missingVideos = 0;

  let verifiedImages = 0;
  let needsReviewImages = 0;
  let brokenImages = 0;

  for (const r of records) {
    if (r.videoVerificationStatus === 'VERIFIED') verifiedVideos++;
    else if (r.videoVerificationStatus === 'NEEDS_REVIEW') needsReviewVideos++;
    else if (r.videoVerificationStatus === 'BROKEN') brokenVideos++;
    else if (r.videoVerificationStatus === 'MISSING') missingVideos++;

    if (r.imageVerificationStatus === 'VERIFIED') verifiedImages++;
    else if (r.imageVerificationStatus === 'NEEDS_REVIEW') needsReviewImages++;
    else if (r.imageVerificationStatus === 'BROKEN') brokenImages++;
  }

  const totalSlots = total * 2;
  const verifiedSlots = verifiedVideos + verifiedImages;
  const healthPercentage = totalSlots > 0 ? Math.round((verifiedSlots / totalSlots) * 100) : 0;

  res.json({
    totalExercises: total,
    verifiedVideos,
    verifiedImages,
    needsReviewVideos,
    needsReviewImages,
    brokenVideos,
    brokenImages,
    missingVideos,
    healthPercentage,
    lastAuditTimestamp: new Date().toISOString(),
  });
});

// 3. Get media for single exercise
app.get('/api/media/:exerciseId', (req: Request, res: Response) => {
  const { exerciseId } = req.params;
  const mediaDb = loadMediaDatabase();
  const record = mediaDb[exerciseId];
  if (!record) {
    return res.status(404).json({ error: `No media found for exercise ${exerciseId}` });
  }
  res.json({ record });
});

// 4. Update media for single exercise
app.put('/api/media/:exerciseId', async (req: Request, res: Response) => {
  const { exerciseId } = req.params;
  const { coverImageUrl, youtubeVideoUrl, imageSource, imageAlt, notes, runAutoVerify = true } = req.body;

  const mediaDb = loadMediaDatabase();
  const existing = mediaDb[exerciseId] || { id: exerciseId };

  let updatedRecord = {
    ...existing,
    ...(coverImageUrl !== undefined ? { coverImageUrl } : {}),
    ...(youtubeVideoUrl !== undefined ? { youtubeVideoUrl } : {}),
    ...(imageSource !== undefined ? { imageSource } : {}),
    ...(imageAlt !== undefined ? { imageAlt } : {}),
    ...(notes !== undefined ? { notes } : {}),
  };

  // If autoverify requested on update
  if (runAutoVerify) {
    if (updatedRecord.youtubeVideoUrl) {
      const vCheck = await validateYouTubeOembed(updatedRecord.youtubeVideoUrl);
      if (vCheck.valid) {
        updatedRecord.youtubeVideoId = vCheck.videoId;
        updatedRecord.videoTitle = vCheck.title || updatedRecord.videoTitle;
        updatedRecord.videoAuthor = vCheck.author || updatedRecord.videoAuthor;
        updatedRecord.videoVerified = true;
        updatedRecord.videoVerificationStatus = 'VERIFIED';
      } else {
        updatedRecord.videoVerified = false;
        updatedRecord.videoVerificationStatus = 'BROKEN';
        updatedRecord.notes = (updatedRecord.notes || '') + ` [Video error: ${vCheck.error}]`;
      }
      updatedRecord.videoLastChecked = new Date().toISOString();
    }

    if (updatedRecord.coverImageUrl) {
      const imgCheck = await validateImageUrl(updatedRecord.coverImageUrl);
      if (imgCheck.valid) {
        updatedRecord.imageVerified = true;
        updatedRecord.imageVerificationStatus = 'VERIFIED';
      } else {
        updatedRecord.imageVerified = false;
        updatedRecord.imageVerificationStatus = 'BROKEN';
      }
      updatedRecord.imageLastChecked = new Date().toISOString();
    }
  }

  mediaDb[exerciseId] = updatedRecord;
  saveMediaDatabase(mediaDb);

  res.json({ success: true, record: updatedRecord });
});

// 5. Validate single media item without saving
app.post('/api/media/validate-single', async (req: Request, res: Response) => {
  const { imageUrl, videoUrlOrId } = req.body;

  let imageResult = null;
  if (imageUrl) {
    imageResult = await validateImageUrl(imageUrl);
  }

  let videoResult = null;
  if (videoUrlOrId) {
    videoResult = await validateYouTubeOembed(videoUrlOrId);
  }

  res.json({
    image: imageResult,
    video: videoResult,
    timestamp: new Date().toISOString(),
  });
});

// 6. Automated batch validation engine
app.post('/api/media/validate-batch', async (req: Request, res: Response) => {
  const { limit = 30, offset = 0 } = req.body;
  const mediaDb = loadMediaDatabase();
  const allKeys = Object.keys(mediaDb);
  const targetKeys = allKeys.slice(offset, offset + limit);

  const results: any[] = [];
  const now = new Date().toISOString();

  for (const key of targetKeys) {
    const record = mediaDb[key];
    if (!record) continue;

    // Validate YouTube
    if (record.youtubeVideoUrl || record.youtubeVideoId) {
      const vTarget = record.youtubeVideoUrl || record.youtubeVideoId;
      const vCheck = await validateYouTubeOembed(vTarget);
      if (vCheck.valid) {
        record.videoVerified = true;
        record.videoVerificationStatus = 'VERIFIED';
        if (vCheck.title) record.videoTitle = vCheck.title;
        if (vCheck.author) record.videoAuthor = vCheck.author;
      } else {
        record.videoVerified = false;
        record.videoVerificationStatus = 'BROKEN';
      }
      record.videoLastChecked = now;
    } else {
      record.videoVerificationStatus = 'MISSING';
      record.videoVerified = false;
    }

    // Validate image
    if (record.coverImageUrl) {
      const imgCheck = await validateImageUrl(record.coverImageUrl);
      if (imgCheck.valid) {
        record.imageVerified = true;
        record.imageVerificationStatus = 'VERIFIED';
      } else {
        record.imageVerified = false;
        record.imageVerificationStatus = 'BROKEN';
      }
      record.imageLastChecked = now;
    }

    mediaDb[key] = record;
    results.push({
      id: key,
      videoStatus: record.videoVerificationStatus,
      imageStatus: record.imageVerificationStatus,
    });
  }

  saveMediaDatabase(mediaDb);

  res.json({
    processed: results.length,
    offset,
    totalRecords: allKeys.length,
    results,
    hasMore: offset + limit < allKeys.length,
  });
});


// ----------------------------------------------------
// GEMINI INTERACTIONS HELPERS (PROME AI ENGINE)
// ----------------------------------------------------
const DEFAULT_COACH_MODEL = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';
const VISUAL_DRILL_MODEL = 'gemini-3.1-flash-lite-image';

function extractInteractionText(interaction: any): string {
  if (Array.isArray(interaction?.steps)) {
    let full = '';
    for (const step of interaction.steps) {
      if (step.type === 'model_output' && Array.isArray(step.content)) {
        for (const block of step.content) {
          if (block.type === 'text' && block.text) {
            full += block.text;
          }
        }
      }
    }
    if (full.trim()) return full.trim();
  }
  return typeof interaction?.output_text === 'string' ? interaction.output_text.trim() : '';
}

function classifyGeminiError(err: any): {
  httpStatus: number;
  code: 'API_KEY_MISSING' | 'BILLING_REQUIRED' | 'API_KEY_INVALID' | 'QUOTA_EXCEEDED' | 'AI_SERVICE_ERROR';
  error: string;
  setupUrl?: string;
  details?: string;
} {
  const rawMessage = err?.message || String(err || 'Unknown Gemini error');
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes('billing') ||
    lower.includes('free tier is not available') ||
    lower.includes('permission_denied') ||
    err?.status === 403
  ) {
    return {
      httpStatus: 402,
      code: 'BILLING_REQUIRED',
      error:
        'Live Gemini AI is blocked because this Google AI Studio project does not have billing enabled yet. Enable billing on the project or attach a billing-enabled GEMINI_API_KEY in Settings > Secrets.',
      setupUrl: 'https://aistudio.google.com/billing',
      details: rawMessage,
    };
  }

  if (lower.includes('api_key_invalid') || lower.includes('api key not valid') || err?.status === 400) {
    return {
      httpStatus: 400,
      code: 'API_KEY_INVALID',
      error: 'The configured GEMINI_API_KEY appears invalid or restricted. Verify it in Settings > Secrets.',
      details: rawMessage,
    };
  }

  if (lower.includes('resource_exhausted') || lower.includes('quota') || err?.status === 429) {
    return {
      httpStatus: 429,
      code: 'QUOTA_EXCEEDED',
      error: 'Gemini API rate limit or quota reached. Please wait a few seconds and try again.',
      details: rawMessage,
    };
  }

  return {
    httpStatus: 502,
    code: 'AI_SERVICE_ERROR',
    error: `AI Coach request failed: ${rawMessage}`,
    details: rawMessage,
  };
}

function safeParseJson(raw: string): any {
  const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/([\{\[][\s\S]*[\}\]])/);
    if (match) {
      return JSON.parse(match[1]);
    }
    throw new Error('AI returned an invalid JSON payload');
  }
}

// ----------------------------------------------------
// AI COACH STATUS ENDPOINT
// ----------------------------------------------------
app.get('/api/coach/status', (req: Request, res: Response) => {
  const hasApiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  res.json({
    aiConfigured: hasApiKey,
    model: DEFAULT_COACH_MODEL,
    visualModel: VISUAL_DRILL_MODEL,
    capabilities: {
      streaming: true,
      multimodalImage: true,
      longTermMemory: true,
      visualDrillGeneration: true,
      trainingPlanGeneration: true,
    },
  });
});

// ----------------------------------------------------
// AI COACH CHAT ENDPOINT (GEMINI INTERACTIONS API - STREAMING + MULTIMODAL)
// ----------------------------------------------------
app.post('/api/coach/chat', async (req: Request, res: Response) => {
  const {
    message,
    history = [],
    userProfile = {},
    memoryItems = [],
    imageData = null,
    stream = false,
  } = req.body;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message is required', code: 'BAD_REQUEST' });
  }

  const ai = getGenAI();
  if (!ai) {
    return res.status(503).json({
      code: 'API_KEY_MISSING',
      error: 'GEMINI_API_KEY is not configured on the server. Add your key in the AI Studio Secrets panel.',
    });
  }

  const memoryBlock =
    Array.isArray(memoryItems) && memoryItems.length > 0
      ? `\nAthlete Long-Term Coaching Memory (Remembered Facts & Preferences):\n${memoryItems
          .slice(0, 20)
          .map((m: any) => `- [${m.category || 'General'}] ${m.text || m}`)
          .join('\n')}\n`
      : '';

  const profileContext = `
Athlete Dossier:
- Name: ${userProfile.name || 'Athlete'}
- Position: ${userProfile.position || 'Footballer'}
- Age: ${userProfile.age || 'Not specified'}
- Preferred Foot: ${userProfile.preferredFoot || 'Right'}
- Experience Level: ${userProfile.experience || 'Developing'}
- Strengths: ${Array.isArray(userProfile.strengths) ? userProfile.strengths.join(', ') : 'Ball control'}
- Weaknesses to target: ${Array.isArray(userProfile.weaknesses) ? userProfile.weaknesses.join(', ') : 'Weak foot, first touch'}
- Completed Training Sessions: ${userProfile.sessionCount || 0}
- Total Training Minutes: ${userProfile.totalMinutes || 0}
- Current Training Streak: ${userProfile.streak || 0} days
- Current Goals: ${Array.isArray(userProfile.goals) && userProfile.goals.length > 0 ? userProfile.goals.join(' | ') : 'Improve match performance'}
${memoryBlock}`;

  const systemInstruction = `
You are the Personal Head Football Coach at PROME — an athlete's trusted 24/7 football mentor and UEFA-level performance director.

Style: Speak like an authentic, encouraging, razor-sharp human football coach and sports scientist. Give concrete pitch mechanics (standing foot distance, ankle lock, hip orientation, pre-reception shoulder scans, exact sets/reps/rest/yardage) tailored to their position and weaknesses. Avoid robotic filler and ask a focused follow-up question when helpful.
If the athlete uploads an image (boot technique, pitch tactical screenshot, GPS heatmap, or exercise setup), analyze every visual detail honestly and deliver actionable pitch corrections.

Coaching Principles:
- Never give generic filler like "just work hard". Give specific technical adjustments, yardage, reps, sets, rest intervals, and mental cues.
- Build progressively on prior conversation turns and saved Athlete Long-Term Memory.
- If the athlete mentions emotional crisis or severe distress, respond with genuine human empathy and advise talking to a parent, coach, or healthcare professional.

${profileContext}
`;

  const recentTurns = Array.isArray(history)
    ? history
        .filter((h: any) => h && typeof h.text === 'string' && h.text.trim().length > 0 && !h.isError)
        .slice(-12)
        .map((h: any) => `${h.role === 'coach' || h.role === 'model' ? 'PROME Coach' : userProfile.name || 'Player'}: ${h.text.trim()}`)
    : [];

  const conversationText =
    recentTurns.length > 0
      ? `Recent conversation context:\n${recentTurns.join('\n\n')}\n\nLatest message from ${userProfile.name || 'Player'}:\n${message.trim()}`
      : message.trim();

  let inputPayload: any = conversationText;
  if (imageData && typeof imageData.data === 'string' && imageData.data.trim().length > 0) {
    const cleanBase64 = imageData.data.replace(/^data:[^;]+;base64,/, '').trim();
    const mimeType = typeof imageData.mimeType === 'string' && imageData.mimeType.startsWith('image/')
      ? imageData.mimeType
      : 'image/jpeg';
    inputPayload = [
      { type: 'text', text: conversationText },
      { type: 'image', mime_type: mimeType, data: cleanBase64 },
    ];
  }

  if (stream) {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    try {
      const responseStream = await ai.interactions.create({
        model: DEFAULT_COACH_MODEL,
        system_instruction: systemInstruction,
        input: inputPayload,
        generation_config: { thinking_level: 'low' },
        stream: true,
        store: false,
      });

      let fullText = '';
      for await (const chunk of responseStream as any) {
        let deltaText = '';
        if (chunk?.event_type === 'content.delta' && chunk?.delta?.type === 'text' && typeof chunk.delta.text === 'string') {
          deltaText = chunk.delta.text;
        } else if (typeof chunk?.delta?.text === 'string') {
          deltaText = chunk.delta.text;
        } else if (typeof chunk?.text === 'string') {
          deltaText = chunk.text;
        }

        if (deltaText) {
          fullText += deltaText;
          res.write(`data: ${JSON.stringify({ type: 'delta', text: deltaText })}\n\n`);
        }
      }

      if (!fullText.trim()) {
        res.write(
          `data: ${JSON.stringify({
            type: 'error',
            code: 'AI_SERVICE_ERROR',
            error: 'Gemini returned an empty coaching response.',
          })}\n\n`
        );
      } else {
        res.write(`data: ${JSON.stringify({ type: 'done', model: DEFAULT_COACH_MODEL })}\n\n`);
      }
      res.end();
      return;
    } catch (err: any) {
      console.error('Gemini streaming chat error:', err?.message || err);
      const classified = classifyGeminiError(err);
      res.write(`data: ${JSON.stringify({ type: 'error', ...classified })}\n\n`);
      res.end();
      return;
    }
  }

  try {
    const interaction = await ai.interactions.create({
      model: DEFAULT_COACH_MODEL,
      system_instruction: systemInstruction,
      input: inputPayload,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const reply = extractInteractionText(interaction);
    if (!reply) {
      throw new Error('Gemini returned an empty coaching response');
    }

    res.json({
      reply,
      model: DEFAULT_COACH_MODEL,
      interactionId: interaction.id,
    });
  } catch (err: any) {
    console.error('Gemini chat error:', err?.message || err);
    const classified = classifyGeminiError(err);
    res.status(classified.httpStatus).json(classified);
  }
});

// ----------------------------------------------------
// AI VISUAL DRILL DIAGRAM GENERATOR (IMAGE MODEL)
// ----------------------------------------------------
app.post('/api/coach/generate-visual', async (req: Request, res: Response) => {
  const { prompt, exerciseName, category } = req.body;
  if (!prompt && !exerciseName) {
    return res.status(400).json({ error: 'Prompt or exercise name is required', code: 'BAD_REQUEST' });
  }

  const ai = getGenAI();
  if (!ai) {
    return res.status(503).json({
      code: 'API_KEY_MISSING',
      error: 'GEMINI_API_KEY is not configured on the server.',
    });
  }

  try {
    const visualPrompt = `Clean, modern football academy coaching photography/illustration showing: ${
      exerciseName || 'football skill execution'
    } (${category || 'Football Training'}). Detail: ${
      prompt || 'Clear foot placement, body posture, cones, and ball trajectory on vibrant green grass pitch.'
    }. Authentic UEFA academy tactical and biomechanical clarity. No embedded text overlays or watermarks.`;

    const interaction = await ai.interactions.create({
      model: VISUAL_DRILL_MODEL,
      input: visualPrompt,
      response_format: {
        type: 'image',
        aspect_ratio: '16:9',
        image_size: '1K',
      },
      store: false,
    });

    let imageUrl: string | null = null;
    for (const step of interaction.steps ?? []) {
      if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'image' && block.data) {
            const mimeType = block.mime_type || 'image/png';
            imageUrl = `data:${mimeType};base64,${block.data}`;
            break;
          }
        }
      }
      if (imageUrl) break;
    }

    if (!imageUrl && (interaction as any).output_image?.data) {
      const img = (interaction as any).output_image;
      imageUrl = `data:${img.mime_type || 'image/png'};base64,${img.data}`;
    }

    if (!imageUrl) {
      throw new Error('Image model returned no image output.');
    }

    res.json({ imageUrl, model: VISUAL_DRILL_MODEL });
  } catch (err: any) {
    console.error('Gemini visual generation error:', err?.message || err);
    const classified = classifyGeminiError(err);
    res.status(classified.httpStatus).json(classified);
  }
});

// ----------------------------------------------------
// AI TRAINING PLAN GENERATOR
// ----------------------------------------------------
app.post('/api/training/generate-plan', async (req: Request, res: Response) => {
  const profile = req.body;
  const ai = getGenAI();
  if (!ai) {
    return res.status(503).json({
      code: 'API_KEY_MISSING',
      error: 'GEMINI_API_KEY is not configured on the server.',
    });
  }

  try {
    const requestedDays = Math.min(6, Math.max(2, Number(profile.daysPerWeek) || 4));
    const prompt = `
Create a personalized football training curriculum for this athlete:
- Age: ${profile.age || 18}
- Position: ${profile.position || 'Midfielder'}
- Experience: ${profile.experience || 'Club player'}
- Preferred Foot: ${profile.preferredFoot || 'Right'}
- Available Training Time per session: ${profile.availableTime || 60} minutes
- Equipment: ${Array.isArray(profile.equipment) ? profile.equipment.join(', ') : profile.equipment || 'Ball and cones'}
- Training Location: ${profile.trainingLocation || 'Pitch / Grass'}
- Training Days per week (must include at least 1 Recovery day): ${requestedDays}
- Key Strengths: ${Array.isArray(profile.strengths) ? profile.strengths.join(', ') : profile.strengths || 'Stamina'}
- Critical Weaknesses to fix: ${Array.isArray(profile.weaknesses) ? profile.weaknesses.join(', ') : profile.weaknesses || 'First touch, weak foot'}
- Primary Goal: ${profile.goals || 'Earn first-team selection'}

Return ONLY JSON matching the schema with:
- weeklySchedule (7 days, respecting rest/recovery days)
- dailyTrainingPlan (5 drills covering Technical, Physical, Tactical, Finishing, Warmup/Recovery)
- monthlyThemes (4 weekly focuses).
`;

    const interaction = await ai.interactions.create({
      model: DEFAULT_COACH_MODEL,
      system_instruction:
        'You are the PROME Head Sports Scientist & UEFA Pro Coach. Produce structured, safe, realistic football training plans in valid JSON.',
      input: prompt,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            weeklySchedule: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  day: { type: 'string' },
                  type: { type: 'string' },
                  title: { type: 'string' },
                  durationMinutes: { type: 'number' },
                  focus: { type: 'string' },
                },
                required: ['day', 'type', 'title', 'durationMinutes', 'focus'],
              },
            },
            dailyTrainingPlan: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  name: { type: 'string' },
                  category: { type: 'string' },
                  durationMinutes: { type: 'number' },
                  reps: { type: 'string' },
                  sets: { type: 'number' },
                  restSeconds: { type: 'number' },
                  difficulty: { type: 'string' },
                  objective: { type: 'string' },
                  explanation: { type: 'string' },
                  coachTips: { type: 'string' },
                },
                required: ['id', 'name', 'category', 'durationMinutes', 'reps', 'sets', 'restSeconds', 'difficulty', 'objective', 'explanation', 'coachTips'],
              },
            },
            monthlyThemes: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  week: { type: 'string' },
                  title: { type: 'string' },
                  focus: { type: 'string' },
                },
                required: ['week', 'title', 'focus'],
              },
            },
          },
          required: ['weeklySchedule', 'dailyTrainingPlan', 'monthlyThemes'],
        },
      },
      store: false,
    });

    const parsed = safeParseJson(extractInteractionText(interaction));
    parsed.weeklySchedule = enforceScheduleRestAndSafety(parsed.weeklySchedule || [], requestedDays);
    res.json(parsed);
  } catch (err: any) {
    console.error('Plan generation error:', err?.message || err);
    const classified = classifyGeminiError(err);
    res.status(classified.httpStatus).json(classified);
  }
});

// ----------------------------------------------------
// AI PERFORMANCE ANALYZER
// ----------------------------------------------------
app.post('/api/performance/analyze', async (req: Request, res: Response) => {
  const { sessions = [], profile = {} } = req.body;
  const ai = getGenAI();
  if (!ai) {
    return res.status(503).json({
      code: 'API_KEY_MISSING',
      error: 'GEMINI_API_KEY is not configured on the server.',
    });
  }

  try {
    const summary = sessions.map((s: any, idx: number) => ({
      index: idx + 1,
      date: s.date,
      title: s.title || s.type,
      durationMinutes: s.durationMinutes,
      difficultyRating: s.difficultyRating,
      completedExercises: s.exercises?.length || 0,
      notes: s.notes,
    }));

    const prompt = `
Analyze the actual recorded training logs for this PROME footballer:
Player: ${profile.name || 'Player'}, Position: ${profile.position || 'Midfielder'}
Recorded Training History:
${JSON.stringify(summary, null, 2)}

Provide an honest, data-grounded coach performance evaluation. Do NOT fabricate numbers or pretend unrecorded sessions exist.
`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction: 'You are a PROME elite sports scientist analyzing real player training logs. Return strictly JSON.',
      input: prompt,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            strongestSkills: { type: 'array', items: { type: 'string' } },
            weakestOrNeglectedAreas: { type: 'array', items: { type: 'string' } },
            consistencyRating: { type: 'string' },
            potentialImbalances: { type: 'string' },
            weeklyReportSummary: { type: 'string' },
            nextWeekPriorities: { type: 'array', items: { type: 'string' } },
            coachGrade: { type: 'string' },
            motivationalCharge: { type: 'string' },
          },
          required: ['strongestSkills', 'weakestOrNeglectedAreas', 'consistencyRating', 'weeklyReportSummary', 'nextWeekPriorities', 'coachGrade', 'motivationalCharge'],
        },
      },
      store: false,
    });

    const parsed = safeParseJson(extractInteractionText(interaction));
    res.json(parsed);
  } catch (err: any) {
    console.error('Performance analysis error:', err?.message || err);
    const classified = classifyGeminiError(err);
    res.status(classified.httpStatus).json(classified);
  }
});

// ----------------------------------------------------
// AI MENTAL GAME ADVISOR
// ----------------------------------------------------
app.post('/api/mental/advice', async (req: Request, res: Response) => {
  const { struggle, context = '', userProfile = {} } = req.body;
  if (!struggle || typeof struggle !== 'string') {
    return res.status(400).json({ error: 'Struggle description is required', code: 'BAD_REQUEST' });
  }

  const ai = getGenAI();
  if (!ai) {
    return res.status(503).json({
      code: 'API_KEY_MISSING',
      error: 'GEMINI_API_KEY is not configured on the server.',
    });
  }

  try {
    const prompt = `
The athlete is experiencing this mental hurdle in football:
"${struggle}"
Context / Situation: "${context}"
Player: ${userProfile.name || 'Athlete'}, Position: ${userProfile.position || 'Footballer'}

As a warm, wise mentor and elite football sports psychologist:
1. Give an honest, supportive perspective on why top players face this too.
2. Give 3 concrete mental tools or reset routines they can use on the pitch today.
3. If this mentions clinical depression or crisis, advise reaching out to a trusted family member, mentor, or healthcare professional.
`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction:
        'You are a PROME football sports psychologist and supportive human mentor. Deliver grounded, compassionate, actionable mindset advice.',
      input: prompt,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const advice = extractInteractionText(interaction);
    if (!advice) {
      throw new Error('Empty response from mindset coach');
    }
    res.json({ advice });
  } catch (err: any) {
    console.error('Mental advice error:', err?.message || err);
    const classified = classifyGeminiError(err);
    res.status(classified.httpStatus).json(classified);
  }
});

// ----------------------------------------------------
// AI DAILY COACH MESSAGE
// ----------------------------------------------------
app.post('/api/coach/daily-insight', async (req: Request, res: Response) => {
  const { userProfile = {}, currentStreak = 0 } = req.body;
  const fallbackInsight = {
    insight: 'Excellence comes from sharp, focused touches every day. Lock in on clean first touch and confident body orientation before receiving.',
    dailyChallenge: '150 wall passes alternating feet with 1-touch control',
    focusArea: 'Ball Mastery & Weak Foot',
    quote: 'Success is no accident. It is hard work, perseverance, learning, studying, sacrifice and most of all, love of what you are doing.',
    source: 'static_fallback',
  };

  const ai = getGenAI();
  if (!ai) {
    return res.json(fallbackInsight);
  }

  try {
    const prompt = `Generate a quick, sharp daily morning coach briefing for PROME footballer ${
      userProfile.name || 'Athlete'
    } (Position: ${userProfile.position || 'Midfielder'}, Streak: ${currentStreak} days).`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            insight: { type: 'string' },
            dailyChallenge: { type: 'string' },
            focusArea: { type: 'string' },
            quote: { type: 'string' },
          },
          required: ['insight', 'dailyChallenge', 'focusArea', 'quote'],
        },
      },
      store: false,
    });

    const parsed = safeParseJson(extractInteractionText(interaction));
    res.json({ ...parsed, source: 'ai' });
  } catch (err: any) {
    const classified = classifyGeminiError(err);
    res.json({ ...fallbackInsight, aiStatus: classified.code });
  }
});

// Serve public static folder (videos, images, audio) with partial content range support
app.use(express.static(path.resolve(process.cwd(), 'public')));

// ----------------------------------------------------
// VITE SETUP (DEV vs PROD)
// ----------------------------------------------------
async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PROME server running at http://0.0.0.0:${PORT} [${isProduction ? 'PROD' : 'DEV'}]`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
