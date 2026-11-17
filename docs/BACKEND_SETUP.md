# Wispr Flow Hackathon – Backend Setup Guide

## 1. Backend Developer Responsibilities

Member 2 is responsible for developing and testing the complete backend.

### Technology Stack
- Node.js
- Express.js
- Groq Whisper API – Speech-to-text
- Google Gemini API – AI text cleanup and rewriting
- Multer – Audio file uploads
- dotenv – Environment variables
- cors – Frontend/backend communication

## 2. Backend Folder Structure

Create the following structure inside the backend folder:

backend/
- src/
  - routes/
    - transcriptionRoutes.js
    - textRoutes.js
  - controllers/
    - transcriptionController.js
    - textController.js
  - services/
    - groqService.js
    - geminiService.js
  - middleware/
    - uploadMiddleware.js
  - app.js
  - server.js
- .env
- .env.example
- package.json

## 3. Installation

Inside the backend directory, initialize the Node.js project and install:

npm init -y

npm install express cors dotenv multer

npm install groq-sdk @google/generative-ai

npm install --save-dev nodemon

Configure package.json scripts:

"scripts": {
  "dev": "nodemon src/server.js",
  "start": "node src/server.js"
}

## 4. Environment Variables

Create a .env file inside backend:

PORT=5000
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key

IMPORTANT:
- Never upload .env to GitHub.
- Never expose API keys in frontend code.
- Commit only .env.example with placeholder values.

## 5. Required API Endpoints

Implement the following endpoints exactly as defined in docs/API_CONTRACT.md:

1. GET /api/health
2. POST /api/transcribe
3. POST /api/cleanup
4. POST /api/rewrite

Do not independently change endpoint names or request/response field names.

## 6. Speech-to-Text Requirements

Use Groq Whisper API.

Requirements:
- Accept recorded audio through multipart/form-data.
- Audio field name: audio.
- Language field name: language.
- Support English and Telugu first.
- Hindi is optional.
- Return the transcribed text.
- Handle invalid audio, unsupported formats, oversized files and API failures.

## 7. AI Text Processing Requirements

Use Google Gemini API.

Implement:
- Grammar correction.
- Filler-word removal.
- Punctuation improvement.
- Sentence formatting.
- Professional rewriting.
- Casual rewriting.
- Friendly rewriting.
- Formal rewriting.

Preserve the original meaning of the user's speech.

## 8. Backend Testing Checklist

Before handing over the backend:

- [ ] Server starts successfully on port 5000.
- [ ] GET /api/health works.
- [ ] Audio upload works.
- [ ] English transcription works.
- [ ] Telugu transcription works.
- [ ] AI cleanup works.
- [ ] Professional rewrite works.
- [ ] Other supported tones work.
- [ ] Invalid requests return readable errors.
- [ ] CORS allows the frontend origin.
- [ ] API keys are not exposed or committed.

## 9. Frontend Integration

Frontend runs at:

http://localhost:5173

Backend runs at:

http://localhost:5000

Frontend will communicate with the backend through the agreed API endpoints.

Use the API contract in:

docs/API_CONTRACT.md

## 10. Important Collaboration Rules

1. Work only inside the backend folder.
2. Do not modify frontend files without coordinating with Member 1.
3. Follow the agreed API contract.
4. Test all endpoints before requesting integration.
5. Push backend changes to the member2-backend branch.
6. Never commit API keys or the .env file.