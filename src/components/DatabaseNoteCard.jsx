function DatabaseNoteCard({
  note,
  busy,
  togglingId,
  deletingId,
  onToggleComplete,
  onEdit,
  onDelete
}) {
  return (
    <article
      className={`note-card ${
        note.completed ? "note-completed" : ""
      }`}
    >
      <div className="note-card-top">
        <span className="category-badge">
          {note.category}
        </span>

        <span
          className={`priority-badge priority-${note.priority.toLowerCase()}`}
        >
          {note.priority}
        </span>
      </div>

      <h3 className="note-title">
        {note.title}
      </h3>

      <p className="note-content">
        {note.content}
      </p>

      <div className="note-card-bottom">
        <span
          className={`status-badge ${
            note.completed
              ? "status-completed"
              : "status-active"
          }`}
        >
          {note.completed ? "Completed" : "Active"}
        </span>

        <div className="note-timestamps">
          <p>
            Created: {new Date(note.createdAt).toLocaleString()}
          </p>

          <p>
            Updated: {new Date(note.updatedAt).toLocaleString()}
          </p>
        </div>

        <div className="note-actions">
          <button
            type="button"
            className="button-soft"
            onClick={() => onToggleComplete(note)}
            disabled={busy}
          >
            {togglingId === note.id
              ? "Updating..."
              : note.completed
                ? "Mark as Active"
                : "Mark as Completed"}
          </button>

          <button
            type="button"
            className="button-secondary"
            onClick={() => onEdit(note)}
            disabled={busy}
          >
            Edit
          </button>

          <button
            type="button"
            className="button-danger"
            onClick={() => onDelete(note.id)}
            disabled={busy}
          >
            {deletingId === note.id
              ? "Deleting..."
              : "Delete"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default DatabaseNoteCard;
