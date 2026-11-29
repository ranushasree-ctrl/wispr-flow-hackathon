import { useEffect, useRef, useState } from 'react';
import {
  Mic,
  AudioWaveform,
  Sparkles,
  ChevronDown,
  Globe2,
  ShieldCheck,
  Pause,
  Play,
  Square,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

function RecordingWorkspace({ onRecordingComplete }) {
  const [language, setLanguage] = useState('auto');
  const [status, setStatus] = useState('idle');
  const [elapsedTime, setElapsedTime] = useState(0);
  const [audioUrl, setAudioUrl] = useState('');
  const [audioBlob, setAudioBlob] = useState(null);
  const [error, setError] = useState('');

  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const elapsedRef = useRef(0);
  const segmentStartRef = useRef(null);
  const audioUrlRef = useRef('');
    // Live audio waveform analysis
  const [audioLevel, setAudioLevel] = useState(0);

  const audioContextRef = useRef(null);
  const audioSourceRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);
  const audioDataRef = useRef(null);

  const isRecording = status === 'recording';
  const isPaused = status === 'paused';
    // Start analysing live microphone audio
  const startAudioAnalysis = () => {
    if (!analyserRef.current || !audioDataRef.current) return;

    const analyser = analyserRef.current;
    const data = audioDataRef.current;

    const updateWaveform = () => {
      analyser.getByteTimeDomainData(data);

      let sum = 0;

      for (let i = 0; i < data.length; i++) {
        const sample = (data[i] - 128) / 128;
        sum += sample * sample;
      }

      const rms = Math.sqrt(sum / data.length);
      const level = Math.min(1, rms * 3.5);

      setAudioLevel(level);

      animationFrameRef.current =
        requestAnimationFrame(updateWaveform);
    };

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    updateWaveform();
  };
  // Pause waveform updates without closing the audio analyser
  const pauseAudioAnalysis = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    setAudioLevel(0);
  };
  // Stop analysing microphone audio
  const stopAudioAnalysis = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    setAudioLevel(0);

    if (audioSourceRef.current) {
      audioSourceRef.current.disconnect();
      audioSourceRef.current = null;
    }

    if (analyserRef.current) {
      analyserRef.current.disconnect();
      analyserRef.current = null;
    }

    if (audioContextRef.current) {
      const context = audioContextRef.current;
      audioContextRef.current = null;

      if (context.state !== 'closed') {
        context.close().catch(() => {});
      }
    }

    audioDataRef.current = null;
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(
      remainingSeconds
    ).padStart(2, '0')}`;
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startTimer = () => {
    segmentStartRef.current = Date.now();

    timerRef.current = setInterval(() => {
      const currentSegment = Math.floor(
        (Date.now() - segmentStartRef.current) / 1000
      );

      setElapsedTime(
        Math.floor(elapsedRef.current / 1000) + currentSegment
      );
    }, 250);
  };

     const releaseMicrophone = () => {
    pauseAudioAnalysis();

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };
  const clearPreviousAudio = () => {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = '';
    }

    setAudioUrl('');
    setAudioBlob(null);
  };

  const startRecording = async () => {
    setError('');

    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setError(
        'Your browser does not support audio recording. Please use an updated Chrome or Edge browser.'
      );
      return;
    }

    try {
      clearPreviousAudio();
      setElapsedTime(0);
      elapsedRef.current = 0;
      chunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      streamRef.current = stream;
      // Connect microphone to live audio analyser
try {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (AudioContextClass) {
    const audioContext = new AudioContextClass();
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(stream);

    analyser.fftSize = 256;

    source.connect(analyser);

    audioContextRef.current = audioContext;
    audioSourceRef.current = source;
    analyserRef.current = analyser;
    audioDataRef.current = new Uint8Array(analyser.frequencyBinCount);

    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }

    startAudioAnalysis();
  }
} catch (analysisError) {
  console.warn('Live waveform analysis unavailable:', analysisError);
}

      const supportedTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/ogg;codecs=opus',
        'audio/mp4',
      ];

      const mimeType = supportedTypes.find((type) =>
        MediaRecorder.isTypeSupported(type)
      );

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        stopTimer();

        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });

        releaseMicrophone();

        if (blob.size === 0) {
          setStatus('idle');
          setError('No audio was captured. Please try recording again.');
          return;
        }

        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;

        setAudioBlob(blob);
        setAudioUrl(url);
        setStatus('recorded');

        onRecordingComplete?.({
          blob,
          language,
          mimeType: blob.type,
        });
      };

      recorder.onerror = () => {
        stopTimer();
        releaseMicrophone();
        setStatus('idle');
        setError('A recording error occurred. Please try again.');
      };

      recorder.start(1000);

      startTimer();
      setStatus('recording');
    } catch (err) {
      releaseMicrophone();
      setStatus('idle');

      if (
        err.name === 'NotAllowedError' ||
        err.name === 'PermissionDeniedError'
      ) {
        setError(
          'Microphone permission was denied. Allow microphone access in your browser settings.'
        );
      } else if (err.name === 'NotFoundError') {
        setError(
          'No microphone was found. Connect a microphone and try again.'
        );
      } else if (err.name === 'NotReadableError') {
        setError(
          'Your microphone is being used by another application. Close it and try again.'
        );
      } else {
        setError(
          'Unable to access your microphone. Please check your device and try again.'
        );
      }
    }
  };

    const pauseRecording = () => {
    const recorder = recorderRef.current;

    if (recorder?.state === 'recording') {
      elapsedRef.current += Date.now() - segmentStartRef.current;
      stopTimer();

      recorder.pause();
      stopAudioAnalysis();

      setElapsedTime(Math.floor(elapsedRef.current / 1000));
      setStatus('paused');
    }
  };

  const resumeRecording = () => {
    const recorder = recorderRef.current;

    if (recorder?.state === 'paused') {
      recorder.resume();
      startAudioAnalysis();

      startTimer();
      setStatus('recording');
    }
  };

  const stopRecording = () => {
    const recorder = recorderRef.current;

    if (recorder && recorder.state !== 'inactive') {
      if (recorder.state === 'recording') {
        elapsedRef.current += Date.now() - segmentStartRef.current;
      }

      stopTimer();
      setElapsedTime(Math.floor(elapsedRef.current / 1000));
      setStatus('processing');
      recorder.stop();
    }
  };

  const resetRecording = () => {
    clearPreviousAudio();
    setElapsedTime(0);
    elapsedRef.current = 0;
    setError('');
    setStatus('idle');
  };

    useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      const recorder = recorderRef.current;

      if (recorder && recorder.state !== 'inactive') {
        recorder.onstop = null;
        recorder.stop();
      }

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }

      audioSourceRef.current?.disconnect();
      analyserRef.current?.disconnect();

      if (
        audioContextRef.current &&
        audioContextRef.current.state !== 'closed'
      ) {
        audioContextRef.current.close().catch(() => {});
      }

      audioContextRef.current = null;
      audioSourceRef.current = null;
      analyserRef.current = null;
      audioDataRef.current = null;

      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;

      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = '';
      }
    };
  }, []);

  const statusLabel = {
    idle: 'Ready to record',
    recording: 'Recording in progress',
    paused: 'Recording paused',
    processing: 'Saving recording',
    recorded: 'Recording completed',
  };

  return (
    <section className="recording-workspace">
      <div className="workspace-heading">
        <div>
          <div className="section-eyebrow">
            <Sparkles size={15} />
            AI-POWERED VOICE STUDIO
          </div>

          <h2>Turn your voice into words.</h2>

          <p>
            Speak naturally. Let AI take care of the rest.
          </p>
        </div>

        <div className="live-status">
          <span className="status-dot"></span>
          {statusLabel[status]}
        </div>
      </div>

      <div className="recording-card">
        <div className="recording-card-top">
          <div className="recording-label">
            <div className="recording-label-icon">
              <AudioWaveform size={19} />
            </div>

            <div>
              <strong>Voice recording</strong>
              <span>Your personal transcription studio</span>
            </div>
          </div>

          <div className="language-selector">
            <Globe2 size={17} />

            <select
  value={language}
  onChange={(event) => setLanguage(event.target.value)}
  disabled={isRecording || isPaused || status === 'processing'}
  aria-label="Select transcription language"
>
  <option value="auto">Auto Detect</option>

  <optgroup label="Scheduled Indian Languages">
    <option value="as">Assamese</option>
    <option value="bn">Bengali</option>
    <option value="brx">Bodo</option>
    <option value="doi">Dogri</option>
    <option value="gu">Gujarati</option>
    <option value="hi">Hindi</option>
    <option value="kn">Kannada</option>
    <option value="ks">Kashmiri</option>
    <option value="kok">Konkani</option>
    <option value="mai">Maithili</option>
    <option value="ml">Malayalam</option>
    <option value="mni">Manipuri (Meitei)</option>
    <option value="mr">Marathi</option>
    <option value="ne">Nepali</option>
    <option value="or">Odia</option>
    <option value="pa">Punjabi</option>
    <option value="sa">Sanskrit</option>
    <option value="sat">Santali</option>
    <option value="sd">Sindhi</option>
    <option value="ta">Tamil</option>
    <option value="te">Telugu</option>
    <option value="ur">Urdu</option>
  </optgroup>

  <optgroup label="Additional Regional Languages">
    <option value="bho">Bhojpuri</option>
    <option value="rjs">Rajasthani</option>
  </optgroup>
</select>

            <ChevronDown size={15} />
          </div>
        </div>

        <div className="microphone-area">
          <div
            className={`waveform-decoration ${
              isRecording ? 'waveform-active' : ''
            }`}
          >
            {Array.from({ length: 35 }, (_, index) => {
  const variation = 0.3 + Math.abs(Math.sin(index * 0.7)) * 0.7;
  const baseHeight = 5;
  const dynamicHeight = audioLevel * 45 * variation;

  return (
    <span
      key={index}
      style={{
        height: `${baseHeight + dynamicHeight}px`,
        transition: 'height 0.08s ease',
      }}
    />
  );
})}
          </div>

          <div className="recording-timer">
            {formatTime(elapsedTime)}
          </div>

          {status === 'idle' && (
            <>
              <button
                className="microphone-button"
                type="button"
                onClick={startRecording}
                aria-label="Start recording"
              >
                <Mic size={34} strokeWidth={1.8} />
              </button>

              <h3>Ready when you are</h3>

              <p>
                Click the microphone and start speaking naturally.
              </p>
            </>
          )}

          {isRecording && (
            <>
              <div className="recording-indicator">
                <span className="recording-pulse"></span>
                REC
              </div>

              <h3>Listening to your voice...</h3>

              <p>Speak clearly. Your recording is in progress.</p>

              <div className="recording-controls">
                <button
                  className="control-button pause-button"
                  onClick={pauseRecording}
                  type="button"
                >
                  <Pause size={17} />
                  Pause
                </button>

                <button
                  className="control-button stop-button"
                  onClick={stopRecording}
                  type="button"
                >
                  <Square size={16} />
                  Stop
                </button>
              </div>
            </>
          )}

          {isPaused && (
            <>
              <h3>Recording paused</h3>
              <p>Your audio is safe. Resume whenever you're ready.</p>

              <div className="recording-controls">
                <button
                  className="control-button resume-button"
                  onClick={resumeRecording}
                  type="button"
                >
                  <Play size={17} />
                  Resume
                </button>

                <button
                  className="control-button stop-button"
                  onClick={stopRecording}
                  type="button"
                >
                  <Square size={16} />
                  Stop
                </button>
              </div>
            </>
          )}

          {status === 'processing' && (
            <>
              <h3>Saving your recording...</h3>
              <p>Please wait while we prepare your audio.</p>
            </>
          )}

          {status === 'recorded' && (
            <>
              <div className="recording-success">
                <CheckCircle2 size={24} />
              </div>

              <h3>Recording saved successfully!</h3>
              <p>Your audio is ready for the next step.</p>

              {audioUrl && (
                <audio
                  className="audio-preview"
                  controls
                  src={audioUrl}
                >
                  Your browser does not support audio playback.
                </audio>
              )}

              <button
                className="control-button retake-button"
                onClick={resetRecording}
                type="button"
              >
                <RotateCcw size={16} />
                Record Again
              </button>
            </>
          )}

          {error && (
            <div className="recording-error" role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          <div className="recording-hint">
            <span className="keyboard-key">MIC</span>
            <span>
              {audioBlob
                ? `Audio captured · ${(audioBlob.size / 1024).toFixed(1)} KB`
                : 'High-quality voice capture'}
            </span>
          </div>
        </div>

        <div className="recording-card-footer">
          <div className="privacy-note">
            <ShieldCheck size={16} />
            Your voice, your privacy.
          </div>

          <div className="supported-formats">
            English <span>·</span> Telugu <span>·</span> Hindi
          </div>
        </div>
      </div>

      <div className="workspace-tip">
        <div className="tip-icon">
          <Sparkles size={18} />
        </div>

        <div>
          <strong>Let your ideas flow.</strong>
          <p>
            Your spoken thoughts can become polished, professional text
            with AI-powered assistance.
          </p>
        </div>
      </div>
    </section>
  );
}

export default RecordingWorkspace;