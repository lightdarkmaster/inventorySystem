// Single shared SQLite connection for the whole Express server.
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import Database from 'better-sqlite3';

// Project root = one level above /server.
const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Load .env from the project root no matter where the process was started.
dotenv.config({ path: path.join(ROOT_DIR, '.env'), quiet: true });

const configuredPath = (process.env.DB_PATH ?? '').trim();
const DB_PATH = configuredPath
  ? path.resolve(ROOT_DIR, configuredPath)
  : path.join(ROOT_DIR, 'database', 'inventory.db');

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

let db;
try {
  db = new Database(DB_PATH);
  db.pragma('foreign_keys = ON');
  db.pragma('journal_mode = WAL');
} catch (error) {
  console.error(`[db] Could not open the SQLite database at ${DB_PATH}`);
  console.error(`[db] ${error.message}`);
  process.exit(1);
}

export { DB_PATH, ROOT_DIR };
export default db;
