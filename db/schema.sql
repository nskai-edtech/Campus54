CREATE TABLE IF NOT EXISTS registrations (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  email       TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  gender      TEXT NOT NULL,
  age_range   TEXT NOT NULL,
  country     TEXT NOT NULL,
  org         TEXT NOT NULL,
  lang        TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  email_sent  INTEGER NOT NULL DEFAULT 0
);
