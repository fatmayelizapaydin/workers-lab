CREATE TABLE IF NOT EXISTS monitored_targets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  interval_seconds INTEGER NOT NULL DEFAULT 300,
  expected_status INTEGER NOT NULL DEFAULT 200,
  last_status TEXT NOT NULL DEFAULT 'unknown',
  last_checked_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS incidents (
  id TEXT PRIMARY KEY,
  target_id TEXT NOT NULL REFERENCES monitored_targets(id),
  title TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'sev2',
  state TEXT NOT NULL DEFAULT 'open',
  assigned_to TEXT,
  opened_at TEXT NOT NULL,
  acknowledged_at TEXT,
  resolved_at TEXT
);

CREATE TABLE IF NOT EXISTS oncall_rotations (
  id TEXT PRIMARY KEY,
  team_name TEXT NOT NULL,
  members_json TEXT NOT NULL,
  current_index INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_incidents_target_state
  ON incidents(target_id, state);
