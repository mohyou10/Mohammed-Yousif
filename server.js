// server.ts
import express from "express";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();
var app = express();
var PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3e3;
var isProduction = process.env.NODE_ENV === "production";
app.use(express.json({ limit: "10mb" }));
var DATA_DIR = path.resolve(process.cwd(), "data");
var DB_FILE = path.join(DATA_DIR, "prome_store.json");
var LEGACY_DB_FILE = path.join(DATA_DIR, "pro11_store.json");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
function loadDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(raw);
    }
    if (fs.existsSync(LEGACY_DB_FILE)) {
      const raw = fs.readFileSync(LEGACY_DB_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2), "utf-8");
      return parsed;
    }
  } catch (err) {
    console.error("Error reading database file:", err);
  }
  return { users: {} };
}
function saveDatabase(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving database file:", err);
  }
}
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
app.get("/api/health", (req, res) => {
  const hasApiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  res.json({
    status: "ok",
    app: "PROME",
    aiConfigured: hasApiKey,
    geminiKeyConfigured: hasApiKey,
    storage: "json-store",
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.post("/api/auth/login-or-register", (req, res) => {
  const { name, email, position, experience } = req.body;
  if (!name || typeof name !== "string") {
    return res.status(400).json({ error: "Name is required" });
  }
  const userId = email && email.trim() ? email.trim().toLowerCase() : name.trim().toLowerCase().replace(/\s+/g, "_");
  const db = loadDatabase();
  if (!db.users[userId]) {
    db.users[userId] = {
      id: userId,
      name: name.trim(),
      email: email?.trim() || "",
      position: position || "Central Midfielder",
      experience: experience || "Intermediate",
      preferredFoot: "Right",
      age: 18,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      trainingDaysPerWeek: 4,
      equipment: ["Football", "Cones", "Wall/Rebounder"],
      trainingLocation: "Pitch / Grass",
      strengths: ["Passing", "Vision", "Work rate"],
      weaknesses: ["Weak foot finishing", "Acceleration over 10m"],
      goals: [
        {
          id: "goal-1",
          title: "Master 100 consecutive weak-foot wall passes",
          category: "Technical",
          targetDate: "2026-12-01",
          progress: 0,
          milestones: [
            { text: "Complete 30 clean touches against wall", completed: false },
            { text: "Complete 60 two-touch weak-foot passes", completed: false },
            { text: "Achieve 100 one-touch weak-foot rhythm", completed: false }
          ],
          aiTip: "Keep your standing foot planted firmly 15cm from the ball, locking your weak ankle through impact."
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
app.get("/api/user-data", (req, res) => {
  const userId = req.query.userId || "default_player";
  const db = loadDatabase();
  const user = db.users[userId] || null;
  res.json({ user });
});
app.post("/api/user-data", (req, res) => {
  const { userId, data } = req.body;
  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }
  const db = loadDatabase();
  db.users[userId] = {
    ...db.users[userId] || {},
    ...data,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  saveDatabase(db);
  res.json({ success: true, user: db.users[userId] });
});
var MEDIA_DB_FILE = path.join(DATA_DIR, "media_database.json");
function loadMediaDatabase() {
  try {
    if (fs.existsSync(MEDIA_DB_FILE)) {
      const raw = fs.readFileSync(MEDIA_DB_FILE, "utf-8");
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error("Error reading media database file:", err);
  }
  return {};
}
function saveMediaDatabase(data) {
  try {
    fs.writeFileSync(MEDIA_DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving media database file:", err);
  }
}
async function validateYouTubeOembed(videoIdOrUrl) {
  if (!videoIdOrUrl) {
    return { valid: false, error: "Empty video ID or URL" };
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
      /(?:https?:\/\/)?(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([a-zA-Z0-9_-]{11})/i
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
    return { valid: false, error: "Invalid YouTube URL or ID format" };
  }
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`;
    const res = await fetch(oembedUrl, {
      headers: { "User-Agent": "PROME-Media-Validator/1.0" },
      signal: AbortSignal.timeout(6e3)
    });
    if (res.ok) {
      const data = await res.json();
      return {
        valid: true,
        videoId: id,
        title: data.title,
        author: data.author_name
      };
    } else {
      return {
        valid: false,
        videoId: id,
        error: `YouTube oEmbed returned HTTP ${res.status} (video is private, deleted, or embeds disabled)`
      };
    }
  } catch (err) {
    return { valid: false, videoId: id, error: `Validation request error: ${err.message}` };
  }
}
async function validateImageUrl(url) {
  if (!url || !url.startsWith("http") && !url.startsWith("/")) {
    return { valid: false, error: "Invalid URL format" };
  }
  if (url.startsWith("/")) {
    const localPath = path.resolve(process.cwd(), "public", url.replace(/^\/+/, ""));
    return fs.existsSync(localPath) ? { valid: true, contentType: "image/jpeg", status: 200 } : { valid: false, status: 404, error: "Local asset missing" };
  }
  try {
    let res = await fetch(url, {
      method: "HEAD",
      headers: { "User-Agent": "PROME-Media-Validator/1.0" },
      signal: AbortSignal.timeout(6e3)
    });
    if (!res.ok && (res.status === 405 || res.status === 403)) {
      res = await fetch(url, {
        method: "GET",
        headers: {
          "User-Agent": "PROME-Media-Validator/1.0",
          "Range": "bytes=0-100"
        },
        signal: AbortSignal.timeout(6e3)
      });
    }
    if (res.ok) {
      const contentType = res.headers.get("content-type") || "";
      return {
        valid: true,
        contentType,
        status: res.status
      };
    } else {
      return {
        valid: false,
        status: res.status,
        error: `HTTP ${res.status}`
      };
    }
  } catch (err) {
    return { valid: false, error: err.message };
  }
}
app.get("/api/media", (req, res) => {
  const mediaDb = loadMediaDatabase();
  res.json({ records: Object.values(mediaDb), total: Object.keys(mediaDb).length });
});
app.get("/api/media/audit", (req, res) => {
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
    if (r.videoVerificationStatus === "VERIFIED") verifiedVideos++;
    else if (r.videoVerificationStatus === "NEEDS_REVIEW") needsReviewVideos++;
    else if (r.videoVerificationStatus === "BROKEN") brokenVideos++;
    else if (r.videoVerificationStatus === "MISSING") missingVideos++;
    if (r.imageVerificationStatus === "VERIFIED") verifiedImages++;
    else if (r.imageVerificationStatus === "NEEDS_REVIEW") needsReviewImages++;
    else if (r.imageVerificationStatus === "BROKEN") brokenImages++;
  }
  const totalSlots = total * 2;
  const verifiedSlots = verifiedVideos + verifiedImages;
  const healthPercentage = totalSlots > 0 ? Math.round(verifiedSlots / totalSlots * 100) : 0;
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
    lastAuditTimestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.get("/api/media/:exerciseId", (req, res) => {
  const { exerciseId } = req.params;
  const mediaDb = loadMediaDatabase();
  const record = mediaDb[exerciseId];
  if (!record) {
    return res.status(404).json({ error: `No media found for exercise ${exerciseId}` });
  }
  res.json({ record });
});
app.put("/api/media/:exerciseId", async (req, res) => {
  const { exerciseId } = req.params;
  const { coverImageUrl, youtubeVideoUrl, imageSource, imageAlt, notes, runAutoVerify = true } = req.body;
  const mediaDb = loadMediaDatabase();
  const existing = mediaDb[exerciseId] || { id: exerciseId };
  let updatedRecord = {
    ...existing,
    ...coverImageUrl !== void 0 ? { coverImageUrl } : {},
    ...youtubeVideoUrl !== void 0 ? { youtubeVideoUrl } : {},
    ...imageSource !== void 0 ? { imageSource } : {},
    ...imageAlt !== void 0 ? { imageAlt } : {},
    ...notes !== void 0 ? { notes } : {}
  };
  if (runAutoVerify) {
    if (updatedRecord.youtubeVideoUrl) {
      const vCheck = await validateYouTubeOembed(updatedRecord.youtubeVideoUrl);
      if (vCheck.valid) {
        updatedRecord.youtubeVideoId = vCheck.videoId;
        updatedRecord.videoTitle = vCheck.title || updatedRecord.videoTitle;
        updatedRecord.videoAuthor = vCheck.author || updatedRecord.videoAuthor;
        updatedRecord.videoVerified = true;
        updatedRecord.videoVerificationStatus = "VERIFIED";
      } else {
        updatedRecord.videoVerified = false;
        updatedRecord.videoVerificationStatus = "BROKEN";
        updatedRecord.notes = (updatedRecord.notes || "") + ` [Video error: ${vCheck.error}]`;
      }
      updatedRecord.videoLastChecked = (/* @__PURE__ */ new Date()).toISOString();
    }
    if (updatedRecord.coverImageUrl) {
      const imgCheck = await validateImageUrl(updatedRecord.coverImageUrl);
      if (imgCheck.valid) {
        updatedRecord.imageVerified = true;
        updatedRecord.imageVerificationStatus = "VERIFIED";
      } else {
        updatedRecord.imageVerified = false;
        updatedRecord.imageVerificationStatus = "BROKEN";
      }
      updatedRecord.imageLastChecked = (/* @__PURE__ */ new Date()).toISOString();
    }
  }
  mediaDb[exerciseId] = updatedRecord;
  saveMediaDatabase(mediaDb);
  res.json({ success: true, record: updatedRecord });
});
app.post("/api/media/validate-single", async (req, res) => {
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
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.post("/api/media/validate-batch", async (req, res) => {
  const { limit = 30, offset = 0 } = req.body;
  const mediaDb = loadMediaDatabase();
  const allKeys = Object.keys(mediaDb);
  const targetKeys = allKeys.slice(offset, offset + limit);
  const results = [];
  const now = (/* @__PURE__ */ new Date()).toISOString();
  for (const key of targetKeys) {
    const record = mediaDb[key];
    if (!record) continue;
    if (record.youtubeVideoUrl || record.youtubeVideoId) {
      const vTarget = record.youtubeVideoUrl || record.youtubeVideoId;
      const vCheck = await validateYouTubeOembed(vTarget);
      if (vCheck.valid) {
        record.videoVerified = true;
        record.videoVerificationStatus = "VERIFIED";
        if (vCheck.title) record.videoTitle = vCheck.title;
        if (vCheck.author) record.videoAuthor = vCheck.author;
      } else {
        record.videoVerified = false;
        record.videoVerificationStatus = "BROKEN";
      }
      record.videoLastChecked = now;
    } else {
      record.videoVerificationStatus = "MISSING";
      record.videoVerified = false;
    }
    if (record.coverImageUrl) {
      const imgCheck = await validateImageUrl(record.coverImageUrl);
      if (imgCheck.valid) {
        record.imageVerified = true;
        record.imageVerificationStatus = "VERIFIED";
      } else {
        record.imageVerified = false;
        record.imageVerificationStatus = "BROKEN";
      }
      record.imageLastChecked = now;
    }
    mediaDb[key] = record;
    results.push({
      id: key,
      videoStatus: record.videoVerificationStatus,
      imageStatus: record.imageVerificationStatus
    });
  }
  saveMediaDatabase(mediaDb);
  res.json({
    processed: results.length,
    offset,
    totalRecords: allKeys.length,
    results,
    hasMore: offset + limit < allKeys.length
  });
});
function extractInteractionText(interaction) {
  if (Array.isArray(interaction?.steps)) {
    let full = "";
    for (const step of interaction.steps) {
      if (step.type === "model_output" && Array.isArray(step.content)) {
        for (const block of step.content) {
          if (block.type === "text" && block.text) {
            full += block.text;
          }
        }
      }
    }
    if (full.trim()) return full.trim();
  }
  return typeof interaction?.output_text === "string" ? interaction.output_text.trim() : "";
}
function classifyGeminiError(err) {
  const rawMessage = err?.message || String(err || "Unknown Gemini error");
  const lower = rawMessage.toLowerCase();
  if (lower.includes("billing") || lower.includes("free tier is not available") || lower.includes("permission_denied") || err?.status === 403) {
    return {
      httpStatus: 402,
      code: "BILLING_REQUIRED",
      error: "Live Gemini AI is blocked because this Google AI Studio project does not have billing enabled yet. Enable billing on the project or attach a billing-enabled GEMINI_API_KEY in Settings > Secrets.",
      setupUrl: "https://aistudio.google.com/billing",
      details: rawMessage
    };
  }
  if (lower.includes("api_key_invalid") || lower.includes("api key not valid") || err?.status === 400) {
    return {
      httpStatus: 400,
      code: "API_KEY_INVALID",
      error: "The configured GEMINI_API_KEY appears invalid or restricted. Verify it in Settings > Secrets.",
      details: rawMessage
    };
  }
  if (lower.includes("resource_exhausted") || lower.includes("quota") || err?.status === 429) {
    return {
      httpStatus: 429,
      code: "QUOTA_EXCEEDED",
      error: "Gemini API rate limit or quota reached. Please wait a few seconds and try again.",
      details: rawMessage
    };
  }
  return {
    httpStatus: 502,
    code: "AI_SERVICE_ERROR",
    error: `AI Coach request failed: ${rawMessage}`,
    details: rawMessage
  };
}
function safeParseJson(raw) {
  const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/([\{\[][\s\S]*[\}\]])/);
    if (match) {
      return JSON.parse(match[1]);
    }
    throw new Error("AI returned an invalid JSON payload");
  }
}
app.post("/api/coach/chat", async (req, res) => {
  const { message, history = [], userProfile = {}, experienceMode = "dark" } = req.body;
  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Message is required", code: "BAD_REQUEST" });
  }
  const ai = getGenAI();
  if (!ai) {
    return res.status(503).json({
      code: "API_KEY_MISSING",
      error: "GEMINI_API_KEY is not configured on the server. Add your key in the AI Studio Secrets panel."
    });
  }
  try {
    const isKids = experienceMode === "kids";
    const profileContext = `
Athlete Dossier:
- Name: ${userProfile.name || "Athlete"}
- Position: ${userProfile.position || "Footballer"}
- Age: ${userProfile.age || "Not specified"}
- Preferred Foot: ${userProfile.preferredFoot || "Right"}
- Experience Level: ${userProfile.experience || "Developing"}
- Strengths: ${Array.isArray(userProfile.strengths) ? userProfile.strengths.join(", ") : "Ball control"}
- Weaknesses to target: ${Array.isArray(userProfile.weaknesses) ? userProfile.weaknesses.join(", ") : "Weak foot, first touch"}
- Completed Training Sessions: ${userProfile.sessionCount || 0}
- Total Training Minutes: ${userProfile.totalMinutes || 0}
- Current Training Streak: ${userProfile.streak || 0} days
- Current Goals: ${Array.isArray(userProfile.goals) && userProfile.goals.length > 0 ? userProfile.goals.join(" | ") : "Improve match performance"}
`;
    const toneDirective = isKids ? `Style for Kids Mode (Ages 6-13): Speak like a warm, encouraging older brother and academy coach. Use simple, short, vivid sentences. Avoid complex sports science jargon. Praise effort, give step-by-step games or challenges they can try immediately with a ball, cones, or a wall, and ask one friendly question at the end.` : `Style: Speak like an authentic human football mentor \u2014 friendly, smart, honest, encouraging, and deeply practical (like a respected older brother who also holds a UEFA Pro License). Give concrete pitch mechanics (standing foot distance, ankle lock, hip orientation, head scans, sets/reps/rest) tailored to their position and weaknesses. Avoid robotic corporate phrasing and ask a sharp diagnostic follow-up question when helpful.`;
    const systemInstruction = `
You are the Personal Head Football Coach at PROME \u2014 an athlete's trusted 24/7 football mentor and performance director.

${toneDirective}

Coaching Principles:
- Never give generic filler like "just work hard". Give specific technical adjustments, yardage, reps, sets, rest intervals, and mental cues.
- Diagnose mechanics carefully when a player struggles with shooting, dribbling, passing, speed, positioning, or confidence.
- Remember previous messages in the conversation and build progressively on what the player told you.
- If the athlete mentions emotional crisis or severe distress, respond with genuine human empathy and advise talking to a parent, coach, or trusted healthcare professional.

${profileContext}
`;
    const recentTurns = Array.isArray(history) ? history.filter((h) => h && typeof h.text === "string" && h.text.trim().length > 0 && !h.isError).slice(-12).map((h) => `${h.role === "coach" || h.role === "model" ? "PROME Coach" : userProfile.name || "Player"}: ${h.text.trim()}`) : [];
    const conversationInput = recentTurns.length > 0 ? `Recent conversation context:
${recentTurns.join("\n\n")}

Latest message from ${userProfile.name || "Player"}:
${message.trim()}` : message.trim();
    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      system_instruction: systemInstruction,
      input: conversationInput,
      generation_config: {
        thinking_level: "low"
      },
      store: false
    });
    const reply = extractInteractionText(interaction);
    if (!reply) {
      throw new Error("Gemini returned an empty coaching response");
    }
    res.json({
      reply,
      model: "gemini-4-hydrogen",
      interactionId: interaction.id
    });
  } catch (err) {
    console.error("Gemini chat error:", err?.message || err);
    const classified = classifyGeminiError(err);
    res.status(classified.httpStatus).json(classified);
  }
});
app.post("/api/coach/generate-visual", async (req, res) => {
  const { prompt, exerciseName, category, experienceMode = "dark" } = req.body;
  if (!prompt && !exerciseName) {
    return res.status(400).json({ error: "Prompt or exercise name is required", code: "BAD_REQUEST" });
  }
  const ai = getGenAI();
  if (!ai) {
    return res.status(503).json({
      code: "API_KEY_MISSING",
      error: "GEMINI_API_KEY is not configured on the server."
    });
  }
  try {
    const visualPrompt = `Clean, modern football academy coaching photography/illustration showing: ${exerciseName || "football skill execution"} (${category || "Football Training"}). Detail: ${prompt || "Clear foot placement, body posture, cones, and ball trajectory on vibrant green grass pitch."}. ${experienceMode === "kids" ? "Friendly, clear youth academy style, bright natural daylight." : "Authentic UEFA academy tactical and biomechanical clarity."} No embedded text overlays or watermarks.`;
    const interaction = await ai.interactions.create({
      model: "gemini-3.1-flash-lite-image",
      input: visualPrompt,
      response_format: {
        type: "image",
        aspect_ratio: "16:9",
        image_size: "1K"
      },
      store: false
    });
    let imageUrl = null;
    for (const step of interaction.steps ?? []) {
      if (step.type === "model_output") {
        for (const block of step.content ?? []) {
          if (block.type === "image" && block.data) {
            const mimeType = block.mime_type || "image/png";
            imageUrl = `data:${mimeType};base64,${block.data}`;
            break;
          }
        }
      }
      if (imageUrl) break;
    }
    if (!imageUrl && interaction.output_image?.data) {
      const img = interaction.output_image;
      imageUrl = `data:${img.mime_type || "image/png"};base64,${img.data}`;
    }
    if (!imageUrl) {
      throw new Error("Image model returned no image output.");
    }
    res.json({ imageUrl, model: "gemini-3.1-flash-lite-image" });
  } catch (err) {
    console.error("Gemini visual generation error:", err?.message || err);
    const classified = classifyGeminiError(err);
    res.status(classified.httpStatus).json(classified);
  }
});
app.post("/api/training/generate-plan", async (req, res) => {
  const profile = req.body;
  const ai = getGenAI();
  if (!ai) {
    return res.status(503).json({
      code: "API_KEY_MISSING",
      error: "GEMINI_API_KEY is not configured on the server."
    });
  }
  try {
    const prompt = `
Create a personalized football training curriculum for this athlete:
- Age: ${profile.age || 18}
- Position: ${profile.position || "Midfielder"}
- Experience: ${profile.experience || "Club player"}
- Preferred Foot: ${profile.preferredFoot || "Right"}
- Available Training Time per session: ${profile.availableTime || 60} minutes
- Equipment: ${Array.isArray(profile.equipment) ? profile.equipment.join(", ") : profile.equipment || "Ball and cones"}
- Training Location: ${profile.trainingLocation || "Pitch / Grass"}
- Days per week: ${profile.daysPerWeek || 4}
- Key Strengths: ${Array.isArray(profile.strengths) ? profile.strengths.join(", ") : profile.strengths || "Stamina"}
- Critical Weaknesses to fix: ${Array.isArray(profile.weaknesses) ? profile.weaknesses.join(", ") : profile.weaknesses || "First touch, weak foot"}
- Primary Goal: ${profile.goals || "Earn first-team selection"}

Return ONLY JSON matching the schema with:
- weeklySchedule (7 days)
- dailyTrainingPlan (5 drills covering Technical, Physical, Tactical, Finishing, Warmup/Recovery)
- monthlyThemes (4 weekly focuses).
`;
    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      system_instruction: "You are the PROME Head Sports Scientist & UEFA Pro Coach. Produce structured, realistic football training plans in valid JSON.",
      input: prompt,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            weeklySchedule: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  day: { type: "string" },
                  type: { type: "string" },
                  title: { type: "string" },
                  durationMinutes: { type: "number" },
                  focus: { type: "string" }
                },
                required: ["day", "type", "title", "durationMinutes", "focus"]
              }
            },
            dailyTrainingPlan: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  name: { type: "string" },
                  category: { type: "string" },
                  durationMinutes: { type: "number" },
                  reps: { type: "string" },
                  sets: { type: "number" },
                  restSeconds: { type: "number" },
                  difficulty: { type: "string" },
                  objective: { type: "string" },
                  explanation: { type: "string" },
                  coachTips: { type: "string" }
                },
                required: ["id", "name", "category", "durationMinutes", "reps", "sets", "restSeconds", "difficulty", "objective", "explanation", "coachTips"]
              }
            },
            monthlyThemes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  week: { type: "string" },
                  title: { type: "string" },
                  focus: { type: "string" }
                },
                required: ["week", "title", "focus"]
              }
            }
          },
          required: ["weeklySchedule", "dailyTrainingPlan", "monthlyThemes"]
        }
      },
      store: false
    });
    const parsed = safeParseJson(extractInteractionText(interaction));
    res.json(parsed);
  } catch (err) {
    console.error("Plan generation error:", err?.message || err);
    const classified = classifyGeminiError(err);
    res.status(classified.httpStatus).json(classified);
  }
});
app.post("/api/performance/analyze", async (req, res) => {
  const { sessions = [], profile = {} } = req.body;
  const ai = getGenAI();
  if (!ai) {
    return res.status(503).json({
      code: "API_KEY_MISSING",
      error: "GEMINI_API_KEY is not configured on the server."
    });
  }
  try {
    const summary = sessions.map((s, idx) => ({
      index: idx + 1,
      date: s.date,
      title: s.title || s.type,
      durationMinutes: s.durationMinutes,
      difficultyRating: s.difficultyRating,
      completedExercises: s.exercises?.length || 0,
      notes: s.notes
    }));
    const prompt = `
Analyze the actual recorded training logs for this PROME footballer:
Player: ${profile.name || "Player"}, Position: ${profile.position || "Midfielder"}
Recorded Training History:
${JSON.stringify(summary, null, 2)}

Provide an honest, data-grounded coach performance evaluation. Do NOT fabricate numbers or pretend unrecorded sessions exist.
`;
    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      system_instruction: "You are a PROME elite sports scientist analyzing real player training logs. Return strictly JSON.",
      input: prompt,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            strongestSkills: { type: "array", items: { type: "string" } },
            weakestOrNeglectedAreas: { type: "array", items: { type: "string" } },
            consistencyRating: { type: "string" },
            potentialImbalances: { type: "string" },
            weeklyReportSummary: { type: "string" },
            nextWeekPriorities: { type: "array", items: { type: "string" } },
            coachGrade: { type: "string" },
            motivationalCharge: { type: "string" }
          },
          required: ["strongestSkills", "weakestOrNeglectedAreas", "consistencyRating", "weeklyReportSummary", "nextWeekPriorities", "coachGrade", "motivationalCharge"]
        }
      },
      store: false
    });
    const parsed = safeParseJson(extractInteractionText(interaction));
    res.json(parsed);
  } catch (err) {
    console.error("Performance analysis error:", err?.message || err);
    const classified = classifyGeminiError(err);
    res.status(classified.httpStatus).json(classified);
  }
});
app.post("/api/mental/advice", async (req, res) => {
  const { struggle, context = "", userProfile = {} } = req.body;
  if (!struggle || typeof struggle !== "string") {
    return res.status(400).json({ error: "Struggle description is required", code: "BAD_REQUEST" });
  }
  const ai = getGenAI();
  if (!ai) {
    return res.status(503).json({
      code: "API_KEY_MISSING",
      error: "GEMINI_API_KEY is not configured on the server."
    });
  }
  try {
    const prompt = `
The athlete is experiencing this mental hurdle in football:
"${struggle}"
Context / Situation: "${context}"
Player: ${userProfile.name || "Athlete"}, Position: ${userProfile.position || "Footballer"}

As a warm, wise mentor and elite football sports psychologist:
1. Give an honest, supportive perspective on why top players face this too.
2. Give 3 concrete mental tools or reset routines they can use on the pitch today.
3. If this mentions clinical depression or crisis, advise reaching out to a trusted family member, mentor, or healthcare professional.
`;
    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      system_instruction: "You are a PROME football sports psychologist and supportive human mentor. Deliver grounded, compassionate, actionable mindset advice.",
      input: prompt,
      generation_config: { thinking_level: "low" },
      store: false
    });
    const advice = extractInteractionText(interaction);
    if (!advice) {
      throw new Error("Empty response from mindset coach");
    }
    res.json({ advice });
  } catch (err) {
    console.error("Mental advice error:", err?.message || err);
    const classified = classifyGeminiError(err);
    res.status(classified.httpStatus).json(classified);
  }
});
app.post("/api/coach/daily-insight", async (req, res) => {
  const { userProfile = {}, currentStreak = 0 } = req.body;
  const fallbackInsight = {
    insight: "Excellence comes from sharp, focused touches every day. Lock in on clean first touch and confident body orientation before receiving.",
    dailyChallenge: "150 wall passes alternating feet with 1-touch control",
    focusArea: "Ball Mastery & Weak Foot",
    quote: "Success is no accident. It is hard work, perseverance, learning, studying, sacrifice and most of all, love of what you are doing.",
    source: "static_fallback"
  };
  const ai = getGenAI();
  if (!ai) {
    return res.json(fallbackInsight);
  }
  try {
    const prompt = `Generate a quick, sharp daily morning coach briefing for PROME footballer ${userProfile.name || "Athlete"} (Position: ${userProfile.position || "Midfielder"}, Streak: ${currentStreak} days).`;
    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: prompt,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            insight: { type: "string" },
            dailyChallenge: { type: "string" },
            focusArea: { type: "string" },
            quote: { type: "string" }
          },
          required: ["insight", "dailyChallenge", "focusArea", "quote"]
        }
      },
      store: false
    });
    const parsed = safeParseJson(extractInteractionText(interaction));
    res.json({ ...parsed, source: "ai" });
  } catch (err) {
    const classified = classifyGeminiError(err);
    res.json({ ...fallbackInsight, aiStatus: classified.code });
  }
});
app.use(express.static(path.resolve(process.cwd(), "public")));
async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== "true"
      },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`PROME server running at http://0.0.0.0:${PORT} [${isProduction ? "PROD" : "DEV"}]`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
