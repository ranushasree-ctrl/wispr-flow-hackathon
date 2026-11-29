require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const Groq = require("groq-sdk");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();

// ---------- CORS ----------
// localhost 5173/5174 are always allowed.
// Add a deployed frontend with FRONTEND_ORIGINS in .env (comma separated).
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  ...(process.env.FRONTEND_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
];
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error("Origin not allowed"));
    },
  })
);
app.use(express.json({ limit: "1mb" }));

// ---------- Helpers ----------
const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });

// ---------- Languages ----------
const LANGUAGES = {
  en: "English",
  as: "Assamese", bn: "Bengali", brx: "Bodo", doi: "Dogri",
  gu: "Gujarati", hi: "Hindi", kn: "Kannada", ks: "Kashmiri",
  kok: "Konkani", mai: "Maithili", ml: "Malayalam", mni: "Manipuri (Meitei)",
  mr: "Marathi", ne: "Nepali", or: "Odia", pa: "Punjabi",
  sa: "Sanskrit", sat: "Santali", sd: "Sindhi", ta: "Tamil",
  te: "Telugu", ur: "Urdu", bho: "Bhojpuri", rjs: "Rajasthani",
};

// Only verified Groq language hints
const PROVIDER_LANG = {
  en: "en", as: "as", bn: "bn", gu: "gu", hi: "hi", kn: "kn", ml: "ml",
  mr: "mr", ne: "ne", pa: "pa", sa: "sa", sd: "sd", ta: "ta", te: "te", ur: "ur",
};

const nameToCode = {};
for (const [code, name] of Object.entries(LANGUAGES)) {
  nameToCode[name.toLowerCase()] = code;
}
nameToCode["punjabi"] = "pa";
nameToCode["panjabi"] = "pa";
nameToCode["oriya"] = "or";

// ---------- Providers ----------
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || "missing-key" });
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const geminiModel = genAI.getGenerativeModel(
  { model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite" },
  { timeout: 20000 } // 20 seconds, so requests never hang forever
);

// Set DEBUG_ERRORS=true in .env to see real provider errors while testing.
// Remove it (or set to false) for the final version.
function handleProviderError(err, res, what) {
  console.error(`${what} error:`, err.status || "", err.message);

  if (process.env.DEBUG_ERRORS === "true") {
    return fail(res, 500, "DEBUG: " + err.message);
  }
  if (err.status === 429)
    return fail(res, 429, "Rate limit exceeded. Please try again shortly.");
  if (err.status === 400 || err.status === 413)
    return fail(res, 400, "The request could not be processed. Check your input.");
  return fail(res, 503, `${what} service is temporarily unavailable. Please try again.`);
}

// ---------- Upload config ----------
const MAX_AUDIO_BYTES = 25 * 1024 * 1024; // 25 MB
const ALLOWED_AUDIO = [
  "audio/webm", "audio/ogg", "audio/mp4", "audio/mpeg", "audio/mp3",
  "audio/wav", "audio/x-wav", "audio/wave", "audio/m4a", "audio/x-m4a",
  "audio/flac", "video/webm",
];
const ALLOWED_EXT = [".webm", ".ogg", ".oga", ".mp4", ".mp3", ".mpeg", ".wav", ".m4a", ".flac"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_AUDIO_BYTES },
  fileFilter: (req, file, cb) => {
    const base = (file.mimetype || "").split(";")[0].trim().toLowerCase();
    const name = (file.originalname || "").toLowerCase();
    const extOk = ALLOWED_EXT.some((e) => name.endsWith(e));
    const typeOk = ALLOWED_AUDIO.includes(base) || base.startsWith("audio/");
    // Accept a clear audio type, or a generic type with a known audio extension
    const genericOk = base === "application/octet-stream" && extOk;
    if (!typeOk && !genericOk) {
      const err = new Error("Unsupported audio format");
      err.code = "UNSUPPORTED_AUDIO";
      return cb(err);
    }
    cb(null, true);
  },
});

// ---------- 1. Health ----------
app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Backend is running" });
});

// ---------- 2. Transcribe ----------
app.post("/api/transcribe", (req, res) => {
  upload.single("audio")(req, res, async (uploadErr) => {
    if (uploadErr) {
      if (uploadErr.code === "LIMIT_FILE_SIZE")
        return fail(res, 413, "Audio file is too large. Maximum size is 25 MB.");
      if (uploadErr.code === "UNSUPPORTED_AUDIO")
        return fail(res, 415, "Unsupported audio format.");
      return fail(res, 400, "Invalid audio upload.");
    }

    if (!req.file || !req.file.buffer || req.file.size === 0)
      return fail(res, 400, "Audio file is missing or empty.");

    const selected = ((req.body && req.body.language) || "").trim().toLowerCase();
    if (selected && !LANGUAGES[selected])
      return fail(res, 400, "Unsupported language code.");

    const hint = selected ? PROVIDER_LANG[selected] : undefined;

    try {
      const file = await Groq.toFile(
        req.file.buffer,
        req.file.originalname || "recording.webm",
        { type: req.file.mimetype }
      );

      const params = {
        file,
        model: "whisper-large-v3",
        response_format: "verbose_json",
        temperature: 0,
      };
      if (hint) params.language = hint;

      const result = await groq.audio.transcriptions.create(params);
      const transcript = (result.text || "").trim();

      if (!transcript)
        return fail(res, 400, "No speech could be detected in the audio.");

      let code;
      let languageName;
      if (selected) {
        code = selected;
        languageName = LANGUAGES[selected];
      } else {
        const detected = (result.language || "").toLowerCase();
        code = nameToCode[detected] || detected || "unknown";
        languageName =
          LANGUAGES[code] ||
          (detected ? detected.charAt(0).toUpperCase() + detected.slice(1) : "Unknown");
      }

      res.json({ success: true, transcript, language: code, languageName });
    } catch (err) {
      handleProviderError(err, res, "Transcription");
    }
  });
});

// ---------- Gemini helper (retries when Google is busy) ----------
async function askGemini(prompt) {
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const result = await geminiModel.generateContent(prompt);
      return result.response.text().trim();
    } catch (err) {
      lastErr = err;
      const retryable = err.status === 503 || err.status === 429;
      console.error(`Gemini attempt ${attempt} failed:`, err.status || "", err.message);
      if (!retryable || attempt === 3) break;
      await new Promise((r) => setTimeout(r, attempt * 1500));
    }
  }
  throw lastErr;
}

// ---------- 3. Cleanup ----------
app.post("/api/cleanup", async (req, res) => {
  const { text, operation } = req.body || {};

  if (typeof text !== "string" || !text.trim())
    return fail(res, 400, "Text is required.");
  if (operation !== "clean")
    return fail(res, 400, "Operation must be 'clean'.");

  const prompt =
    "Clean up the following text. Remove unnecessary filler words, fix grammar " +
    "and improve punctuation. Preserve the original meaning, the original language " +
    "and the original script. Do not translate. Return ONLY the cleaned text, " +
    "with no explanations or quotes.\n\nText:\n" + text;

  try {
    const cleanedText = await askGemini(prompt);
    res.json({ success: true, originalText: text, cleanedText });
  } catch (err) {
    handleProviderError(err, res, "AI");
  }
});

// ---------- 4. Rewrite ----------
const TONES = ["professional", "casual", "friendly", "formal"];

app.post("/api/rewrite", async (req, res) => {
  const { text, tone } = req.body || {};

  if (typeof text !== "string" || !text.trim())
    return fail(res, 400, "Text is required.");
  if (typeof tone !== "string" || !tone.trim())
    return fail(res, 400, "Tone is required.");
  if (!TONES.includes(tone))
    return fail(res, 400, `Tone must be one of: ${TONES.join(", ")}.`);

  const prompt =
    `Rewrite the following text in a ${tone} tone. Keep the original meaning ` +
    "and the original language and script. Do not translate. Return ONLY the " +
    "rewritten text, with no explanations or quotes.\n\nText:\n" + text;

  try {
    const rewrittenText = await askGemini(prompt);
    res.json({ success: true, rewrittenText });
  } catch (err) {
    handleProviderError(err, res, "AI");
  }
});

// ---------- 5. Work Records + Attendance ----------   (NEW)
app.use("/api", require("./records"));                  // NEW

// ---------- 404 + error handlers ----------
app.use((req, res) => fail(res, 404, "Route not found."));

app.use((err, req, res, next) => {
  console.error(err.message);
  if (err.message === "Origin not allowed") return fail(res, 403, "Origin not allowed.");
  if (err.type === "entity.parse.failed") return fail(res, 400, "Invalid JSON body.");
  fail(res, 500, "Internal server error.");
});

// ---------- Start (only when run directly, so tests can import the app) ----------
const PORT = process.env.PORT || 5000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}
module.exports = app;