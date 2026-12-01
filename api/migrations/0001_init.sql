CREATE TABLE IF NOT EXISTS ladder_stats (
  player_uuid TEXT NOT NULL,
  player_name TEXT NOT NULL,
  ladder TEXT NOT NULL,
  elo INTEGER,
  wins INTEGER,
  losses INTEGER,
  kills INTEGER,
  deaths INTEGER,
  streak INTEGER,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (player_uuid, ladder)
);
CREATE INDEX IF NOT EXISTS idx_ladder_elo ON ladder_stats(ladder, elo DESC);
CREATE INDEX IF NOT EXISTS idx_player_uuid ON ladder_stats(player_uuid);
