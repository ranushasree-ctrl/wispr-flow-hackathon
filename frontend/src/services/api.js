const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

// Common JSON API handler
const postJson = async (endpoint, body) => {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(
      'Unable to connect to the server. Please try again later.'
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error('Invalid response received from the backend.');
  }

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || 'Something went wrong. Please try again.'
    );
  }

  return data;
};

// 1. Audio Transcription
export const transcribeAudio = async ({ blob, language }) => {
  if (!blob || blob.size === 0) {
    throw new Error('No audio recording found. Please record again.');
  }

  const formData = new FormData();
  const mimeType = blob.type || 'audio/webm';

  const extension = mimeType.includes('webm')
    ? 'webm'
    : mimeType.includes('ogg')
      ? 'ogg'
      : mimeType.includes('mp4')
        ? 'mp4'
        : mimeType.includes('wav')
          ? 'wav'
          : mimeType.includes('mpeg') || mimeType.includes('mp3')
            ? 'mp3'
            : 'webm';

  formData.append('audio', blob, `recording.${extension}`);

  if (language && language !== 'auto') {
    formData.append('language', language);
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api/transcribe`, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new Error(
      'Unable to connect to the server. Please try again later.'
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error('Invalid response received from the backend.');
  }

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || 'Transcription failed. Please try again.'
    );
  }

  if (!data.transcript) {
    throw new Error('The backend returned an empty transcript.');
  }

  return data;
};

// 2. AI Cleanup
export const cleanTranscript = async ({ text }) => {
  if (!text || !text.trim()) {
    throw new Error('Please enter some text before using AI Cleanup.');
  }

  const data = await postJson('/api/cleanup', {
    text,
    operation: 'clean',
  });

  if (!data.cleanedText) {
    throw new Error('AI Cleanup returned an empty result.');
  }

  return data;
};

// 3. AI Rewrite
export const rewriteTranscript = async ({ text, tone }) => {
  if (!text || !text.trim()) {
    throw new Error('Please enter some text before rewriting.');
  }

  const allowedTones = [
    'professional',
    'casual',
    'friendly',
    'formal',
  ];

  if (!allowedTones.includes(tone)) {
    throw new Error('Please select a valid writing tone.');
  }

  const data = await postJson('/api/rewrite', {
    text,
    tone,
  });

  if (!data.rewrittenText) {
    throw new Error('AI Rewrite returned an empty result.');
  }

  return data;
};
// 4. Save Work Record to backend
export const saveWorkRecord = async (record) => {
  return await postJson('/api/work-records', record);
};

// 5. Get Work Records from backend
export const getWorkRecords = async (workerName = '') => {
  const query = workerName
    ? `?workerName=${encodeURIComponent(workerName)}`
    : '';

  let response;

  try {
    response = await fetch(
      `${API_BASE_URL}/api/work-records${query}`
    );
  } catch {
    throw new Error(
      'Unable to connect to the server. Please try again later.'
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error('Invalid response received from the backend.');
  }

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || 'Unable to load work records.'
    );
  }

  return data.records || [];
};

// 6. Save Attendance to backend
export const saveAttendance = async (entry) => {
  return await postJson('/api/attendance', entry);
};

// 7. Get Attendance from backend
export const getAttendance = async ({
  workerName = '',
  date = '',
} = {}) => {
  const params = new URLSearchParams();

  if (workerName) params.set('workerName', workerName);
  if (date) params.set('date', date);

  const query = params.toString() ? `?${params.toString()}` : '';

  let response;

  try {
    response = await fetch(
      `${API_BASE_URL}/api/attendance${query}`
    );
  } catch {
    throw new Error(
      'Unable to connect to the server. Please try again later.'
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error('Invalid response received from the backend.');
  }

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || 'Unable to load attendance.'
    );
  }

  return data.entries || [];
};