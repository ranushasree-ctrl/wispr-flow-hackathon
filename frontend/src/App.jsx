import { useEffect, useRef, useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import RecordingWorkspace from './components/RecordingWorkspace';
import TranscriptWorkspace from './components/TranscriptWorkspace';
import { transcribeAudio } from './services/api';
import './App.css';
import HistoryWorkspace from './components/HistoryWorkspace';
import {
  saveAudioRecording,
  getAudioRecordings,
  deleteAudioRecording,
} from './utils/audioStorage';
import AudioHistory from './components/AudioHistory';
import WorkRecordWorkspace from './components/WorkRecordWorkspace';
import AttendanceWorkspace from './components/AttendanceWorkspace';
const STORAGE_KEY = 'voxflow_transcripts';

function App() {
  const [recording, setRecording] = useState(null);

  const [transcript, setTranscript] = useState(() => {
    try {
      const stored = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || '[]'
      );

      return stored[0]?.text || '';
    } catch {
      return '';
    }
  });
const [latestAudioId, setLatestAudioId] = useState(null);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcriptionError, setTranscriptionError] = useState('');

  const [activeTranscriptId, setActiveTranscriptId] = useState(() => {
    try {
      const stored = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || '[]'
      );

      return stored[0]?.id || null;
    } catch {
      return null;
    }
  });

  const activeTranscriptIdRef = useRef(activeTranscriptId);

  const [savedTranscripts, setSavedTranscripts] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Unable to load saved transcripts:', error);
      return [];
    }
  });

  const [audioRecordings, setAudioRecordings] = useState([]);

  // Load audio history from IndexedDB.
  useEffect(() => {
    const loadAudioHistory = async () => {
      try {
        const recordings = await getAudioRecordings();
        setAudioRecordings(recordings);
      } catch (error) {
        console.error('Unable to load audio history:', error);
      }
    };

    loadAudioHistory();
  }, []);

  // Save transcript history to LocalStorage.
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(savedTranscripts)
      );
    } catch (error) {
      console.error('Unable to save transcripts:', error);
    }
  }, [savedTranscripts]);

  // Automatically save transcript whenever its text changes.
  useEffect(() => {
    const trimmedText = transcript.trim();

    if (!trimmedText) return;

    const now = new Date().toISOString();

    const id =
      activeTranscriptIdRef.current ||
      (typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`);

    activeTranscriptIdRef.current = id;
    setActiveTranscriptId(id);

    setSavedTranscripts((previous) => {
      const exists = previous.some((item) => item.id === id);

      if (exists) {
        return previous.map((item) =>
          item.id === id
            ? {
                ...item,
                text: transcript,
                updatedAt: now,
              }
            : item
        );
      }

      const newTranscript = {
        id,
        title: `Transcript ${new Date().toLocaleString()}`,
        text: transcript,
        createdAt: now,
        updatedAt: now,
      };

      return [newTranscript, ...previous];
    });
  }, [transcript]);

  // Open a saved transcript from history.
  const handleOpenTranscript = (item) => {
    activeTranscriptIdRef.current = item.id;
    setActiveTranscriptId(item.id);

    setTranscript(item.text);
    setTranscriptionError('');

    document.getElementById('transcripts')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  // Delete a saved audio recording.
  const handleDeleteAudio = async (id) => {
    try {
      await deleteAudioRecording(id);

      setAudioRecordings((previous) =>
        previous.filter((recording) => recording.id !== id)
      );
    } catch (error) {
      console.error('Unable to delete audio recording:', error);
    }
  };

  // Rename a saved transcript.
  const handleRenameTranscript = (id, newTitle) => {
    setSavedTranscripts((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              title: newTitle,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
  };

  // Delete a saved transcript.
  const handleDeleteTranscript = (id) => {
    setSavedTranscripts((previous) =>
      previous.filter((item) => item.id !== id)
    );

    // Clear the editor if the deleted transcript is currently open.
    if (activeTranscriptIdRef.current === id) {
      activeTranscriptIdRef.current = null;
      setActiveTranscriptId(null);
      setTranscript('');
      setTranscriptionError('');
    }
  };

  // Handle completed audio recording and transcribe it.
  const handleRecordingComplete = async (audioData) => {
    setRecording(audioData);

    // Start a new transcript.
    activeTranscriptIdRef.current = null;
    setActiveTranscriptId(null);

    setTranscript('');
    setTranscriptionError('');
    setIsTranscribing(true);

    // Save actual audio recording to IndexedDB.
    const audioId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`;
        setLatestAudioId(audioId);

    const savedAudio = {
      id: audioId,
      blob: audioData.blob,
      language: audioData.language,
      mimeType: audioData.mimeType,
      title: `Recording ${new Date().toLocaleString()}`,
      createdAt: new Date().toISOString(),
    };

    try {
      await saveAudioRecording(savedAudio);

      setAudioRecordings((previous) => [
        savedAudio,
        ...previous,
      ]);

      console.log('Audio recording saved successfully!');
    } catch (error) {
      console.error('Unable to save audio recording:', error);
    }

    // Transcribe audio.
    try {
      const result = await transcribeAudio({
        blob: audioData.blob,
        language: audioData.language,
      });

      setTranscript(result.transcript);

      // Save transcript with the same audio recording.
      const updatedAudio = {
        ...savedAudio,
        transcript: result.transcript,
      };

      try {
        await saveAudioRecording(updatedAudio);

       setAudioRecordings((previous) => {
  const exists = previous.some(
    (recording) => recording.id === audioId
  );

  if (exists) {
    return previous.map((recording) =>
      recording.id === audioId
        ? updatedAudio
        : recording
    );
  }

  return [updatedAudio, ...previous];
});
        console.log('Recording transcript saved!');
      } catch (saveError) {
        console.error(
          'Unable to save recording transcript:',
          saveError
        );
      }
    } catch (error) {
      console.error('Transcription error:', error);

      setTranscriptionError(
        error.message || 'Transcription failed. Please try again.'
      );
    } finally {
      setIsTranscribing(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="app-main">
        <Header />

        <div id="dashboard" className="dashboard-content">
          <RecordingWorkspace
            onRecordingComplete={handleRecordingComplete}
          />
<WorkRecordWorkspace
  transcript={transcript}
  audioId={latestAudioId}
/>
<AttendanceWorkspace />
          {isTranscribing && (
            <div className="transcription-status" role="status">
              <p>Transcribing your audio... Please wait.</p>
            </div>
          )}

          {transcriptionError && (
            <div className="transcription-error" role="alert">
              {transcriptionError}
            </div>
          )}

          {recording &&
            transcript &&
            !isTranscribing &&
            !transcriptionError && (
              <div className="transcription-success" role="status">
                Transcription completed successfully!
              </div>
            )}

          <TranscriptWorkspace
            transcript={transcript}
            onTranscriptChange={setTranscript}
          />

          <HistoryWorkspace
            transcripts={savedTranscripts}
            onOpenTranscript={handleOpenTranscript}
            onRenameTranscript={handleRenameTranscript}
            onDeleteTranscript={handleDeleteTranscript}
          />

          <AudioHistory
            recordings={audioRecordings}
            onDelete={handleDeleteAudio}
          />
<section id="settings" className="settings-section">
  <h2>Settings</h2>
  <p>VoxFlow workspace settings</p>

  <div className="settings-card">
    <h3>Workspace</h3>
    <p>Personal Workspace</p>
  </div>

  <div className="settings-card">
    <h3>Audio & Transcription</h3>
    <p>
      Choose your preferred language from the recording
      workspace before recording.
    </p>
  </div>

  <div className="settings-card">
    <h3>Storage</h3>
    <p>
      Your saved transcripts are stored in this browser.
      Audio recordings are saved locally in browser storage.
    </p>
  </div>
</section>
<section id="help" className="settings-section">
  <h2>Help & Support</h2>
  <p>Need help using VoxFlow?</p>

  <div className="settings-card">
    <h3>Recording</h3>
    <p>
      Click the record button to start recording.
      Stop the recording to generate your transcript.
    </p>
  </div>

  <div className="settings-card">
    <h3>Transcripts</h3>
    <p>
      Your saved transcripts are available in Transcript History.
    </p>
  </div>

  <div className="settings-card">
    <h3>Audio History</h3>
    <p>
      You can play or delete your saved audio recordings
      from Audio History.
    </p>
  </div>
</section>
          <footer className="dashboard-footer">
            <span>© 2026 VoxFlow</span>
            <span>Speak Naturally. Write Intelligently.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;