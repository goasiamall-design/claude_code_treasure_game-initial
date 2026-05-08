import type { SqlJsStatic, Database } from 'sql.js';

// sql.js is loaded as a UMD global via <script src="/sql.js"> in index.html.
// Declaring it here so TypeScript knows the shape without a runtime import.
declare global {
  interface Window {
    initSqlJs: (config?: object) => Promise<SqlJsStatic>;
  }
}

const STORAGE_KEY = 'treasure_db';

function uint8ToBase64(data: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < data.length; i++) binary += String.fromCharCode(data[i]);
  return btoa(binary);
}

export function persist(database: Database) {
  localStorage.setItem(STORAGE_KEY, uint8ToBase64(database.export()));
}

// Promise cache — prevents race condition if initDB() is called concurrently.
let dbPromise: Promise<Database> | null = null;

export function initDB(): Promise<Database> {
  if (!dbPromise) dbPromise = createDB();
  return dbPromise;
}

async function createDB(): Promise<Database> {
  if (typeof window.initSqlJs !== 'function') {
    throw new Error('sql.js not loaded — make sure /sql.js script tag is in index.html');
  }

  const SQL = await window.initSqlJs({ locateFile: () => '/sql-wasm-browser.wasm' });

  let database: Database;
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const binary = Uint8Array.from(atob(saved), c => c.charCodeAt(0));
    database = new SQL.Database(binary);
  } else {
    database = new SQL.Database();
  }

  database.run(`
    CREATE TABLE IF NOT EXISTS users (
      id       INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT    UNIQUE NOT NULL,
      password TEXT    NOT NULL
    );
    CREATE TABLE IF NOT EXISTS scores (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id   INTEGER NOT NULL REFERENCES users(id),
      score     INTEGER NOT NULL,
      played_at TEXT    NOT NULL
    );
  `);
  persist(database);
  return database;
}
