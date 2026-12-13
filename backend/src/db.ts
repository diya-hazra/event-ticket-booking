import Database from "better-sqlite3";

export type Db = Database.Database;
/** Runs `work` atomically: every write succeeds or none do. */
export type Transaction = <T>(work: () => T) => T;

export const transactionFor = (db: Db): Transaction => (work) => db.transaction(work).immediate();

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin'))
);
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL COLLATE NOCASE,
  name TEXT NOT NULL,
  venue TEXT NOT NULL,
  category TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  price_paise INTEGER NOT NULL CHECK (price_paise >= 0),
  seats_available INTEGER NOT NULL CHECK (seats_available >= 0),
  deleted_at TEXT
);
-- Codes are unique among live events; deleting an event frees its code.
CREATE UNIQUE INDEX IF NOT EXISTS events_live_code ON events (code) WHERE deleted_at IS NULL;
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users (id),
  event_id INTEGER NOT NULL REFERENCES events (id),
  tickets INTEGER NOT NULL CHECK (tickets >= 1),
  total_paise INTEGER NOT NULL,
  booked_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled'))
);
`;

/** Opens (and if needed creates) the SQLite database file. */
export function openDatabase(file: string): Db {
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(SCHEMA);
  return db;
}
