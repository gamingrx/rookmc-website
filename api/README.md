# RookMC stats API (Cloudflare Worker + D1)

Free-tier friendly API for the public site. Public GET endpoints; protected POST ingest.

## Deploy
1. Create a Cloudflare account and install Wrangler (`npm i -g wrangler`).
2. From this folder, log in: `wrangler login`.
3. Create D1: `wrangler d1 create rookmc-stats`; copy the database ID into `wrangler.toml`.
4. Apply schema: `wrangler d1 migrations apply rookmc-stats --remote`.
5. Set the ingest secret: `wrangler secret put ROOKMC_INGEST_TOKEN` (use a long random secret; keep it private).
6. Deploy: `wrangler deploy`.

## Endpoints
- `GET /api/health`
- `GET /api/leaderboard?ladder=sword` (also `overall`, `axe`, `bow`, `crystal`, `tntcart`, `netpot`, `mace`, `spearmace`, `spearelytra`, `builduhc`)
- `GET /api/player?uuid=<uuid>`
- `POST /api/ingest` with `Authorization: Bearer <secret>`

Example ingest payload:
```json
{
  "players": [
    { "uuid": "player-uuid", "name": "PlayerName", "ladder": "sword", "elo": 1850 },
    { "uuid": "player-uuid", "name": "PlayerName", "ladder": "mace", "elo": 1720 }
  ]
}
```

The ingest route accepts current Elo and optionally wins/losses/kills/deaths/streak. The bridge bundled with this project currently syncs Elo from configured PlaceholderAPI placeholders. Other stats can be added once their exact ZPP placeholders/API fields are confirmed.
