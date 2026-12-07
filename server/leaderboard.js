'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

function createStore(dbPath) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL');
  db.exec('PRAGMA busy_timeout = 5000');
  db.exec(`
    CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      character TEXT NOT NULL,
      role TEXT NOT NULL,
      mode TEXT NOT NULL DEFAULT 'both',
      score INTEGER NOT NULL,
      spelling INTEGER NOT NULL DEFAULT 0,
      duration_ms INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      ip_hash TEXT NOT NULL DEFAULT ''
    );
    CREATE INDEX IF NOT EXISTS idx_scores_top
      ON scores(score DESC, spelling DESC, duration_ms ASC, created_at ASC);
    CREATE INDEX IF NOT EXISTS idx_scores_recent
      ON scores(created_at DESC, score DESC, spelling DESC, duration_ms ASC);
  `);
  const columns = db.prepare('PRAGMA table_info(scores)').all();
  if (
    !columns.some(function (column) {
      return column.name === 'mode';
    })
  ) {
    db.exec("ALTER TABLE scores ADD COLUMN mode TEXT NOT NULL DEFAULT 'both'");
  }

  const insertStatement = db.prepare(`
    INSERT INTO scores (name, character, role, mode, score, spelling, duration_ms, ip_hash)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const topStatement = db.prepare(`
    SELECT id, name, character, role, mode, score, spelling, duration_ms, created_at
    FROM scores
    ORDER BY score DESC, spelling DESC, duration_ms ASC, created_at ASC
    LIMIT ?
  `);
  const topSinceStatement = db.prepare(`
    SELECT id, name, character, role, mode, score, spelling, duration_ms, created_at
    FROM scores
    WHERE created_at >= ?
    ORDER BY score DESC, spelling DESC, duration_ms ASC, created_at ASC
    LIMIT ?
  `);
  const rankStatement = db.prepare(`
    SELECT COUNT(*) AS rank
    FROM scores
    WHERE score > ?
      OR (score = ? AND spelling > ?)
      OR (score = ? AND spelling = ? AND duration_ms < ?)
      OR (score = ? AND spelling = ? AND duration_ms = ? AND created_at < ?)
  `);
  const recentStatement = db.prepare(`
    SELECT id, name, character, role, mode, score, spelling, duration_ms, created_at
    FROM scores
    WHERE name = ? AND character = ? AND role = ? AND mode = ? AND score = ? AND duration_ms = ?
      AND created_at >= strftime('%Y-%m-%dT%H:%M:%fZ','now','-60 seconds')
    ORDER BY created_at DESC
    LIMIT 1
  `);
  const byIdStatement = db.prepare(`
    SELECT id, name, character, role, mode, score, spelling, duration_ms, created_at
    FROM scores
    WHERE id = ?
  `);

  function mapRow(row) {
    return {
      id: row.id,
      name: row.name,
      character: row.character,
      role: row.role,
      mode: row.mode || 'both',
      score: row.score,
      spelling: row.spelling,
      durationMs: row.duration_ms,
      createdAt: row.created_at
    };
  }

  function top(limit, since) {
    const rows = since ? topSinceStatement.all(since, limit) : topStatement.all(limit);
    return rows.map(mapRow);
  }

  function rankFor(id) {
    const row = byIdStatement.get(id);
    if (!row) {
      return null;
    }
    const result = rankStatement.get(
      row.score,
      row.score,
      row.spelling,
      row.score,
      row.spelling,
      row.duration_ms,
      row.score,
      row.spelling,
      row.duration_ms,
      row.created_at
    );
    return { rank: Number(result.rank) + 1, entry: mapRow(row) };
  }

  function insert(entry, ipHash) {
    const recent = recentStatement.get(
      entry.name,
      entry.character,
      entry.role,
      entry.mode,
      entry.score,
      entry.durationMs
    );
    if (recent) {
      return { duplicate: true, entry: mapRow(recent) };
    }
    const result = insertStatement.run(
      entry.name,
      entry.character,
      entry.role,
      entry.mode,
      entry.score,
      entry.spelling,
      entry.durationMs,
      ipHash || ''
    );
    return { duplicate: false, entry: mapRow(byIdStatement.get(result.lastInsertRowid)) };
  }

  function close() {
    db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
    db.close();
  }

  return {
    top: top,
    insert: insert,
    rankFor: rankFor,
    close: close,
    db: db
  };
}

function hashIp(ip) {
  return crypto
    .createHash('sha256')
    .update('penalty-heroes:' + (ip || ''))
    .digest('hex')
    .slice(0, 24);
}

module.exports = {
  createStore,
  hashIp
};
