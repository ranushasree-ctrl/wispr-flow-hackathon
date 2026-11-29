import { useState } from 'react';

import {
  FileText,
  Clock3,
  ArrowRight,
  Pencil,
  Check,
  X,
  Trash2,
  Search,
} from 'lucide-react';

function HistoryWorkspace({
  transcripts,
  onOpenTranscript,
  onRenameTranscript,
  onDeleteTranscript,
}) {
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [newTitle, setNewTitle] = useState('');

  // Search transcripts by title or content.
  const filteredTranscripts = transcripts.filter((item) => {
    const query = searchQuery.toLowerCase().trim();

    return (
      item.title.toLowerCase().includes(query) ||
      item.text.toLowerCase().includes(query)
    );
  });

  // Format transcript date.
  const formatDate = (date) => {
    if (!date) return 'Date unavailable';

    return new Date(date).toLocaleString();
  };

  // Start renaming.
  const startEditing = (item) => {
    setEditingId(item.id);
    setNewTitle(item.title);
  };

  // Save renamed title.
  const saveTitle = (id) => {
    const trimmedTitle = newTitle.trim();

    if (!trimmedTitle) return;

    onRenameTranscript(id, trimmedTitle);

    setEditingId(null);
    setNewTitle('');
  };

  // Cancel renaming.
  const cancelEditing = () => {
    setEditingId(null);
    setNewTitle('');
  };

  // Delete transcript with confirmation.
  const handleDelete = (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.title}"?`
    );

    if (confirmed) {
      onDeleteTranscript(item.id);
    }
  };

  return (
    <section className="history-workspace" id="history">

      {/* History Heading */}
      <div className="history-heading">
        <div>
          <div className="section-eyebrow">
            <Clock3 size={15} />
            YOUR LIBRARY
          </div>

          <h2>Transcript History</h2>

          <p>
            Access and manage your previously saved transcripts.
          </p>
        </div>

        <span className="history-count">
          {transcripts.length} saved
        </span>
      </div>

      {/* Search Bar */}
      <div className="history-search">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search transcripts by title or content..."
          value={searchQuery}
          onChange={(event) =>
            setSearchQuery(event.target.value)
          }
          aria-label="Search transcripts"
        />

        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            title="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Empty History */}
      {transcripts.length === 0 ? (
        <div className="history-empty">
          <FileText size={35} />

          <h3>No transcripts yet</h3>

          <p>
            Your saved transcripts will appear here.
          </p>
        </div>

      ) : filteredTranscripts.length === 0 ? (

        /* No Search Results */
        <div className="history-empty">
          <Search size={35} />

          <h3>No matching transcripts</h3>

          <p>
            Try searching with a different title or keyword.
          </p>
        </div>

      ) : (

        /* Transcript List */
        <div className="history-list">

          {filteredTranscripts.map((item) => (

            <article
              className="history-item"
              key={item.id}
            >

              <div className="history-item-icon">
                <FileText size={21} />
              </div>

              <div className="history-item-content">

                {/* Rename Section */}
                {editingId === item.id ? (

                  <div className="history-rename-form">

                    <input
                      type="text"
                      value={newTitle}
                      onChange={(event) =>
                        setNewTitle(event.target.value)
                      }
                      autoFocus
                      maxLength={80}
                      aria-label="New transcript title"
                    />

                    <button
                      type="button"
                      onClick={() => saveTitle(item.id)}
                      title="Save title"
                    >
                      <Check size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={cancelEditing}
                      title="Cancel"
                    >
                      <X size={17} />
                    </button>

                  </div>

                ) : (

                  <div className="history-title-row">

                    <h3>{item.title}</h3>

                    <button
                      type="button"
                      className="history-edit-button"
                      onClick={() => startEditing(item)}
                      title="Rename transcript"
                    >
                      <Pencil size={15} />
                    </button>

                  </div>
                )}

                {/* Transcript Preview */}
                <p className="history-preview">
                  {item.text.slice(0, 150)}
                  {item.text.length > 150 ? '...' : ''}
                </p>

                {/* Updated Date */}
                <span className="history-date">
                  <Clock3 size={13} />

                  Updated: {formatDate(item.updatedAt)}
                </span>

              </div>

              {/* Open Button */}
              <button
                type="button"
                className="history-open-button"
                onClick={() => onOpenTranscript(item)}
              >
                Open

                <ArrowRight size={15} />
              </button>

              {/* Delete Button */}
              <button
                type="button"
                className="history-delete-button"
                onClick={() => handleDelete(item)}
                title="Delete transcript"
              >
                <Trash2 size={17} />
              </button>

            </article>
          ))}

        </div>
      )}

    </section>
  );
}

export default HistoryWorkspace;