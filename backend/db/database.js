import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { DatabaseSync } from "node:sqlite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, "../data");
const dbPath = path.join(dataDir, "app.db");

fs.mkdirSync(dataDir, { recursive: true });

const db = new DatabaseSync(dbPath);

export function initDatabase() {
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS login_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      logged_in_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS analysis_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      code TEXT NOT NULL,
      mode TEXT NOT NULL,
      language TEXT NOT NULL,
      difficulty TEXT,
      one_line_summary TEXT,
      explanation TEXT,
      key_points TEXT,
      line_by_line TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
}

export function createOrUpdateUser(name, email) {
  const safeName = String(name || "").trim();
  const safeEmail = String(email || "").trim().toLowerCase();

  const existing = db
    .prepare("SELECT id, name, email, created_at FROM users WHERE email = ?")
    .get(safeEmail);

  if (existing) {
    if (existing.name !== safeName && safeName) {
      db.prepare("UPDATE users SET name = ? WHERE id = ?").run(safeName, existing.id);
      return { ...existing, name: safeName };
    }
    return existing;
  }

  const insert = db
    .prepare("INSERT INTO users (name, email) VALUES (?, ?)")
    .run(safeName, safeEmail);

  return {
    id: Number(insert.lastInsertRowid),
    name: safeName,
    email: safeEmail,
  };
}

export function recordLogin(userId) {
  const insert = db
    .prepare("INSERT INTO login_history (user_id) VALUES (?)")
    .run(Number(userId));

  return {
    id: Number(insert.lastInsertRowid),
    userId: Number(userId),
  };
}

export function saveAnalysis(entry) {
  db.prepare(
    `INSERT INTO analysis_history
      (user_id, code, mode, language, difficulty, one_line_summary, explanation, key_points, line_by_line)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    Number(entry.userId),
    entry.code,
    entry.mode,
    entry.language,
    entry.difficulty || null,
    entry.oneLineSummary || null,
    entry.explanation || null,
    JSON.stringify(entry.keyPoints || []),
    JSON.stringify(entry.lineByLine || [])
  );
}

export function getLoginHistory(userId, limit = 20) {
  return db
    .prepare(
      `SELECT id, user_id as userId, logged_in_at as loggedInAt
       FROM login_history
       WHERE user_id = ?
       ORDER BY id DESC
       LIMIT ?`
    )
    .all(Number(userId), Number(limit));
}

export function getAnalysisHistory(userId, limit = 20) {
  const rows = db
    .prepare(
      `SELECT
        id,
        user_id as userId,
        code,
        mode,
        language,
        difficulty,
        one_line_summary as oneLineSummary,
        explanation,
        key_points as keyPoints,
        line_by_line as lineByLine,
        created_at as createdAt
      FROM analysis_history
      WHERE user_id = ?
      ORDER BY id DESC
      LIMIT ?`
    )
    .all(Number(userId), Number(limit));

  return rows.map((row) => ({
    ...row,
    keyPoints: JSON.parse(row.keyPoints || "[]"),
    lineByLine: JSON.parse(row.lineByLine || "[]"),
  }));
}
