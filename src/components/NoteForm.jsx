import { useEffect, useState } from "react";
import NoteCard from "./NoteCard";

const MAX_TITLE_LENGTH = 60;
const MAX_CONTENT_LENGTH = 300;

const DEFAULT_CATEGORY = "General";
const DEFAULT_PRIORITY = "Medium";
const DEFAULT_FILTER = "all";
const DEFAULT_SORT = "newest";

const CATEGORY_OPTIONS = [
  "General",
  "Coding",
  "Interview",
  "SQL",
  "React"
];

const PRIORITY_OPTIONS = ["Low", "Medium", "High"];

const STATUS_OPTIONS = [
  { value: DEFAULT_FILTER, label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" }
];

const SORT_OPTIONS = [
  { value: DEFAULT_SORT, label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "titleAsc", label: "Title A-Z" },
  { value: "titleDesc", label: "Title Z-A" }
];

function NoteForm() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [notes, setNotes] = useState(() => {
    const savedNotes = localStorage.getItem("studyvault-notes");

    if (savedNotes) {
      return JSON.parse(savedNotes);
    }

    return [];
  });
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState(DEFAULT_SORT);
  const [category, setCategory] = useState(DEFAULT_CATEGORY);
  const [categoryFilter, setCategoryFilter] = useState(DEFAULT_FILTER);
  const [priority, setPriority] = useState(DEFAULT_PRIORITY);
  const [priorityFilter, setPriorityFilter] = useState(DEFAULT_FILTER);
  const [statusFilter, setStatusFilter] = useState(DEFAULT_FILTER);

  useEffect(() => {
    localStorage.setItem("studyvault-notes", JSON.stringify(notes));
  }, [notes]);

  function isBlank(text) {
    return text.trim() === "";
  }

  function resetForm() {
    setTitle("");
    setContent("");
    setCategory(DEFAULT_CATEGORY);
    setPriority(DEFAULT_PRIORITY);
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (isBlank(title)) {
      setError("Title is required");
      return;
    }

    if (isBlank(content)) {
      setError("Content is required");
      return;
    }

    if (title.length > MAX_TITLE_LENGTH) {
      setError(`Title must be ${MAX_TITLE_LENGTH} characters or fewer`);
      return;
    }

    if (content.length > MAX_CONTENT_LENGTH) {
      setError(`Content must be ${MAX_CONTENT_LENGTH} characters or fewer`);
      return;
    }

    if (editingId !== null) {
      const updatedNotes = notes.map((note) => {
        if (note.id === editingId) {
          return {
            ...note,
            title,
            content,
            category,
            priority,
            updatedAt: Date.now()
          };
        }

        return note;
      });

      setNotes(updatedNotes);
      setEditingId(null);
      resetForm();
      return;
    }

    const now = Date.now();

    const newNote = {
      id: now,
      title,
      content,
      category,
      priority,
      completed: false,
      createdAt: now,
      updatedAt: now
    };

    setNotes([...notes, newNote]);
    resetForm();
  }

  function handleDelete(id) {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this note?"
    );

    if (!shouldDelete) {
      return;
    }

    const updatedNotes = notes.filter((note) => note.id !== id);
    setNotes(updatedNotes);

    if (editingId === id) {
      setEditingId(null);
      resetForm();
    }
  }

  function handleEdit(note) {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category || DEFAULT_CATEGORY);
    setPriority(note.priority || DEFAULT_PRIORITY);
    setError("");
  }

  function handleCancelEdit() {
    setEditingId(null);
    resetForm();
  }

  function handleToggleComplete(id) {
    const updatedNotes = notes.map((note) => {
      if (note.id === id) {
        return {
          ...note,
          completed: !note.completed
        };
      }

      return note;
    });

    setNotes(updatedNotes);
  }

  function handleClearCompleted() {
    const activeNotes = notes.filter((note) => note.completed !== true);
    setNotes(activeNotes);
  }

  function handleClearAll() {
    const shouldClear = window.confirm(
      "Are you sure you want to delete all notes?"
    );

    if (!shouldClear) {
      return;
    }

    setNotes([]);
    setEditingId(null);
    resetForm();
  }

  function handleResetFilters() {
    setSearchTerm("");
    setCategoryFilter(DEFAULT_FILTER);
    setPriorityFilter(DEFAULT_FILTER);
    setStatusFilter(DEFAULT_FILTER);
    setSortOption(DEFAULT_SORT);
  }

  const filteredNotes = notes.filter((note) => {
    const search = searchTerm.toLowerCase();
    const noteCategory = note.category || DEFAULT_CATEGORY;
    const notePriority = note.priority || DEFAULT_PRIORITY;
    const isCompleted = note.completed === true;

    const matchesSearch =
      note.title.toLowerCase().includes(search) ||
      note.content.toLowerCase().includes(search);

    const matchesCategory =
      categoryFilter === DEFAULT_FILTER ||
      noteCategory === categoryFilter;

    const matchesPriority =
      priorityFilter === DEFAULT_FILTER ||
      notePriority === priorityFilter;

    const matchesStatus =
      statusFilter === DEFAULT_FILTER ||
      (statusFilter === "completed" && isCompleted) ||
      (statusFilter === "active" && !isCompleted);

    return (
      matchesSearch &&
      matchesCategory &&
      matchesPriority &&
      matchesStatus
    );
  });

  const sortedNotes = [...filteredNotes].sort((noteA, noteB) => {
    if (sortOption === DEFAULT_SORT) {
      return noteB.createdAt - noteA.createdAt;
    }

    if (sortOption === "oldest") {
      return noteA.createdAt - noteB.createdAt;
    }

    if (sortOption === "titleAsc") {
      return noteA.title.localeCompare(noteB.title);
    }

    if (sortOption === "titleDesc") {
      return noteB.title.localeCompare(noteA.title);
    }

    return 0;
  });

  const totalNotes = notes.length;
  const visibleNotesCount = sortedNotes.length;

  const completedNotesCount = notes.filter(
    (note) => note.completed === true
  ).length;

  const activeNotesCount = notes.filter(
    (note) => note.completed !== true
  ).length;

  const highPriorityCount = notes.filter(
    (note) => (note.priority || DEFAULT_PRIORITY) === "High"
  ).length;

  const completionRate =
    totalNotes === 0
      ? 0
      : Math.round((completedNotesCount / totalNotes) * 100);

  const titleTooLong = title.length > MAX_TITLE_LENGTH;
  const contentTooLong = content.length > MAX_CONTENT_LENGTH;

  const titleIsValid = !isBlank(title) && !titleTooLong;
  const contentIsValid = !isBlank(content) && !contentTooLong;
  const formIsValid = titleIsValid && contentIsValid;

  const filtersAreActive =
    searchTerm !== "" ||
    categoryFilter !== DEFAULT_FILTER ||
    priorityFilter !== DEFAULT_FILTER ||
    statusFilter !== DEFAULT_FILTER ||
    sortOption !== DEFAULT_SORT;

  return (
    <div>
      {error && <p>{error}</p>}

      {editingId !== null && <p>You are editing a note.</p>}

      <form onSubmit={handleSubmit}>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Note title"
          maxLength={MAX_TITLE_LENGTH}
        />

        <p>
          Title characters: {title.length}/{MAX_TITLE_LENGTH}
        </p>

        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Note content"
          maxLength={MAX_CONTENT_LENGTH}
        />

        <p>
          Content characters: {content.length}/{MAX_CONTENT_LENGTH}
        </p>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          {CATEGORY_OPTIONS.map((categoryOption) => (
            <option key={categoryOption} value={categoryOption}>
              {categoryOption}
            </option>
          ))}
        </select>

        <select
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
        >
          {PRIORITY_OPTIONS.map((priorityOption) => (
            <option key={priorityOption} value={priorityOption}>
              {priorityOption}
            </option>
          ))}
        </select>

        <button type="submit" disabled={!formIsValid}>
          {editingId === null ? "Save Note" : "Update Note"}
        </button>

        {!formIsValid && (
          <p>Enter a title and content within the character limits to save.</p>
        )}

        {editingId !== null && (
          <button type="button" onClick={handleCancelEdit}>
            Cancel Edit
          </button>
        )}
      </form>

      <input
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        placeholder="Search notes"
      />

      <select
        value={categoryFilter}
        onChange={(event) => setCategoryFilter(event.target.value)}
      >
        <option value={DEFAULT_FILTER}>All categories</option>

        {CATEGORY_OPTIONS.map((categoryOption) => (
          <option key={categoryOption} value={categoryOption}>
            {categoryOption}
          </option>
        ))}
      </select>

      <select
        value={priorityFilter}
        onChange={(event) => setPriorityFilter(event.target.value)}
      >
        <option value={DEFAULT_FILTER}>All priorities</option>

        {PRIORITY_OPTIONS.map((priorityOption) => (
          <option key={priorityOption} value={priorityOption}>
            {priorityOption}
          </option>
        ))}
      </select>

      <select
        value={statusFilter}
        onChange={(event) => setStatusFilter(event.target.value)}
      >
        {STATUS_OPTIONS.map((statusOption) => (
          <option key={statusOption.value} value={statusOption.value}>
            {statusOption.label}
          </option>
        ))}
      </select>

      <select
        value={sortOption}
        onChange={(event) => setSortOption(event.target.value)}
      >
        {SORT_OPTIONS.map((sortOptionItem) => (
          <option key={sortOptionItem.value} value={sortOptionItem.value}>
            {sortOptionItem.label}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={handleResetFilters}
        disabled={!filtersAreActive}
      >
        Reset filters
      </button>

      <div>
        <p>Total notes: {totalNotes}</p>
        <p>Showing: {visibleNotesCount}</p>
        <p>Active notes: {activeNotesCount}</p>
        <p>Completed notes: {completedNotesCount}</p>
        <p>High priority notes: {highPriorityCount}</p>
        <p>Completion rate: {completionRate}%</p>

        <button
          type="button"
          onClick={handleClearCompleted}
          disabled={completedNotesCount === 0}
        >
          Clear completed notes
        </button>

        <button
          type="button"
          onClick={handleClearAll}
          disabled={totalNotes === 0}
        >
          Clear all notes
        </button>
      </div>

      <h2>Saved Notes</h2>

      {notes.length === 0 && (
        <p>No notes yet. Create your first note.</p>
      )}

      {notes.length > 0 && sortedNotes.length === 0 && (
        <p>No notes match your search.</p>
      )}

      {sortedNotes.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onToggleComplete={handleToggleComplete}
        />
      ))}
    </div>
  );
}

export default NoteForm;