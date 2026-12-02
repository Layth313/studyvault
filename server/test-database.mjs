import pool from "./database.mjs";

let connection;

try {
  connection = await pool.getConnection();
  await connection.query("SELECT 1 AS connected");
  await connection.query("SELECT id, title, content, category, priority, completed, created_at, updated_at FROM notes LIMIT 0");
  console.log("Database connection and notes schema verified.");
} catch (error) {
  console.error("Database check failed:", error.message);
  process.exitCode = 1;
} finally {
  if (connection) {
    connection.release();
  }
  await pool.end();
}
