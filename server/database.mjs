
import mariadb from "mariadb";
import { loadEnvFile } from "node:process";

// Load local database settings from server/.env (never commit this file).
loadEnvFile(new URL("./.env", import.meta.url));

const pool = mariadb.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT ?? 5)
});

export default pool;
