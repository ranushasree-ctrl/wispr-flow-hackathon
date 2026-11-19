# VoxFlow Backend Setup

Node.js + Express backend for VoxFlow. Speech-to-text uses the Groq Whisper API. Text cleanup and rewriting use the Gemini API. All endpoints follow `docs/API_CONTRACT.md`.

## Requirements

- Node.js 20 or newer
- A Groq API key (console.groq.com)
- A Gemini API key (aistudio.google.com)

## 1. Install

```bash
cd backend
npm install
```

## 2. Configure environment

Copy the example file and fill in your own keys:

```bash
copy .env.example .env      # Windows
cp .env.example .env        # macOS / Linux
```

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port. Default `5000`. |
| `GROQ_API_KEY` | Yes | Groq key for transcription. |
| `GEMINI_API_KEY` | Yes | Gemini key for cleanup and rewrite. |
| `GEMINI_MODEL` | No | Gemini model. Default `gemini-3.5-flash-lite`. |
| `FRONTEND_ORIGINS` | No | Extra allowed CORS origins, comma separated (for a deployed frontend). |
| `DEBUG_ERRORS` | No | Set `true` only while testing, to see real provider errors. Never in production. |

`http://localhost:5173` and `http://localhost:5174` are always allowed by CORS.

Never commit `.env`. It is listed in `.gitignore`.

## 3. Start the server

```bash
npm start        # production
npm run dev      # auto-restart with nodemon
```

You should see `Server running on port 5000`. Check `http://localhost:5000/api/health`.

## 4. Endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Server status |
| POST | `/api/transcribe` | Audio to text (`multipart/form-data`, field `audio`, optional `language`) |
| POST | `/api/cleanup` | Clean filler words and grammar (`{ text, operation: "clean" }`) |
| POST | `/api/rewrite` | Rewrite in a tone (`{ text, tone }`) |

Supported tones: `professional`, `casual`, `friendly`, `formal`.

Errors always use this shape:

```json
{ "success": false, "message": "Meaningful error description" }
```

Status codes: 400 invalid input, 413 audio too large (limit 25 MB), 415 unsupported audio format, 429 rate limit, 500 server error, 503 AI service unavailable.

## 5. Language handling

- Omit `language` for Auto Detect.
- Only verified Groq language hints are sent: en, as, bn, gu, hi, kn, ml, mr, ne, pa, sa, sd, ta, te, ur.
- Other application languages (for example Bodo, Bhojpuri) fall back to automatic detection and are experimental.

## 6. Tests

```bash
npm test
```

Runs endpoint tests for health, validation (empty text, invalid tone, invalid language, empty audio, wrong file type) and real Gemini calls. The real calls are skipped when `GEMINI_API_KEY` is not set.

Transcription with real speech was verified manually for English, Hindi and Telugu, with and without Auto Detect.

## 7. Troubleshooting

| Problem | Fix |
|---|---|
| `API_KEY_INVALID` | Create a new Gemini key and update `.env`. |
| Gemini `404` model not found | Set `GEMINI_MODEL` to a model your key supports. |
| Gemini `503` high demand | Temporary. The server retries 3 times. Try again shortly. |
| `Unsupported audio format` | Send webm, ogg, mp4, mp3, wav, m4a or flac. |
| Changes to `.env` ignored | Restart the server. `.env` is read only at startup. |