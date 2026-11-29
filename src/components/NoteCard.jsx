function NoteCard({ note, onEdit, onDelete, onToggleComplete }) {
  const createdDate = new Date(note.createdAt).toLocaleString();
  const updatedDate = new Date(
    note.updatedAt || note.createdAt
  ).toLocaleString();

  return (
    <div>
      <h3>{note.title}</h3>
      <p>{note.content}</p>
      <p>Category: {note.category || "General"}</p>
      <p>Priority: {note.priority || "Medium"}</p>
      <p>Status: {note.completed ? "Completed" : "Active"}</p>
      <p>Created: {createdDate}</p>
      <p>Last updated: {updatedDate}</p>

      <button type="button" onClick={() => onToggleComplete(note.id)}>
        {note.completed ? "Mark Active" : "Mark Done"}
      </button>

      <button type="button" onClick={() => onEdit(note)}>
        Edit
      </button>

      <button type="button" onClick={() => onDelete(note.id)}>
        Delete
      </button>
    </div>
  );
}

export default NoteCard;