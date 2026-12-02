CREATE TABLE IF NOT EXISTS match_history (
  match_id TEXT NOT NULL,
  player_uuid TEXT NOT NULL,
  player_name TEXT NOT NULL,
  opponent_uuid TEXT,
  opponent_name TEXT,
  ladder TEXT NOT NULL,
  result TEXT NOT NULL,
  score TEXT,
  elo_before INTEGER,
  elo_after INTEGER,
  elo_delta INTEGER,
  duration_seconds INTEGER,
  ranked INTEGER NOT NULL DEFAULT 0,
  played_at TEXT NOT NULL,
  PRIMARY KEY (match_id, player_uuid)
);

CREATE INDEX IF NOT EXISTS idx_match_history_player
ON match_history(player_uuid, played_at DESC);

CREATE INDEX IF NOT EXISTS idx_match_history_ladder
ON match_history(ladder, played_at DESC);
