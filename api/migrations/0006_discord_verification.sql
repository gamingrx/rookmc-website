CREATE TABLE IF NOT EXISTS discord_verification_codes (
    code_hash TEXT PRIMARY KEY,
    discord_id TEXT NOT NULL UNIQUE,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_verification_expiry
ON discord_verification_codes(expires_at);

CREATE TABLE IF NOT EXISTS discord_minecraft_links (
    discord_id TEXT PRIMARY KEY,
    minecraft_uuid TEXT NOT NULL UNIQUE,
    minecraft_name TEXT NOT NULL,
    linked_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_discord_minecraft_uuid
ON discord_minecraft_links(minecraft_uuid);
