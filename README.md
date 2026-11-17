# Wispr Flow Hackathon

An AI-powered multilingual voice-to-text and intelligent text refinement application.

## Project Objective

Build an application that converts spoken language into text and improves the generated transcript using AI.

## Core Features

- Voice recording through microphone.
- Speech-to-text transcription.
- English and Telugu language support.
- AI-powered grammar correction.
- Filler-word removal.
- Text rewriting with different tones.
- Editable transcripts.
- Copy and download functionality.
- Transcription history.

## Technology Stack

### Frontend
- React
- Vite
- JavaScript
- Lucide React

### Backend
- Node.js
- Express.js
- Groq Whisper API
- Google Gemini API
- Multer

## Project Structure

```text
wispr-flow-hackathon/
├── frontend/
├── backend/
│   └── .env.example
├── docs/
│   ├── API_CONTRACT.md
│   └── BACKEND_SETUP.md
├── .gitignore
└── README.md
```

## Team Responsibilities

### Member 1 – Frontend
- UI/UX development.
- Dashboard and recording interface.
- Audio recording.
- Transcript editor.
- AI cleanup interface.
- History management.
- Frontend/backend integration.

### Member 2 – Backend
- Express server setup.
- Audio upload handling.
- Groq Whisper integration.
- Gemini AI integration.
- Transcription API.
- Text cleanup and rewrite APIs.
- Backend testing.

## Local Development

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: http://localhost:5173

### Backend

```bash
cd backend
npm install
npm run dev
```

Backend URL: http://localhost:5000

Configure backend API keys in `backend/.env`.

Never upload actual API keys to GitHub.

## Documentation

- `docs/API_CONTRACT.md` – Frontend/backend API communication.
- `docs/BACKEND_SETUP.md` – Backend development instructions.

## Project Status

Development in progress.