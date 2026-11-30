import { useEffect, useState } from 'react';
import { Music2, Trash2 } from 'lucide-react';

function AudioHistory({ recordings, onDelete }) {
  const [audioUrls, setAudioUrls] = useState({});

  useEffect(() => {
    const urls = {};

    recordings.forEach((recording) => {
      if (recording.blob) {
        urls[recording.id] = URL.createObjectURL(
          recording.blob
        );
      }
    });

    setAudioUrls(urls);

    return () => {
      Object.values(urls).forEach((url) => {
        URL.revokeObjectURL(url);
      });
    };
  }, [recordings]);

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  return (
    <section className="history-workspace">
      <div className="workspace-heading">
        <div>
          <div className="section-eyebrow">
            <Music2 size={15} />
            AUDIO RECORDINGS
          </div>

          <h2>Audio History</h2>
          <p>{recordings.length} recordings saved</p>
        </div>
      </div>

      {recordings.length === 0 ? (
        <div className="history-empty">
          <p>No audio recordings saved yet.</p>
          <p>Your recorded audio will appear here.</p>
        </div>
      ) : (
        <div className="history-list">
          {recordings.map((recording) => (
            <article
              className="history-item"
              key={recording.id}
            >
              <div className="history-item-content">
                <h3>{recording.title}</h3>

                <p>{formatDate(recording.createdAt)}</p>

                <p>
                  Language: {recording.language || 'Unknown'}
                </p>

                {audioUrls[recording.id] && (
                  <audio
                    controls
                    preload="metadata"
                    src={audioUrls[recording.id]}
                  />
                )}

                <div className="audio-transcript">
                  <h4>Transcript</h4>

                  {recording.transcript ? (
                    <p>{recording.transcript}</p>
                  ) : (
                    <p>Transcript not available for this recording.</p>
                  )}
                </div>
              </div>

              <button
                type="button"
                className="history-delete-button"
                onClick={() => onDelete(recording.id)}
                title="Delete recording"
              >
                <Trash2 size={18} />
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default AudioHistory;