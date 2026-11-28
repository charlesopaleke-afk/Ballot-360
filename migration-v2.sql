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
