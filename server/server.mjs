import express from "express";
import pool from "./database.mjs";

const app = express();
const PORT = 3000;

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

app.use(express.json());

// Convert a database row into an application note
function mapNote(row) {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    category: row.category,
    priority: row.priority,
    completed: Number(row.completed) === 1,
    createdAt: new Date(row.created_at).getTime(),
    updatedAt: new Date(row.updated_at).getTime()
  };
}

// Validate note information
function validateNote(note) {
  const { title, content, category, priority, completed } = note;

  if (
    typeof title !== "string" ||
    typeof content !== "string" ||
    !title.trim() ||
    !content.trim()
  ) {
    return "Title and content are required";
  }

  if (
    title.trim().length > MAX_TITLE_LENGTH ||
    content.trim().length > MAX_CONTENT_LENGTH
  ) {
    return "Title or content exceeds the character limit";
  }

  if (!CATEGORIES.includes(category)) {
    return "Invalid category";
  }

  if (!PRIORITIES.includes(priority)) {
    return "Invalid priority";
  }

  if (typeof completed !== "boolean") {
    return "Completed must be a boolean";
  }

  return null;
}

app.get("/", (_request, response) => {
  response.send("StudyVault API is running");
});

// Get every note
app.get("/api/notes", async (_request, response) => {
  let connection;

  try {
    connection = await pool.getConnection();

    const rows = await connection.query(`
      SELECT
        id, title, content,
        category, priority, completed,
        created_at, updated_at
      FROM notes
      ORDER BY created_at DESC, id DESC
    `);

    response.json(rows.map(mapNote));
  } catch (error) {
    console.error("Failed to load notes:", error.message);

    response.status(500).json({
      error: "Failed to load notes"
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// Get one note
app.get("/api/notes/:id", async (request, response) => {
  const id = Number(request.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return response.status(400).json({
      error: "Invalid note ID"
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();

    const rows = await connection.query(
      `
        SELECT
          id, title, content,
          category, priority, completed,
          created_at, updated_at
        FROM notes
        WHERE id = ?
      `,
      [id]
    );

    if (!rows[0]) {
      return response.status(404).json({
        error: "Note not found"
      });
    }

    response.json(mapNote(rows[0]));
  } catch (error) {
    console.error("Failed to load note:", error.message);

    response.status(500).json({
      error: "Failed to load note"
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// Create a note
app.post("/api/notes", async (request, response) => {
  const {
    title,
    content,
    category = "General",
    priority = "Medium",
    completed = false
  } = request.body ?? {};

  const note = {
    title,
    content,
    category,
    priority,
    completed
  };

  const validationError = validateNote(note);

  if (validationError) {
    return response.status(400).json({
      error: validationError
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();

    const result = await connection.query(
      `
        INSERT INTO notes
          (title, content, category, priority, completed)
        VALUES (?, ?, ?, ?, ?)
      `,
      [
        title.trim(),
        content.trim(),
        category,
        priority,
        completed
      ]
    );

    const id = Number(result.insertId);

    const rows = await connection.query(
      `
        SELECT
          id, title, content,
          category, priority, completed,
          created_at, updated_at
        FROM notes
        WHERE id = ?
      `,
      [id]
    );

    response.status(201).json(mapNote(rows[0]));
  } catch (error) {
    console.error("Failed to create note:", error.message);

    response.status(500).json({
      error: "Failed to create note"
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// Update a note
app.put("/api/notes/:id", async (request, response) => {
  const id = Number(request.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return response.status(400).json({
      error: "Invalid note ID"
    });
  }

  const {
    title,
    content,
    category,
    priority,
    completed
  } = request.body ?? {};

  const note = {
    title,
    content,
    category,
    priority,
    completed
  };

  const validationError = validateNote(note);

  if (validationError) {
    return response.status(400).json({
      error: validationError
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();

    await connection.query(
      `
        UPDATE notes
        SET
          title = ?,
          content = ?,
          category = ?,
          priority = ?,
          completed = ?
        WHERE id = ?
      `,
      [
        title.trim(),
        content.trim(),
        category,
        priority,
        completed,
        id
      ]
    );

    const rows = await connection.query(
      `
        SELECT
          id, title, content,
          category, priority, completed,
          created_at, updated_at
        FROM notes
        WHERE id = ?
      `,
      [id]
    );

    if (!rows[0]) {
      return response.status(404).json({
        error: "Note not found"
      });
    }

    response.status(200).json(mapNote(rows[0]));
  } catch (error) {
    console.error("Failed to update note:", error.message);

    response.status(500).json({
      error: "Failed to update note"
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// Delete a note
app.delete("/api/notes/:id", async (request, response) => {
  const id = Number(request.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return response.status(400).json({
      error: "Invalid note ID"
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();

    const result = await connection.query(
      "DELETE FROM notes WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return response.status(404).json({
        error: "Note not found"
      });
    }

    response.status(200).json({
      message: "Note deleted successfully",
      id
    });
  } catch (error) {
    console.error("Failed to delete note:", error.message);

    response.status(500).json({
      error: "Failed to delete note"
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(`Server running at http://127.0.0.1:${PORT}`);
});
