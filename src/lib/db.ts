import * as SQLite from "expo-sqlite";

let opening: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  opening ??= openDatabase();
  return opening;
}

async function openDatabase(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync("mexo.db");
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS photos (
      id TEXT PRIMARY KEY NOT NULL,
      created_at INTEGER NOT NULL,
      description TEXT,
      uri TEXT,
      bytes BLOB
    );
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY NOT NULL,
      created_at INTEGER NOT NULL,
      role TEXT NOT NULL,
      text TEXT NOT NULL,
      photo_id TEXT
    );
  `);
  return db;
}
