import { useState } from 'react';
import {
  FileText,
  Copy,
  Download,
  Sparkles,
  Trash2,
  Check,
  RefreshCw,
  WandSparkles,
  ArrowRight,
  X,
} from 'lucide-react';

import {
  cleanTranscript,
  rewriteTranscript,
} from '../services/api';

function TranscriptWorkspace({ transcript, onTranscriptChange }) {
  const [copied, setCopied] = useState(false);

  // AI states
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingType, setProcessingType] = useState('');
  const [error, setError] = useState('');
  const [improvedText, setImprovedText] = useState('');
  const [resultSource, setResultSource] = useState('');
  const [selectedTone, setSelectedTone] = useState('professional');

  const wordCount = transcript.trim()
    ? transcript.trim().split(/\s+/).length
    : 0;

  // Copy transcript
  const handleCopy = async () => {
    if (!transcript.trim()) return;

    try {
      await navigator.clipboard.writeText(transcript);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Unable to copy. Please try again.');
    }
  };

  // Download transcript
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

  // AI Cleanup
  const handleCleanup = async () => {
    if (!transcript.trim() || isProcessing) return;

    setIsProcessing(true);
    setProcessingType('cleanup');
    setError('');
    setImprovedText('');

    try {
      const result = await cleanTranscript({
        text: transcript,
      });

      setResultSource(transcript);
      setImprovedText(result.cleanedText);
    } catch (err) {
      setError(err.message || 'AI Cleanup failed. Please try again.');
    } finally {
      setIsProcessing(false);
      setProcessingType('');
    }
  };

  // AI Rewrite
  const handleRewrite = async () => {
    if (!transcript.trim() || isProcessing) return;

    setIsProcessing(true);
    setProcessingType('rewrite');
    setError('');
    setImprovedText('');

    try {
      const result = await rewriteTranscript({
        text: transcript,
        tone: selectedTone,
      });

      setResultSource(transcript);
      setImprovedText(result.rewrittenText);
    } catch (err) {
      setError(err.message || 'AI Rewrite failed. Please try again.');
    } finally {
      setIsProcessing(false);
      setProcessingType('');
    }
  };

  // Apply AI result
  const handleApplyChanges = () => {
    if (!improvedText) return;

    onTranscriptChange(improvedText);

    setImprovedText('');
    setResultSource('');
    setError('');
  };

  // Discard AI result
  const handleDiscardChanges = () => {
    setImprovedText('');
    setResultSource('');
    setError('');
  };

  // Clear transcript
  const handleClear = () => {
    onTranscriptChange('');

    setImprovedText('');
    setResultSource('');
    setError('');
    setCopied(false);
  };

  return (
    <section className="transcript-workspace" id="transcripts">

      {/* Workspace heading */}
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

      {/* Transcript editor */}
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
          onChange={(event) => {
            onTranscriptChange(event.target.value);
            setError('');
          }}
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
            disabled={!transcript.trim() || isProcessing}
          >
            <Trash2 size={15} />
            Clear
          </button>

        </div>
      </div>

      {/* AI Actions */}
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
          onClick={handleCleanup}
          disabled={!transcript.trim() || isProcessing}
        >
          {processingType === 'cleanup' ? (
            <RefreshCw size={16} className="ai-spin" />
          ) : (
            <Sparkles size={16} />
          )}

          {processingType === 'cleanup'
            ? 'Cleaning...'
            : 'AI Cleanup'}
        </button>

      </div>

      {/* Tone selection and Rewrite */}
      <div className="ai-rewrite-card">

        <div className="ai-rewrite-info">
          <div className="ai-rewrite-icon">
            <WandSparkles size={19} />
          </div>

          <div>
            <strong>Rewrite with AI</strong>

            <p>
              Transform your words into your preferred writing style.
            </p>
          </div>
        </div>

        <div className="ai-rewrite-controls">

          <select
            className="tone-select"
            value={selectedTone}
            onChange={(event) => setSelectedTone(event.target.value)}
            disabled={isProcessing}
            aria-label="Select writing tone"
          >
            <option value="professional">Professional</option>
            <option value="casual">Casual</option>
            <option value="friendly">Friendly</option>
            <option value="formal">Formal</option>
          </select>

          <button
            type="button"
            className="ai-rewrite-button"
            onClick={handleRewrite}
            disabled={!transcript.trim() || isProcessing}
          >
            {processingType === 'rewrite' ? (
              <RefreshCw size={16} className="ai-spin" />
            ) : (
              <WandSparkles size={16} />
            )}

            {processingType === 'rewrite'
              ? 'Rewriting...'
              : 'Rewrite'}
          </button>

        </div>
      </div>

      {/* Loading message */}
      {isProcessing && (
        <div className="ai-loading-message" role="status">
          <RefreshCw size={17} className="ai-spin" />

          <span>
            {processingType === 'cleanup'
              ? 'AI is improving your transcript...'
              : 'AI is rewriting your transcript...'}
          </span>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="ai-error-message" role="alert">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Original vs Improved comparison */}
      {improvedText && (
        <div className="ai-result-card">

          <div className="ai-result-heading">
            <div>
              <div className="section-eyebrow">
                <Sparkles size={15} />
                AI RESULT
              </div>

              <h3>Your improved transcript</h3>

              <p>
                Review the changes before applying them.
              </p>
            </div>

            <button
              type="button"
              className="ai-result-close"
              onClick={handleDiscardChanges}
              aria-label="Discard AI result"
            >
              <X size={18} />
            </button>
          </div>

          <div className="ai-comparison">

            <div className="ai-comparison-panel">
              <h4>Original text</h4>

              <div className="ai-comparison-text">
                {resultSource}
              </div>
            </div>

            <div className="ai-comparison-arrow">
              <ArrowRight size={20} />
            </div>

            <div className="ai-comparison-panel improved">
              <h4>
                <Sparkles size={15} />
                Improved text
              </h4>

              <div className="ai-comparison-text">
                {improvedText}
              </div>
            </div>

          </div>

          <div className="ai-result-actions">

            <button
              type="button"
              className="ai-discard-button"
              onClick={handleDiscardChanges}
            >
              Discard
            </button>

            <button
              type="button"
              className="ai-apply-button"
              onClick={handleApplyChanges}
            >
              <Check size={16} />
              Apply Changes
            </button>

          </div>

        </div>
      )}

    </section>
  );
}

export default TranscriptWorkspace;