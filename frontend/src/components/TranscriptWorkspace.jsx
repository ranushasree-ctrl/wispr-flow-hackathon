import { useState } from 'react';
import {
  FileText,
  Copy,
  Download,
  Sparkles,
  Trash2,
  Check,
} from 'lucide-react';

function TranscriptWorkspace() {
  const [transcript, setTranscript] = useState('');
  const [copied, setCopied] = useState(false);

  const wordCount = transcript.trim()
    ? transcript.trim().split(/\s+/).length
    : 0;

  const handleCopy = async () => {
    if (!transcript.trim()) return;

    try {
      await navigator.clipboard.writeText(transcript);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert('Unable to copy. Please try again.');
    }
  };

  const handleDownload = () => {
    if (!transcript.trim()) return;

    const blob = new Blob([transcript], {
      type: 'text/plain;charset=utf-8',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'voxflow-transcript.txt';
    link.click();

    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setTranscript('');
  };

  return (
    <section className="transcript-workspace" id="transcripts">
      <div className="transcript-heading">
        <div>
          <div className="section-eyebrow">
            <FileText size={15} />
            YOUR WORKSPACE
          </div>

          <h2>Your transcript</h2>

          <p>
            Your words, ready to be refined and transformed.
          </p>
        </div>

        <div className="transcript-status">
          <span className="status-dot"></span>
          Editable
        </div>
      </div>

      <div className="transcript-card">
        <div className="transcript-card-header">
          <div className="transcript-document-title">
            <FileText size={18} />
            <span>Untitled transcript</span>
          </div>

          <div className="transcript-actions">
            <button
              type="button"
              className="text-action"
              onClick={handleCopy}
              disabled={!transcript.trim()}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'Copied' : 'Copy'}
            </button>

            <button
              type="button"
              className="text-action"
              onClick={handleDownload}
              disabled={!transcript.trim()}
            >
              <Download size={16} />
              Download
            </button>
          </div>
        </div>

        <textarea
          className="transcript-editor"
          value={transcript}
          onChange={(event) => setTranscript(event.target.value)}
          placeholder="Your transcript will appear here once you start recording... You can also type or paste your text here."
          aria-label="Transcript editor"
        />

        <div className="transcript-card-footer">
          <div className="transcript-count">
            <span>{wordCount} words</span>
            <span className="count-divider">·</span>
            <span>{transcript.length} characters</span>
          </div>

          <button
            type="button"
            className="clear-action"
            onClick={handleClear}
            disabled={!transcript.trim()}
          >
            <Trash2 size={15} />
            Clear
          </button>
        </div>
      </div>

      <div className="ai-action-card">
        <div className="ai-action-info">
          <div className="ai-action-icon">
            <Sparkles size={20} />
          </div>

          <div>
            <strong>Make your words shine</strong>
            <p>
              Improve clarity, fix grammar and refine your transcript with AI.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="ai-cleanup-button"
          disabled={!transcript.trim()}
          title="AI cleanup will be connected in a later phase"
        >
          <Sparkles size={16} />
          AI Cleanup
        </button>
      </div>
    </section>
  );
}

export default TranscriptWorkspace;