# VoxFlow — Speak Naturally. Write Intelligently.

VoxFlow is an AI-powered multilingual voice workspace that converts speech into text and helps users improve their transcripts. It also includes audio history, work records, and attendance management.

## Features

- Voice recording with start, pause, resume, and stop controls
- AI-powered speech-to-text transcription
- Transcript cleanup and text refinement
- Transcript History
- Audio History with saved audio playback and associated transcript
- Work Records management
- Attendance management
- Docker-based application setup

## Tech Stack

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- Groq Whisper for speech transcription
- Gemini API for AI text refinement

### Deployment
- Docker
- Docker Compose
- Nginx

## Project Structure

```text
wispr-flow-hackathon/
├── backend/
│   ├── Dockerfile
│   └── ...
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── src/
│   └── ...
├── docker-compose.yml
├── .env.example
└── README.md
```

## Requirements

Install the following before running the project:

- Docker Desktop
- Git
- Groq API key
- Gemini API key

## Run with Docker

### 1. Clone the repository

```bash
git clone https://github.com/ranushasree-ctrl/wispr-flow-hackathon.git
cd wispr-flow-hackathon
```

### 2. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

Add your API keys:

```env
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Do not share or commit your `.env` file. Keep API keys private.

### 3. Start the application

```bash
docker compose up -d --build
```

### 4. Open VoxFlow

Open the application in your browser:

```text
http://localhost:3000
```

### 5. Stop the application

```bash
docker compose down
```

## Environment Variables

| Variable | Description |
|---|---|
| `GROQ_API_KEY` | API key used for speech transcription |
| `GEMINI_API_KEY` | API key used for AI text refinement |
| `GEMINI_MODEL` | Gemini model used by the backend |

## Data Storage

Audio recordings are stored in browser storage. Work records and attendance data are stored by the backend using its configured data directory and Docker volume.

## Security

- API keys must be stored in environment variables.
- Never commit `.env` files or expose API keys in frontend code.
- Use `.env.example` as a template without real credentials.

## Future Improvements

- Public cloud deployment
- More language support
- Improved export and sharing options
- Additional work-record analytics

## Team

Built for the Wispr Flow Hackathon.