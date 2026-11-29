# Wispr Flow Hackathon

An AI-powered multilingual voice-to-text and intelligent text refinement application.

## Project Objective

Build an application that converts spoken language into text and improves the generated transcript using AI. The application also helps users manage voice recordings, work records, and attendance.

## Core Features

- Voice recording through the microphone.
- Speech-to-text transcription.
- English and Telugu language support.
- AI-powered grammar correction.
- Filler-word removal.
- Text rewriting with different tones.
- Editable transcripts.
- Copy and download functionality.
- Audio History with playable recordings and matching transcripts.
- Work Records to save and manage work-related information.
- Attendance recording and history.
- Settings and Help/Support sections.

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
- Audio History.
- Work Records and Attendance interface.
- Settings and Help interface.
- Frontend/backend integration.

### Member 2 – Backend

- Express server setup.
- Audio upload handling.
- Groq Whisper integration.
- Gemini AI integration.
- Transcription API.
- Text cleanup and rewrite APIs.
- Work Records and Attendance API support.
- Backend testing.

## Local Development

### Frontend

Open a terminal and run:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend URL shown in the terminal. Vite may use a different port if the default port is already occupied.

### Backend

Open another terminal and run:

```bash
cd backend
npm install
npm start
```

Backend URL:

```text
http://localhost:5000
```

## Backend Configuration

Configure the required API keys in:

```text
backend/.env
```

Use `backend/.env.example` as a reference.

Never upload actual API keys or the `.env` file to GitHub.

## Testing

To run backend tests:

```bash
cd backend
npm test
```

To build the frontend for production:

```bash
cd frontend
npm run build
```

## Documentation

- `docs/API_CONTRACT.md` – Frontend and backend API communication.
- `docs/BACKEND_SETUP.md` – Backend setup and development instructions.

## Project Status

Core features have been implemented and locally tested.

The project is prepared for local demonstration. Production deployment and future improvements can be completed separately.