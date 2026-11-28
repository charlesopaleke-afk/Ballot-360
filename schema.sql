PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS ballot_receipts (
  id TEXT PRIMARY KEY,
  contest_id TEXT NOT NULL,
  device_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(contest_id, device_hash)
);
-- Candidate choice is stored only in aggregate tallies, never beside device identifiers.
CREATE TABLE IF NOT EXISTS ballot_tallies (
  contest_id TEXT NOT NULL,
  option_id TEXT NOT NULL,
  votes INTEGER NOT NULL DEFAULT 0 CHECK(votes >= 0),
  PRIMARY KEY(contest_id, option_id)
);
CREATE TABLE IF NOT EXISTS ip_rate_windows (
  ip_hash TEXT NOT NULL,
  window_start INTEGER NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(ip_hash, window_start)
);
CREATE INDEX IF NOT EXISTS idx_receipts_contest ON ballot_receipts(contest_id);
-- Only explicitly enabled contest options can receive demo submissions.
CREATE TABLE IF NOT EXISTS ballot_options (
  contest_id TEXT NOT NULL,
  option_id TEXT NOT NULL,
  label TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 1 CHECK(enabled IN (0,1)),
  PRIMARY KEY(contest_id, option_id)
);
INSERT OR IGNORE INTO ballot_options(contest_id,option_id,label,enabled) VALUES
 ('presidential-demo','option_a','Sample option A',1),
 ('presidential-demo','option_b','Sample option B',1),
 ('presidential-demo','option_c','Sample option C',1);
