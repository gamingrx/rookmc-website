export interface Env {
  DB: D1Database;
  ROOKMC_INGEST_TOKEN: string;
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
            COALESCE(MAX(ps.total_playtime_seconds),0) AS playtimeSeconds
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
          SELECT player_uuid AS uuid, player_name AS name,
            COALESCE(NULLIF(prefix,''), 'PLAYER') AS tag,
            tier, COALESCE(kills,0) AS kills,
            COALESCE(wins,0) AS wins,
            COALESCE(streak,0) AS streak,
            COALESCE(elo,0) AS elo,
            COALESCE(deaths,0) AS deaths
          FROM ladder_stats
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
          player_uuid AS uuid,
          MAX(player_name) AS name,
          COALESCE(MAX(NULLIF(prefix,'')), 'PLAYER') AS tag,
          COALESCE(SUM(kills),0) AS kills,
          COALESCE(SUM(deaths),0) AS deaths,
          COALESCE(SUM(wins),0) AS wins,
          COALESCE(SUM(losses),0) AS losses,
          COALESCE(MAX(streak),0) AS streak,
          COALESCE(MAX(elo),0) AS elo
        FROM ladder_stats
        WHERE player_name LIKE ? COLLATE NOCASE
        GROUP BY player_uuid
        ORDER BY
          CASE WHEN LOWER(MAX(player_name)) = LOWER(?) THEN 0 ELSE 1 END,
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
          SELECT total_playtime_seconds AS playtimeSeconds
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
              player_uuid, player_name, total_playtime_seconds, updated_at
            )
            VALUES (?, ?, ?, ?)
            ON CONFLICT(player_uuid) DO UPDATE SET
              player_name = excluded.player_name,
              total_playtime_seconds = MAX(
                player_stats.total_playtime_seconds,
                excluded.total_playtime_seconds
              ),
              updated_at = excluded.updated_at
          `,
            ).bind(uuid, name, playtimeSeconds, now),
          );

          playtimeSaved.add(uuid);
        }

        const ladder = String(p.ladder || "").toLowerCase();
        const elo = Number(p.elo);

        if (
          !uuid ||
          !name ||
          !ladders.has(ladder) ||
          ladder === "overall" ||
          !Number.isFinite(elo)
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
            Math.round(elo),
            p.wins ?? null,
            p.losses ?? null,
            p.kills ?? null,
            p.deaths ?? null,
            p.streak ?? null,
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

        const playedAt = m.playedAt ? String(m.playedAt) : now;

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
            m.eloBefore ?? null,
            m.eloAfter ?? null,
            m.eloDelta ?? null,
            m.durationSeconds ?? null,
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
