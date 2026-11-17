# Wispr Flow Hackathon – API Contract

## Project Overview
AI-powered multilingual voice-to-text and intelligent text refinement application.

## Backend Configuration
- Framework: Node.js + Express
- Local backend URL: http://localhost:5000
- Frontend URL: http://localhost:5173

## 1. Health Check

GET /api/health

Purpose:
Check whether the backend server is running.

Success Response:
{
  "success": true,
  "message": "Backend is running"
}

## 2. Audio Transcription

POST /api/transcribe

Content-Type: multipart/form-data

Request fields:
- audio: Recorded audio file (required)
- language: en / te / hi (optional)

Purpose:
Convert recorded speech into text using Groq Whisper API.

Success Response:
{
  "success": true,
  "transcript": "Hello, how are you?",
  "language": "en"
}

## 3. AI Text Cleanup

POST /api/cleanup

Content-Type: application/json

Request:
{
  "text": "umm hello how are you",
  "operation": "clean"
}

Purpose:
Remove filler words, correct grammar and improve punctuation.

Success Response:
{
  "success": true,
  "originalText": "umm hello how are you",
  "cleanedText": "Hello, how are you?"
}

## 4. AI Text Rewrite

POST /api/rewrite

Content-Type: application/json

Request:
{
  "text": "hey i need leave tomorrow",
  "tone": "professional"
}

Supported tones:
- professional
- casual
- friendly
- formal

Success Response:
{
  "success": true,
  "rewrittenText": "I would like to request leave for tomorrow."
}

## Error Response Format

{
  "success": false,
  "message": "Error description"
}

## Important Integration Rules

1. Frontend must use the exact endpoint names defined above.
2. Audio upload field name must be "audio".
3. Language field name must be "language".
4. Backend must enable CORS for the frontend.
5. API keys must remain inside backend .env.
6. Never expose API keys in frontend code.
7. Never commit .env to GitHub.

## API Providers

- Speech-to-text: Groq Whisper API
- AI cleanup and rewriting: Gemini API

## 1. Audio Upload Specifications

- Frontend must record audio using the browser MediaRecorder API.
- Audio must be sent as `multipart/form-data`.
- The uploaded file must use the field name `audio`.
- Frontend must send the actual audio file with its correct filename and MIME type.
- Backend must validate the uploaded audio file format and size.
- Frontend and backend members must agree on supported audio formats before integration.

## 2. Language Handling

Supported languages:

- English – `en`
- Telugu – `te`
- Hindi – `hi`

Rules:
- Language field is optional.
- If the user selects a language, frontend must send its corresponding language code.
- If no language is selected, backend should automatically detect the spoken language.
- Backend must return the detected or selected language in the response.

## 3. Text Cleanup Rules

For `/api/cleanup`:

- `text` is required.
- `operation` must be `clean`.
- Backend should remove unnecessary filler words.
- Backend should correct grammar and punctuation.
- Backend must return the result using `cleanedText`.

## 4. Rewrite Tone Rules

For `/api/rewrite`:

Supported tones:

- `professional`
- `casual`
- `friendly`
- `formal`

Rules:
- `text` is required.
- `tone` is required.
- Frontend must send only one of the supported tone values.
- Backend must return the rewritten content using `rewrittenText`.

## 5. Error Handling and HTTP Status Codes

Both frontend and backend must follow a consistent error response format.

Example:

```json
{
  "success": false,
  "message": "Audio file is required"
}
```

Suggested HTTP status codes:

- `200` – Request successful.
- `400` – Invalid or missing input.
- `413` – Uploaded audio file exceeds the allowed size.
- `500` – Internal server error.
- `503` – External AI service temporarily unavailable.

Frontend must display meaningful error messages instead of crashing when an API request fails.