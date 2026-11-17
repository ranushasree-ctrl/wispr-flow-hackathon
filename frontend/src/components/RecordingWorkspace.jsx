import { useState } from 'react';
import {
  Mic,
  AudioWaveform,
  Sparkles,
  ChevronDown,
  Globe2,
  ShieldCheck,
} from 'lucide-react';

function RecordingWorkspace() {
  const [language, setLanguage] = useState('Auto Detect');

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
          Ready to record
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
              aria-label="Select transcription language"
            >
              <option>Auto Detect</option>
              <option>English</option>
              <option>Telugu</option>
              <option>Hindi</option>
            </select>

            <ChevronDown size={15} />
          </div>
        </div>

        <div className="microphone-area">
          <div className="waveform-decoration">
            {Array.from({ length: 35 }, (_, index) => (
              <span
                key={index}
                style={{
                  height: `${12 + Math.abs(Math.sin(index * 0.7)) * 34}px`,
                }}
              ></span>
            ))}
          </div>

          <button
            className="microphone-button"
            type="button"
            aria-label="Start recording"
            title="Recording functionality will be enabled in Phase 3"
          >
            <Mic size={34} strokeWidth={1.8} />
          </button>

          <h3>Ready when you are</h3>

          <p>
            Click the microphone and start speaking naturally.
          </p>

          <div className="recording-hint">
            <span className="keyboard-key">MIC</span>
            <span>High-quality voice capture</span>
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