import pool from "./database.mjs";

let connection;

try {
  connection = await pool.getConnection();

  console.log("Connected to MariaDB");

  const rows = await connection.query(`
    SELECT
      id,
      title,
      content,
      created_at,
      updated_at
    FROM notes
  `);

  console.log("Database notes:");
  console.log(rows);
} catch (error) {
  console.error("Database test failed:");
  console.error(error.message);
} finally {
  if (connection) {
    connection.release();
  }

  await pool.end();
}