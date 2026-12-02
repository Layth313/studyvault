function NoteEditor({
  title,
  content,
  category,
  priority,
  categories,
  priorities,
  maxTitleLength,
  maxContentLength,
  editingId,
  busy,
  saving,
  submitError,
  titleInputRef,
  onTitleChange,
  onContentChange,
  onCategoryChange,
  onPriorityChange,
  onSubmit,
  onCancel
}) {
  const isEditing = editingId !== null;

  return (
    <form className="note-editor" onSubmit={onSubmit}>
      <fieldset disabled={busy}>
        <legend>
          {isEditing ? "Edit note" : "Create a note"}
        </legend>

        <p className="panel-description">
          {isEditing
            ? "Update the information in your existing note."
            : "Capture something you want to learn or remember."}
        </p>

        <div className="form-field">
          <label>
            Title
            <input
              ref={titleInputRef}
              type="text"
              value={title}
              onChange={event =>
                onTitleChange(event.target.value)
              }
              placeholder="e.g. JavaScript array methods"
              maxLength={maxTitleLength}
              required
            />
          </label>

          <p className="character-count">
            {title.length}/{maxTitleLength} characters
          </p>
        </div>

        <div className="form-field">
          <label>
            Content
            <textarea
              value={content}
              onChange={event =>
                onContentChange(event.target.value)
              }
              placeholder="Write your study note..."
              maxLength={maxContentLength}
              required
            />
          </label>

          <p className="character-count">
            {content.length}/{maxContentLength} characters
          </p>
        </div>

        <div className="form-options">
          <label>
            Category
            <select
              value={category}
              onChange={event =>
                onCategoryChange(event.target.value)
              }
            >
              {categories.map(option => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label>
            Priority
            <select
              value={priority}
              onChange={event =>
                onPriorityChange(event.target.value)
              }
            >
              {priorities.map(option => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="form-actions">
          {isEditing && (
            <button
              type="button"
              className="button-secondary"
              onClick={onCancel}
            >
              Cancel Edit
            </button>
          )}

          <button
            type="submit"
            disabled={
              busy ||
              !title.trim() ||
              !content.trim()
            }
          >
            {saving
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Note"}
          </button>
        </div>
      </fieldset>

      {submitError && (
        <p className="form-error" role="alert">
          {submitError}
        </p>
      )}
    </form>
  );
}

export default NoteEditor;
