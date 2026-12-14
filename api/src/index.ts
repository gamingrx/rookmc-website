export interface Env {
  DB: D1Database;
  ROOKMC_INGEST_TOKEN: string;
  ROOKMC_VERIFY_BOT_TOKEN: string;
  ROOKMC_VERIFY_SERVER_TOKEN: string;
}

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
  "Access-Control-Max-Age": "86400",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...cors,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });

const ladders = new Set([
  "overall",
  "sword",
  "axe",
  "archer",
  "crystal",
  "tntcart",
  "mace",
  "spearmace",
  "spearelytra",
  "builduhc",
  "diamondpotion",
  "netheritepotion",
  "creeper",
  "smpkit",
  "spleef",
  "sumo",
]);

const validResult = new Set(["win", "loss", "draw", "unknown"]);

const validNonNegativeInteger = (value: unknown): number | null => {
  if (value === null || value === undefined) return null;
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0
  ) return null;
  return value;
};

const validNullableInteger = (value: unknown): number | null => {
  if (value === null || value === undefined) return null;
  if (typeof value !== "number" || !Number.isSafeInteger(value)) return null;
  return value;
};

const validTimestamp = (value: unknown, fallback: string): string => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)
  ) return fallback;

  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return fallback;
  return new Date(timestamp).toISOString();
};

const verifyAuth = async (
  request: Request,
  expectedToken: string,
): Promise<boolean> => {
  if (!expectedToken) return false;

  const supplied = request.headers.get("Authorization") || "";
  const expected = `Bearer ${expectedToken}`;
  const encoder = new TextEncoder();

  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(supplied)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);

  const x = new Uint8Array(a);
  const y = new Uint8Array(b);

  let diff = 0;
  for (let i = 0; i < x.length; i++) {
    diff |= x[i] ^ y[i];
  }

  return diff === 0;
};

const sha256 = async (value: string): Promise<string> => {
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );

  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
};

const generateVerificationCode = (): string => {
  const bytes = crypto.getRandomValues(new Uint8Array(8));

  const hex = Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();

  return `${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}-${hex.slice(12)}`;
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);

    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({
        ok: true,
        service: "rookmc-api",
        time: new Date().toISOString(),
      });
    }

    if (url.pathname === "/api/leaderboard" && request.method === "GET") {
      const ladder = (
        url.searchParams.get("ladder") || "overall"
      ).toLowerCase();

      if (!ladders.has(ladder)) {
        return json({ error: "Unknown ladder", ladders: [...ladders] }, 400);
      }

      let result;

      if (ladder === "overall") {
        result = await env.DB.prepare(
          `
          SELECT ladder_stats.player_uuid AS uuid, MAX(ladder_stats.player_name) AS name,
            COALESCE(MAX(NULLIF(prefix,'')), 'PLAYER') AS tag,
            NULL AS tier,
            COALESCE(SUM(kills),0) AS kills,
            COALESCE(SUM(wins),0) AS wins,
            COALESCE(MAX(streak),0) AS streak,
            COALESCE(MAX(elo),0) AS elo,
            COALESCE(SUM(deaths),0) AS deaths,
            COALESCE(MAX(ps.total_playtime_seconds),0) AS playtimeSeconds,
          MAX(ps.skin_url) AS skinUrl
          FROM ladder_stats
          LEFT JOIN player_stats ps
            ON ps.player_uuid = ladder_stats.player_uuid
          GROUP BY ladder_stats.player_uuid
          ORDER BY elo DESC, wins DESC
          LIMIT 100
        `,
        ).all();
      } else {
        result = await env.DB.prepare(
          `
          SELECT ladder_stats.player_uuid AS uuid,
            ladder_stats.player_name AS name,
            COALESCE(NULLIF(ladder_stats.prefix,''), 'PLAYER') AS tag,
            tier, COALESCE(kills,0) AS kills,
            COALESCE(wins,0) AS wins,
            COALESCE(streak,0) AS streak,
            COALESCE(elo,0) AS elo,
            COALESCE(deaths,0) AS deaths,
            ps.skin_url AS skinUrl
          FROM ladder_stats
          LEFT JOIN player_stats ps
            ON ps.player_uuid = ladder_stats.player_uuid
          WHERE ladder = ?
          ORDER BY elo DESC, wins DESC
          LIMIT 100
        `,
        )
          .bind(ladder)
          .all();
      }

      const players = (result.results || []).map((r: any) => ({
        ...r,
        kdr:
          r.deaths > 0
            ? Number((r.kills / r.deaths).toFixed(2))
            : Number(r.kills || 0),
        trend: "same",
      }));

      const newest = await env.DB.prepare(
        "SELECT MAX(updated_at) AS updatedAt FROM ladder_stats",
      ).first();

      return json({
        ladder,
        players,
        updatedAt: newest?.updatedAt || null,
      });
    }

    if (url.pathname === "/api/search" && request.method === "GET") {
      const name = (url.searchParams.get("name") || "").trim().slice(0, 16);

      if (name.length < 2) {
        return json({ error: "Enter at least 2 characters" }, 400);
      }

      const result = await env.DB.prepare(
        `
        SELECT
          ladder_stats.player_uuid AS uuid,
          MAX(ladder_stats.player_name) AS name,
          COALESCE(MAX(NULLIF(prefix,'')), 'PLAYER') AS tag,
          COALESCE(SUM(kills),0) AS kills,
          COALESCE(SUM(deaths),0) AS deaths,
          COALESCE(SUM(wins),0) AS wins,
          COALESCE(SUM(losses),0) AS losses,
          COALESCE(MAX(streak),0) AS streak,
          COALESCE(MAX(ladder_stats.elo),0) AS elo,
          MAX(ps.skin_url) AS skinUrl
        FROM ladder_stats
        LEFT JOIN player_stats ps
          ON ps.player_uuid = ladder_stats.player_uuid
        WHERE ladder_stats.player_name LIKE ? COLLATE NOCASE
        GROUP BY ladder_stats.player_uuid
        ORDER BY
          CASE WHEN LOWER(MAX(ladder_stats.player_name)) = LOWER(?) THEN 0 ELSE 1 END,
          name COLLATE NOCASE
        LIMIT 20
      `,
      )
        .bind(`%${name}%`, name)
        .all();

      const players = (result.results || []).map((r: any) => ({
        ...r,
        kdr:
          r.deaths > 0
            ? Number((r.kills / r.deaths).toFixed(2))
            : Number(r.kills || 0),
      }));

      return json({ players });
    }

    if (url.pathname === "/api/player" && request.method === "GET") {
      const uuid = url.searchParams.get("uuid");

      if (!uuid) return json({ error: "uuid is required" }, 400);

      const [stats, history, playtime] = await Promise.all([
        env.DB.prepare(
          `
          SELECT * FROM ladder_stats
          WHERE player_uuid = ?
          ORDER BY ladder
        `,
        )
          .bind(uuid)
          .all(),

        env.DB.prepare(
          `
          SELECT match_id AS matchId,
            player_name AS playerName,
            opponent_uuid AS opponentUuid,
            opponent_name AS opponentName,
            ladder, result, score,
            elo_before AS eloBefore,
            elo_after AS eloAfter,
            elo_delta AS eloDelta,
            duration_seconds AS durationSeconds,
            ranked, played_at AS playedAt
          FROM match_history
          WHERE player_uuid = ?
          ORDER BY played_at DESC
          LIMIT 50
        `,
        )
          .bind(uuid)
          .all(),
        env.DB.prepare(
          `
          SELECT
            total_playtime_seconds AS playtimeSeconds,
            skin_url AS skinUrl
          FROM player_stats
          WHERE player_uuid = ?
        `,
        )
          .bind(uuid)
          .first(),
      ]);

      return json({
        uuid,
        ladders: stats.results || [],
        matchHistory: history.results || [],
        playtimeSeconds: playtime?.playtimeSeconds ?? 0,
        skinUrl: playtime?.skinUrl ?? null,
      });
    }


    // Discord bot: create a one-time verification code.
    if (url.pathname === "/api/verify/code" && request.method === "POST") {
      if (!(await verifyAuth(request, env.ROOKMC_VERIFY_BOT_TOKEN))) {
        return json({ error: "Unauthorized" }, 401);
      }

      let body: any;
      try {
        body = await request.json();
      } catch {
        return json({ error: "Invalid JSON" }, 400);
      }

      const discordId = body?.discordId;
      if (
        typeof discordId !== "string" ||
        !/^\d{17,20}$/.test(discordId)
      ) {
        return json({ error: "Invalid Discord ID" }, 400);
      }

      const code = generateVerificationCode();
      const codeHash = await sha256(code);
      const now = Math.floor(Date.now() / 1000);
      const expiresAt = now + 300;

      await env.DB.batch([
        env.DB.prepare(
          "DELETE FROM discord_verification_codes WHERE expires_at <= ?",
        ).bind(now),
        env.DB.prepare(
          "DELETE FROM discord_verification_codes WHERE discord_id = ?",
        ).bind(discordId),
        env.DB.prepare(
          `INSERT INTO discord_verification_codes
           (code_hash, discord_id, expires_at, created_at)
           VALUES (?, ?, ?, ?)`,
        ).bind(codeHash, discordId, expiresAt, now),
      ]);

      return json({
        ok: true,
        code,
        expiresIn: 300,
      });
    }

    // PvP Minecraft server: redeem a one-time verification code.
    if (url.pathname === "/api/verify/redeem" && request.method === "POST") {
      if (!(await verifyAuth(request, env.ROOKMC_VERIFY_SERVER_TOKEN))) {
        return json({ error: "Unauthorized" }, 401);
      }

      let body: any;
      try {
        body = await request.json();
      } catch {
        return json({ error: "Invalid JSON" }, 400);
      }

      const code =
        typeof body?.code === "string" ? body.code.trim().toUpperCase() : "";
      const uuid =
        typeof body?.uuid === "string" ? body.uuid.toLowerCase() : "";
      const name = body?.name;

      if (!/^[A-F0-9]{4}(?:-[A-F0-9]{4}){3}$/.test(code)) {
        return json({ error: "Invalid or expired code" }, 400);
      }

      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(uuid) ||
        typeof name !== "string" ||
        !/^[A-Za-z0-9_]{1,16}$/.test(name)
      ) {
        return json({ error: "Invalid Minecraft account" }, 400);
      }

      const now = Math.floor(Date.now() / 1000);
      const codeHash = await sha256(code);

      const verification = await env.DB.prepare(
        `SELECT discord_id
         FROM discord_verification_codes
         WHERE code_hash = ? AND expires_at > ?`,
      )
        .bind(codeHash, now)
        .first<{ discord_id: string }>();

      if (!verification) {
        return json({ error: "Invalid or expired code" }, 400);
      }

      const results = await env.DB.batch([
        env.DB.prepare(
          `INSERT OR IGNORE INTO discord_minecraft_links
           (discord_id, minecraft_uuid, minecraft_name, linked_at)
           SELECT discord_id, ?, ?, ?
           FROM discord_verification_codes
           WHERE code_hash = ? AND expires_at > ?
             AND NOT EXISTS (
               SELECT 1 FROM discord_minecraft_links
               WHERE discord_id = ?
                  OR minecraft_uuid = ?
             )`,
        ).bind(
          uuid,
          name,
          new Date().toISOString(),
          codeHash,
          now,
          verification.discord_id,
          uuid,
        ),
        env.DB.prepare(
          `DELETE FROM discord_verification_codes
           WHERE code_hash = ?
             AND EXISTS (
               SELECT 1 FROM discord_minecraft_links
               WHERE discord_id = ? AND minecraft_uuid = ?
             )`,
        ).bind(codeHash, verification.discord_id, uuid),
      ]);

      if (results[0].meta.changes !== 1) {
        return json({
          error: "Account already linked or code already used",
        }, 409);
      }

      // This server token is installed only on the PvP backend.
      return json({
        ok: true,
        linked: true,
        reward: "vip_community",
      });
    }

    if (url.pathname === "/api/ingest" && request.method === "POST") {
      const auth = request.headers.get("Authorization") || "";

      if (
        !env.ROOKMC_INGEST_TOKEN ||
        auth !== `Bearer ${env.ROOKMC_INGEST_TOKEN}`
      ) {
        return json({ error: "Unauthorized" }, 401);
      }

      let body: any;

      try {
        body = await request.json();
      } catch {
        return json({ error: "Invalid JSON" }, 400);
      }

      if (!Array.isArray(body.players) || body.players.length > 250) {
        return json({ error: "players must be an array (max 250)" }, 400);
      }

      const matches = body.matches ?? [];

      if (!Array.isArray(matches) || matches.length > 500) {
        return json({ error: "matches must be an array (max 500)" }, 400);
      }

      const now = new Date().toISOString();
      const statements: D1PreparedStatement[] = [];
      const playtimeSaved = new Set<string>();

      for (const p of body.players) {
        const uuid = String(p.uuid || "").trim();
        const name = String(p.name || "")
          .trim()
          .slice(0, 16);
        const playtimeSeconds = Number(p.playtimeSeconds);
        const skinUrl = String(p.skinUrl || "").trim();
        const safeSkinUrl = skinUrl.startsWith(
          "https://textures.minecraft.net/texture/"
        ) ? skinUrl : null;

        if (
          uuid &&
          name &&
          !playtimeSaved.has(uuid) &&
          Number.isSafeInteger(playtimeSeconds) &&
          playtimeSeconds >= 0
        ) {
          statements.push(
            env.DB.prepare(
              `
            INSERT INTO player_stats (
              player_uuid, player_name, total_playtime_seconds, skin_url, updated_at
            )
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(player_uuid) DO UPDATE SET
              player_name = excluded.player_name,
              total_playtime_seconds = MAX(
                player_stats.total_playtime_seconds,
                excluded.total_playtime_seconds
              ),
              skin_url = COALESCE(
                NULLIF(excluded.skin_url, ''),
                player_stats.skin_url
              ),
              updated_at = excluded.updated_at
          `,
            ).bind(uuid, name, playtimeSeconds, safeSkinUrl, now),
          );

          playtimeSaved.add(uuid);
        }

        const ladder = String(p.ladder || "").toLowerCase();
        const elo = Number(p.elo);
        const wins = validNonNegativeInteger(p.wins);
        const losses = validNonNegativeInteger(p.losses);
        const kills = validNonNegativeInteger(p.kills);
        const deaths = validNonNegativeInteger(p.deaths);
        const streak = validNonNegativeInteger(p.streak);

        if (
          !uuid ||
          !name ||
          !ladders.has(ladder) ||
          ladder === "overall" ||
          !Number.isSafeInteger(elo) ||
          (p.wins != null && wins === null) ||
          (p.losses != null && losses === null) ||
          (p.kills != null && kills === null) ||
          (p.deaths != null && deaths === null) ||
          (p.streak != null && streak === null)
        )
          continue;

        statements.push(
          env.DB.prepare(
            `
          INSERT INTO ladder_stats (
            player_uuid, player_name, ladder, elo,
            wins, losses, kills, deaths, streak,
            prefix, tier, updated_at
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(player_uuid, ladder) DO UPDATE SET
            player_name=excluded.player_name,
            elo=excluded.elo,
            prefix=COALESCE(excluded.prefix, ladder_stats.prefix),
            tier=COALESCE(excluded.tier, ladder_stats.tier),
            wins=COALESCE(excluded.wins, ladder_stats.wins),
            losses=COALESCE(excluded.losses, ladder_stats.losses),
            kills=COALESCE(excluded.kills, ladder_stats.kills),
            deaths=COALESCE(excluded.deaths, ladder_stats.deaths),
            streak=COALESCE(excluded.streak, ladder_stats.streak),
            updated_at=excluded.updated_at
        `,
          ).bind(
            uuid,
            name,
            ladder,
            elo,
            wins,
            losses,
            kills,
            deaths,
            streak,
            p.prefix ?? null,
            p.tier ?? null,
            now,
          ),
        );
      }

      for (const m of matches) {
        const matchId = String(m.matchId || "")
          .trim()
          .slice(0, 128);
        const uuid = String(m.playerUuid || "").trim();
        const name = String(m.playerName || "")
          .trim()
          .slice(0, 16);
        const ladder = String(m.ladder || "").toLowerCase();
        const result = String(m.result || "unknown").toLowerCase();

        if (
          !matchId ||
          !uuid ||
          !name ||
          !ladders.has(ladder) ||
          ladder === "overall" ||
          !validResult.has(result)
        )
          continue;

        const playedAt = validTimestamp(m.playedAt, now);
        const eloBefore = validNullableInteger(m.eloBefore);
        const eloAfter = validNullableInteger(m.eloAfter);
        const eloDelta = validNullableInteger(m.eloDelta);
        const durationSeconds = validNonNegativeInteger(m.durationSeconds);

        if (
          (m.eloBefore != null && eloBefore === null) ||
          (m.eloAfter != null && eloAfter === null) ||
          (m.eloDelta != null && eloDelta === null) ||
          (m.durationSeconds != null && durationSeconds === null)
        )
          continue;

        statements.push(
          env.DB.prepare(
            `
          INSERT INTO match_history (
            match_id, player_uuid, player_name,
            opponent_uuid, opponent_name, ladder,
            result, score, elo_before, elo_after,
            elo_delta, duration_seconds, ranked, played_at
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(match_id, player_uuid) DO UPDATE SET
            player_name=excluded.player_name,
            opponent_uuid=excluded.opponent_uuid,
            opponent_name=excluded.opponent_name,
            ladder=excluded.ladder,
            result=excluded.result,
            score=excluded.score,
            elo_before=excluded.elo_before,
            elo_after=excluded.elo_after,
            elo_delta=excluded.elo_delta,
            duration_seconds=excluded.duration_seconds,
            ranked=excluded.ranked,
            played_at=excluded.played_at
        `,
          ).bind(
            matchId,
            uuid,
            name,
            m.opponentUuid ?? null,
            m.opponentName ?? null,
            ladder,
            result,
            m.score ?? null,
            eloBefore,
            eloAfter,
            eloDelta,
            durationSeconds,
            m.ranked ? 1 : 0,
            playedAt,
          ),
        );
      }

      if (statements.length) {
        await env.DB.batch(statements);
      }

      return json({
        ok: true,
        receivedPlayers: body.players.length,
        receivedMatches: matches.length,
        saved: statements.length,
        updatedAt: now,
      });
    }

    return json({ error: "Not found" }, 404);
  },
};
