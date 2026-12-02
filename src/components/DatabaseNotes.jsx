import { useEffect, useRef, useState } from "react";

import {
  getNotes,
  createNote,
  updateNote,
  deleteNote
} from "../api/notes";

import Dashboard from "./Dashboard";
import DatabaseNoteCard from "./DatabaseNoteCard";
import NoteEditor from "./NoteEditor";
import NoteFilters from "./NoteFilters";

import "./DatabaseNotes.css";
import "./WorkspaceControls.css";

const CATEGORIES = [
  "General",
  "Coding",
  "Interview",
  "SQL",
  "React"
];

const PRIORITIES = ["Low", "Medium", "High"];

const MAX_TITLE_LENGTH = 60;
const MAX_CONTENT_LENGTH = 300;

function DatabaseNotes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("General");
  const [priority, setPriority] = useState("Medium");

  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const [togglingId, setTogglingId] = useState(null);
  const [completionError, setCompletionError] = useState("");

  const [bulkDeleting, setBulkDeleting] = useState(null);
  const [bulkError, setBulkError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");

  const titleInputRef = useRef(null);

  const busy =
    saving ||
    deletingId !== null ||
    togglingId !== null ||
    bulkDeleting !== null;

  const completedNotes = notes.filter(
    note => note.completed
  );

  const totalNotes = notes.length;
  const completedCount = completedNotes.length;
  const activeCount = totalNotes - completedCount;

  const completionRate =
    totalNotes === 0
      ? 0
      : Math.round((completedCount / totalNotes) * 100);

  const editingNote = notes.find(
    note => note.id === editingId
  );

  const searchTerm = search.trim().toLowerCase();

  const filteredNotes = notes.filter(note => {
    const matchesSearch =
      note.title.toLowerCase().includes(searchTerm) ||
      note.content.toLowerCase().includes(searchTerm);

    const matchesCategory =
      categoryFilter === "all" ||
      note.category === categoryFilter;

    const matchesPriority =
      priorityFilter === "all" ||
      note.priority === priorityFilter;

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "completed" && note.completed) ||
      (statusFilter === "active" && !note.completed);

    return (
      matchesSearch &&
      matchesCategory &&
      matchesPriority &&
      matchesStatus
    );
  });

  const sortedNotes = [...filteredNotes].sort((a, b) => {
    if (sortOrder === "oldest") {
      return a.createdAt - b.createdAt || a.id - b.id;
    }

    if (sortOrder === "title") {
      return a.title.localeCompare(b.title);
    }

    return b.createdAt - a.createdAt || b.id - a.id;
  });

  useEffect(() => {
    let ignore = false;

    async function loadNotes() {
      try {
        const data = await getNotes();

        if (!ignore) {
          setNotes(data);
        }
      } catch (error) {
        if (!ignore) {
          setError(error.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadNotes();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  function handleRefresh() {
    if (busy || loading) {
      return;
    }

    setError("");
    setSubmitError("");
    setDeleteError("");
    setCompletionError("");
    setBulkError("");

    setLoading(true);
    setReloadKey(currentKey => currentKey + 1);
  }

  function resetForm() {
    setTitle("");
    setContent("");
    setCategory("General");
    setPriority("Medium");
    setEditingId(null);
    setSubmitError("");
  }

  function resetFilters() {
    setSearch("");
    setCategoryFilter("all");
    setPriorityFilter("all");
    setStatusFilter("all");
    setSortOrder("newest");
  }

  function handleEdit(note) {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category);
    setPriority(note.priority);
    setSubmitError("");

    titleInputRef.current?.focus();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (busy) {
      return;
    }

    setSubmitError("");

    if (!title.trim() || !content.trim()) {
      setSubmitError("Title and content are required.");
      return;
    }

    if (
      title.trim().length > MAX_TITLE_LENGTH ||
      content.trim().length > MAX_CONTENT_LENGTH
    ) {
      setSubmitError(
        "Title or content exceeds the character limit."
      );
      return;
    }

    if (editingId !== null && !editingNote) {
      setSubmitError(
        "The selected note no longer exists. Cancel editing to continue."
      );
      return;
    }

    const note = {
      title: title.trim(),
      content: content.trim(),
      category,
      priority,
      completed: editingNote?.completed ?? false
    };

    setSaving(true);

    try {
      if (editingId !== null) {
        const updatedNote = await updateNote(
          editingId,
          note
        );

        setNotes(currentNotes =>
          currentNotes.map(currentNote =>
            currentNote.id === editingId
              ? updatedNote
              : currentNote
          )
        );
      } else {
        const createdNote = await createNote(note);

        setNotes(currentNotes => [
          createdNote,
          ...currentNotes
        ]);
      }

      resetForm();
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (busy) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this note?"
    );

    if (!confirmed) {
      return;
    }

    setDeleteError("");
    setDeletingId(id);

    try {
      await deleteNote(id);

      setNotes(currentNotes =>
        currentNotes.filter(note => note.id !== id)
      );

      if (editingId === id) {
        resetForm();
      }
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setDeletingId(null);
    }
  }

  async function handleToggleComplete(note) {
    if (busy) {
      return;
    }

    setCompletionError("");
    setTogglingId(note.id);

    try {
      const updatedNote = await updateNote(note.id, {
        title: note.title,
        content: note.content,
        category: note.category,
        priority: note.priority,
        completed: !note.completed
      });

      setNotes(currentNotes =>
        currentNotes.map(currentNote =>
          currentNote.id === note.id
            ? updatedNote
            : currentNote
        )
      );
    } catch (error) {
      setCompletionError(error.message);
    } finally {
      setTogglingId(null);
    }
  }

  async function handleBulkDelete(scope) {
    if (busy) {
      return;
    }

    const targets =
      scope === "completed" ? completedNotes : notes;

    if (targets.length === 0) {
      return;
    }

    const confirmed = window.confirm(
      `Permanently delete ${targets.length} note(s), including any hidden by filters?`
    );

    if (!confirmed) {
      return;
    }

    setBulkError("");
    setBulkDeleting(scope);

    let deletedCount = 0;

    try {
      for (const note of targets) {
        await deleteNote(note.id);

        setNotes(currentNotes =>
          currentNotes.filter(
            currentNote => currentNote.id !== note.id
          )
        );

        if (editingId === note.id) {
          resetForm();
        }

        deletedCount++;
      }
    } catch (error) {
      setBulkError(
        `Confirmed ${deletedCount} of ${targets.length} deletions. ${error.message}`
      );
    } finally {
      setBulkDeleting(null);
    }
  }

  if (loading) {
    return (
      <section aria-busy="true">
        <p role="status">Loading your notes...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section>
        <h2>Unable to load notes</h2>
        <p role="alert">{error}</p>

        <button type="button" onClick={handleRefresh}>
          Try Again
        </button>
      </section>
    );
  }

  return (
    <section className="notes-workspace">
      <div className="workspace-toolbar">
        <h2>My Notes</h2>

        <button
          type="button"
          className="button-secondary"
          onClick={handleRefresh}
          disabled={busy}
        >
          Refresh Notes
        </button>
      </div>

      <Dashboard
        totalNotes={totalNotes}
        completedCount={completedCount}
        activeCount={activeCount}
        completionRate={completionRate}
      />

      <NoteEditor
        title={title}
        content={content}
        category={category}
        priority={priority}
        categories={CATEGORIES}
        priorities={PRIORITIES}
        maxTitleLength={MAX_TITLE_LENGTH}
        maxContentLength={MAX_CONTENT_LENGTH}
        editingId={editingId}
        busy={busy}
        saving={saving}
        submitError={submitError}
        titleInputRef={titleInputRef}
        onTitleChange={setTitle}
        onContentChange={setContent}
        onCategoryChange={setCategory}
        onPriorityChange={setPriority}
        onSubmit={handleSubmit}
        onCancel={resetForm}
      />

      <NoteFilters
        search={search}
        categoryFilter={categoryFilter}
        priorityFilter={priorityFilter}
        statusFilter={statusFilter}
        sortOrder={sortOrder}
        categories={CATEGORIES}
        priorities={PRIORITIES}
        visibleCount={sortedNotes.length}
        totalNotes={totalNotes}
        onSearchChange={setSearch}
        onCategoryChange={setCategoryFilter}
        onPriorityChange={setPriorityFilter}
        onStatusChange={setStatusFilter}
        onSortChange={setSortOrder}
        onReset={resetFilters}
      />

      <div className="notes-list-toolbar">
        <h3>Your notes</h3>

        <div className="bulk-controls">
          <button
            type="button"
            className="button-secondary"
            onClick={() => handleBulkDelete("completed")}
            disabled={busy || completedNotes.length === 0}
          >
            {bulkDeleting === "completed"
              ? "Clearing Completed..."
              : `Clear Completed (${completedNotes.length})`}
          </button>

          <button
            type="button"
            className="button-danger"
            onClick={() => handleBulkDelete("all")}
            disabled={busy || notes.length === 0}
          >
            {bulkDeleting === "all"
              ? "Clearing All..."
              : `Clear All (${notes.length})`}
          </button>
        </div>
      </div>

      {bulkError && (
        <p role="alert">{bulkError}</p>
      )}

      {deleteError && (
        <p role="alert">{deleteError}</p>
      )}

      {completionError && (
        <p role="alert">{completionError}</p>
      )}

      {(submitError || deleteError || completionError || bulkError) && (
        <p className="recovery-hint">
          If a request may have reached the server,
          refresh your notes before retrying.
        </p>
      )}

      {notes.length === 0 && (
        <p>No notes found.</p>
      )}

      {notes.length > 0 && sortedNotes.length === 0 && (
        <p>No notes match your filters.</p>
      )}

      <div className="note-grid">
        {sortedNotes.map(note => (
          <DatabaseNoteCard
            key={note.id}
            note={note}
            busy={busy}
            togglingId={togglingId}
            deletingId={deletingId}
            onToggleComplete={handleToggleComplete}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </section>
  );
}

export default DatabaseNotes;
