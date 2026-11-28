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

-- v2 contest and geographic tables. See migration-v2.sql for the full additive migration.
-- Ballot 360 v2: additive contest registry and geographic collation foundation.
CREATE TABLE IF NOT EXISTS contests (
 contest_id TEXT PRIMARY KEY,
 title TEXT NOT NULL,
 contest_type TEXT NOT NULL CHECK(contest_type IN ('presidential','governorship','senate','house_of_representatives')),
 election_cycle TEXT NOT NULL,
 state TEXT,
 geography_level TEXT NOT NULL CHECK(geography_level IN ('national','state','senatorial_district','federal_constituency')),
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','open','closed')),
 sort_order INTEGER NOT NULL DEFAULT 100,
 created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS election_areas (
 area_id TEXT PRIMARY KEY,
 parent_area_id TEXT REFERENCES election_areas(area_id),
 area_type TEXT NOT NULL CHECK(area_type IN ('national','state','senatorial_district','federal_constituency','local_government','ward','polling_unit')),
 area_name TEXT NOT NULL,
 state TEXT,
 source_note TEXT,
 UNIQUE(parent_area_id,area_type,area_name)
);
CREATE INDEX IF NOT EXISTS idx_election_areas_parent ON election_areas(parent_area_id);
CREATE INDEX IF NOT EXISTS idx_election_areas_state ON election_areas(state,area_type);
INSERT OR IGNORE INTO contests(contest_id,title,contest_type,election_cycle,state,geography_level,status,sort_order) VALUES
 ('presidential-demo','Presidential practice contest','presidential','EDUCATION-DEMO',NULL,'national','open',1),
 ('governorship-ogun-demo','Ogun State governorship practice contest','governorship','EDUCATION-DEMO','Ogun','state','open',2);
INSERT OR IGNORE INTO ballot_options(contest_id,option_id,label,enabled) VALUES
 ('presidential-demo','option_a','Sample option A',1),
 ('presidential-demo','option_b','Sample option B',1),
 ('presidential-demo','option_c','Sample option C',1),
 ('governorship-ogun-demo','option_a','Sample option A',1),
 ('governorship-ogun-demo','option_b','Sample option B',1),
 ('governorship-ogun-demo','option_c','Sample option C',1);
