CREATE TABLE IF NOT EXISTS player_stats (
  player_uuid TEXT PRIMARY KEY,
  player_name TEXT NOT NULL,
  total_playtime_seconds INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_player_stats_playtime
ON player_stats(total_playtime_seconds DESC);
