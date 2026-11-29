import express from "express";
import pool from "./database.mjs";

const app = express();
const PORT = 3000;

app.use(express.json());

app.get("/", (request, response) => {
  response.send("StudyVault API is running");
});

// Get every note from MariaDB
app.get("/api/notes", async (request, response) => {
  let connection;

  try {
    connection = await pool.getConnection();

    const rows = await connection.query(`
      SELECT
        id,
        title,
        content,
        created_at,
        updated_at
      FROM notes
      ORDER BY created_at DESC
    `);

    response.json(rows);
  } catch (error) {
    console.error("Failed to load notes:");
    console.error(error.message);

    response.status(500).json({
      error: "Failed to load notes"
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// Get one note from MariaDB using its ID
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
          id,
          title,
          content,
          created_at,
          updated_at
        FROM notes
        WHERE id = ?
      `,
      [id]
    );

    const note = rows[0];

    if (!note) {
      return response.status(404).json({
        error: "Note not found"
      });
    }

    response.json(note);
  } catch (error) {
    console.error("Failed to load note:");
    console.error(error.message);

    response.status(500).json({
      error: "Failed to load note"
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});