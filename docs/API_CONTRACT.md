# VoxFlow – API Contract

## Project Overview

**Project Name:** VoxFlow – Speak Naturally. Write Intelligently.

AI-powered multilingual voice-to-text and intelligent text refinement application.

The application aims to support Indian languages, including all 22 languages listed in the Eighth Schedule of the Indian Constitution, along with additional regional languages such as Bhojpuri and Rajasthani.

Language support must be verified through actual speech-to-text testing. A language appearing in the frontend selector does not automatically mean that the transcription provider supports it.

## Backend Configuration

- Framework: Node.js + Express
- Local backend URL: `http://localhost:5000`
- Frontend URL: `http://localhost:5173`
- Frontend development may also use port `5174`.
- Speech-to-text provider: Groq Whisper API
- AI text refinement provider: Gemini API

---

## 1. Health Check

**GET `/api/health`**

Purpose:

Check whether the backend server is running.

Success Response:

```json
{
  "success": true,
  "message": "Backend is running"
}
```

---

## 2. Audio Transcription

**POST `/api/transcribe`**

Content-Type: `multipart/form-data`

### Request Fields

| Field | Type | Required | Description |
|---|---|---|---|
| audio | File | Yes | Recorded audio file |
| language | String | No | Selected application language code |

Example:

```text
audio: voxflow-recording.webm
language: te
```

If the user selects Auto Detect, the frontend must omit the `language` field.

### Purpose

Convert recorded speech into text using the Groq Whisper API.

### Success Response

```json
{
  "success": true,
  "transcript": "Hello, how are you?",
  "language": "en",
  "languageName": "English"
}
```

### Language Handling

The application must provide a language selector containing the following languages.

#### A. India's 22 Scheduled Languages

| # | Language | Application Code |
|---|---|---|
| 1 | Assamese | as |
| 2 | Bengali | bn |
| 3 | Bodo | brx |
| 4 | Dogri | doi |
| 5 | Gujarati | gu |
| 6 | Hindi | hi |
| 7 | Kannada | kn |
| 8 | Kashmiri | ks |
| 9 | Konkani | kok |
| 10 | Maithili | mai |
| 11 | Malayalam | ml |
| 12 | Manipuri (Meitei) | mni |
| 13 | Marathi | mr |
| 14 | Nepali | ne |
| 15 | Odia | or |
| 16 | Punjabi | pa |
| 17 | Sanskrit | sa |
| 18 | Santali | sat |
| 19 | Sindhi | sd |
| 20 | Tamil | ta |
| 21 | Telugu | te |
| 22 | Urdu | ur |

#### B. Additional Regional Languages

| Language | Application Code |
|---|---|
| Bhojpuri | bho |
| Rajasthani | rjs |

#### C. Verified Provider Language Hints

The backend must maintain a separate provider-language mapping.

The following Indian language hints are listed in the current Groq SDK language type:

- Assamese – `as`
- Bengali – `bn`
- Gujarati – `gu`
- Hindi – `hi`
- Kannada – `kn`
- Malayalam – `ml`
- Marathi – `mr`
- Nepali – `ne`
- Punjabi – `pa`
- Sanskrit – `sa`
- Sindhi – `sd`
- Tamil – `ta`
- Telugu – `te`
- Urdu – `ur`

English – `en` is also supported.

Only send a language hint to Groq when its provider compatibility has been verified.

For application languages without a verified provider hint:

1. Do not send an unsupported language code to Groq.
2. Attempt automatic language detection where appropriate.
3. Treat the language as experimental until actual transcription tests confirm support.
4. Do not claim guaranteed transcription accuracy.
5. Return a meaningful error if reliable transcription cannot be provided.

### Language Handling Rules

1. Auto Detect must be available.
2. Language selection must be available before recording.
3. The frontend must send the selected application language code.
4. The backend must validate the selected code.
5. The backend must map application codes to verified provider codes.
6. Unsupported provider hints must not be sent to Groq.
7. Automatic language detection must be used when no language is selected.
8. The backend must return the detected or selected language.
9. The response must include both `language` and `languageName`.
10. Transcription must preserve the spoken language instead of automatically translating everything into English.

---

## 3. AI Text Cleanup

**POST `/api/cleanup`**

Content-Type: `application/json`

### Request

```json
{
  "text": "umm hello how are you",
  "operation": "clean"
}
```

### Purpose

Remove unnecessary filler words, correct grammar and improve punctuation while preserving the original meaning.

### Success Response

```json
{
  "success": true,
  "originalText": "umm hello how are you",
  "cleanedText": "Hello, how are you?"
}
```

### Rules

- `text` is required.
- `operation` must be `clean`.
- The backend must preserve the original meaning.
- The backend should preserve the original language and script.
- The backend should remove unnecessary filler words.
- The backend should correct grammar and punctuation.
- The backend must return the result using `cleanedText`.

---

## 4. AI Text Rewrite

**POST `/api/rewrite`**

Content-Type: `application/json`

### Request

```json
{
  "text": "hey i need leave tomorrow",
  "tone": "professional"
}
```

### Supported Tones

- professional
- casual
- friendly
- formal

### Purpose

Rewrite the user's text in the selected tone without changing its original meaning.

### Success Response

```json
{
  "success": true,
  "rewrittenText": "I would like to request leave for tomorrow."
}
```

### Rules

- `text` is required.
- `tone` is required.
- Frontend must send only one supported tone.
- Backend must validate the tone.
- Backend must return the rewritten content using `rewrittenText`.
- The original language should be preserved unless translation is explicitly requested.

---

## 5. Error Response Format

All backend endpoints must use a consistent error response.

```json
{
  "success": false,
  "message": "Meaningful error description"
}
```

### Suggested HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 400 | Invalid or missing input |
| 413 | Uploaded audio exceeds the allowed size |
| 415 | Unsupported audio format |
| 429 | API rate limit exceeded |
| 500 | Internal server error |
| 503 | External AI service temporarily unavailable |

Frontend must display meaningful error messages instead of crashing.

---

## 6. Audio Upload Specifications

- Frontend must use the browser MediaRecorder API.
- Audio must be uploaded using `multipart/form-data`.
- The file field name must be `audio`.
- The frontend must send the actual audio file.
- The filename and MIME type must match the recorded audio.
- Backend must validate file type and size.
- Frontend and backend must agree on accepted formats.
- Backend must reject invalid or empty audio files.
- Backend must handle transcription failures gracefully.

---

## 7. Security Requirements

1. API keys must remain inside the backend `.env`.
2. Never expose Groq or Gemini API keys in frontend code.
3. Never commit `.env` to GitHub.
4. Use `.env.example` with placeholder values.
5. Validate incoming requests.
6. Restrict CORS to approved frontend origins.
7. Do not expose sensitive provider error details to users.

---

## 8. API Providers

| Functionality | Provider |
|---|---|
| Speech-to-text | Groq Whisper |
| AI cleanup | Gemini API |
| AI rewriting | Gemini API |

Preferred transcription model: `whisper-large-v3`.

The selected model and language capabilities must be verified against the current provider documentation.

---

## 9. Integration Requirements

### Frontend Responsibilities

- Display the supported language selector.
- Provide Auto Detect.
- Send the selected application language code.
- Send audio using the `audio` multipart field.
- Display transcription results.
- Display meaningful API errors.
- Support cleanup and rewriting.
- Preserve the user's selected language.

### Backend Responsibilities

- Implement all endpoints exactly as defined.
- Validate audio and request data.
- Maintain application-to-provider language mapping.
- Use verified language hints only.
- Handle automatic language detection.
- Integrate Groq and Gemini securely.
- Return consistent JSON responses.
- Handle unsupported languages and provider failures.

### Important Integration Rule

Both frontend and backend members must follow this document.

Any change to endpoint names, request fields, response fields, or language codes must be communicated to both members before implementation.
