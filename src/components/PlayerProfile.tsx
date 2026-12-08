import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Clock3,
  Swords,
  Trophy,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { Avatar } from "./shared";

const API_URL = (import.meta.env.VITE_ROOKMC_API_URL ?? "").replace(/\/$/, "");

type LadderStat = {
  ladder: string;
  elo: number | null;
  tier: string | null;
  wins: number | null;
  losses: number | null;
  kills: number | null;
  deaths: number | null;
  streak: number | null;
  prefix: string | null;
  player_name: string;
};

type Match = {
  matchId: string;
  playerName: string;
  opponentUuid: string | null;
  opponentName: string;
  ladder: string;
  result: string;
  score: string | null;
  eloBefore: number | null;
  eloAfter: number | null;
  eloDelta: number | null;
  durationSeconds: number | null;
  ranked: number;
  playedAt: string;
};

type ProfileData = {
  uuid: string;
  ladders: LadderStat[];
  matchHistory: Match[];
  playtimeSeconds?: number;
};

const ladderNames: Record<string, string> = {
  sword: "Sword",
  axe: "Axe",
  archer: "Archer",
  crystal: "Crystal",
  tntcart: "TNT Cart",
  mace: "Mace",
  spearmace: "Spear Mace",
  spearelytra: "Spear Elytra",
  builduhc: "Build UHC",
  diamondpotion: "Diamond Potion",
  netheritepotion: "Netherite Potion",
};

const number = (value: number | null | undefined) =>
  value == null ? "—" : value.toLocaleString("en-US");

const formatPlaytime = (seconds: number | undefined) => {
  const total = Math.max(0, Math.floor(seconds ?? 0));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
};

const date = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

const renderMinecraftPrefix = (prefix: string, tier?: string | null) => {
  const legacyColors: Record<string, string> = {
    "0": "#000000", "1": "#0000AA", "2": "#00AA00",
    "3": "#00AAAA", "4": "#AA0000", "5": "#AA00AA",
    "6": "#FFAA00", "7": "#AAAAAA", "8": "#555555",
    "9": "#5555FF", a: "#55FF55", b: "#55FFFF",
    c: "#FF5555", d: "#FF55FF", e: "#FFFF55",
    f: "#FFFFFF",
  };

  const miniColors: Record<string, string> = {
    black: "#000000", dark_blue: "#0000AA",
    dark_green: "#00AA00", dark_aqua: "#00AAAA",
    dark_red: "#AA0000", dark_purple: "#AA00AA",
    gold: "#FFAA00", gray: "#AAAAAA",
    dark_gray: "#555555", blue: "#5555FF",
    green: "#55FF55", aqua: "#55FFFF",
    red: "#FF5555", light_purple: "#FF55FF",
    yellow: "#FFFF55", white: "#FFFFFF",
  };

  let display = (prefix || "PLAYER").trim();

  if (tier) {
    const escaped = tier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    display = display.replace(
      new RegExp(`\\[\\s*(?:<[^>]+>)*${escaped}\\s*\\]`, "gi"),
      ""
    ).trim();
  }

  if (display.startsWith("[[") && display.endsWith("]]")) {
    display = display.slice(1, -1).trim();
  }

  if (!display) display = "PLAYER";
  if (!(display.startsWith("[") && display.endsWith("]"))) {
    display = `[${display}]`;
  }

  let color: string | undefined;

  return display
    .split(/(<\/?[a-zA-Z_]+>|<#[0-9a-fA-F]{6}>|&#[0-9a-fA-F]{6}|&[0-9a-fA-F]|&r)/gi)
    .map((part, index) => {
      const mini = part.match(/^<([a-zA-Z_]+)>$/);
      const closing = part.match(/^<\/([a-zA-Z_]+)>$/);

      if (mini) {
        const name = mini[1].toLowerCase();
        if (miniColors[name]) color = miniColors[name];
        else if (name === "reset") color = undefined;
        return null;
      }

      if (closing) {
        if (miniColors[closing[1].toLowerCase()]) color = undefined;
        return null;
      }

      if (/^<#[0-9a-fA-F]{6}>$/.test(part)) {
        color = part.slice(1, -1);
        return null;
      }

      if (/^&#[0-9a-fA-F]{6}$/i.test(part)) {
        color = `#${part.slice(2)}`;
        return null;
      }

      if (/^&[0-9a-fA-F]$/i.test(part)) {
        color = legacyColors[part[1].toLowerCase()];
        return null;
      }

      if (/^&r$/i.test(part)) {
        color = undefined;
        return null;
      }

      return <span key={index} style={color ? { color } : undefined}>{part}</span>;
    });
};
export default function PlayerProfile({
  uuid,
  onBack,
  onPlayerClick,
}: {
  uuid: string;
  onBack: () => void;
  onPlayerClick: (uuid: string) => void;
}) {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [headFailed, setHeadFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      setProfile(null);
      setHeadFailed(false);

      try {
        if (!API_URL) throw new Error("Profile API is not configured.");

        const response = await fetch(
          `${API_URL}/api/player?uuid=${encodeURIComponent(uuid)}`,
          { cache: "no-store", signal: controller.signal },
        );

        if (!response.ok) throw new Error(`API returned ${response.status}`);

        const data = (await response.json()) as ProfileData;
        if (!Array.isArray(data.ladders) || !Array.isArray(data.matchHistory)) {
          throw new Error("Unexpected profile response.");
        }

        setProfile(data);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [uuid]);

  const stats = profile?.ladders ?? [];
  const matches = profile?.matchHistory ?? [];
  const name =
    stats[0]?.player_name ?? matches[0]?.playerName ?? "Minecraft Player";
  const validPrefix = stats.find(
    (item) => item.prefix && !item.prefix.includes("%"),
  )?.prefix;

  const totalWins = stats.some((s) => s.wins != null)
    ? stats.reduce((sum, s) => sum + (s.wins ?? 0), 0)
    : null;
  const totalLosses = stats.some((s) => s.losses != null)
    ? stats.reduce((sum, s) => sum + (s.losses ?? 0), 0)
    : null;
  const totalKills = stats.some((s) => s.kills != null)
    ? stats.reduce((sum, s) => sum + (s.kills ?? 0), 0)
    : null;
  const totalDeaths = stats.some((s) => s.deaths != null)
    ? stats.reduce((sum, s) => sum + (s.deaths ?? 0), 0)
    : null;

  const bestLadder = stats
    .filter((s) => s.elo != null)
    .reduce<LadderStat | null>(
      (best, current) =>
        !best || (current.elo ?? 0) > (best.elo ?? 0) ? current : best,
      null,
    );

  return (
    <section className="mx-auto min-h-[75vh] w-full max-w-7xl px-5 py-12 sm:px-8 lg:px-12">
      <button
        onClick={onBack}
        className="mb-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-mist transition hover:text-volt"
      >
        <ArrowLeft className="h-4 w-4" /> Back to RookMC
      </button>

      {loading && (
        <div className="rounded-3xl border border-white/10 bg-panel p-12 text-center font-mono text-sm text-mist">
          Loading player profile...
        </div>
      )}

      {error && (
        <div className="rounded-3xl border border-red-400/20 bg-panel p-10 text-center">
          <p className="font-display text-xl font-bold text-white">
            Profile unavailable
          </p>
          <p className="mt-2 font-mono text-xs text-mist">{error}</p>
          <button
            onClick={onBack}
            className="mt-6 rounded-full bg-volt px-5 py-2 font-mono text-xs font-bold text-ink"
          >
            Return to leaderboard
          </button>
        </div>
      )}

      {profile && !loading && (
        <>
          <div className="mb-8 rounded-3xl border border-white/10 bg-gradient-to-br from-panel to-ink p-6 sm:p-9">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              {headFailed ? (
                <Avatar name={name} size={104} />
              ) : (
                <img
                  src={`https://mc-heads.net/head/${encodeURIComponent(uuid)}/144`}
                  alt={`${name} Minecraft head`}
                  width={144}
                  height={144}
                  onError={() => setHeadFailed(true)}
                  className="h-36 w-36 object-contain drop-shadow-[0_0_24px_rgba(185,241,44,0.18)]"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-volt">
                  ROOKMC PLAYER PROFILE
                </p>
                <h1 className="break-words font-display text-3xl font-extrabold text-white sm:text-5xl">
                  {name}
                </h1>
                {validPrefix && (
                  <span className="mt-3 inline-block rounded-md border border-volt/30 bg-volt/10 px-3 py-1 font-mono text-xs text-volt">
                    {renderMinecraftPrefix(validPrefix, bestLadder?.tier)}
                  </span>
                )}
                <p className="mt-3 break-all font-mono text-[10px] text-mist">
                  {uuid}
                </p>
              </div>
              <div className="rounded-2xl border border-volt/20 bg-volt/5 p-5 sm:min-w-40">
                <p className="font-mono text-[10px] uppercase tracking-widest text-mist">
                  Best ladder
                </p>
                <p className="mt-2 font-display text-3xl font-extrabold text-volt">
                  {number(bestLadder?.elo)}
                </p>
                <p className="mt-1 font-mono text-xs text-white">
                  {bestLadder
                    ? (ladderNames[bestLadder.ladder] ?? bestLadder.ladder)
                    : "—"}
                </p>
                <p className="mt-1 font-mono text-[10px] text-mist">
                  Tier: {bestLadder?.tier ?? "—"}
                </p>
              </div>
            </div>
          </div>

          <div className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {[
              { label: "Wins", value: number(totalWins), icon: Trophy },
              { label: "Losses", value: number(totalLosses), icon: Swords },
              { label: "Kills", value: number(totalKills), icon: TrendingUp },
              {
                label: "Deaths",
                value: number(totalDeaths),
                icon: TrendingDown,
              },
              {
                label: "Playtime",
                value: formatPlaytime(profile.playtimeSeconds),
                icon: Clock3,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-panel p-5"
              >
                <item.icon className="mb-3 h-4 w-4 text-volt" />
                <p className="font-mono text-[10px] uppercase tracking-widest text-mist">
                  {item.label}
                </p>
                <p className="mt-2 font-display text-2xl font-bold text-white">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mb-12">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-volt/50" />
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-mist">
                Ladder ratings
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {stats.map((item) => (
                <div
                  key={item.ladder}
                  className="rounded-2xl border border-white/10 bg-panel p-5 transition hover:border-volt/30"
                >
                  <p className="font-mono text-xs font-bold text-white">
                    {ladderNames[item.ladder] ?? item.ladder}
                  </p>
                  <p className="mt-3 font-display text-2xl font-extrabold text-volt">
                    {number(item.elo)}
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-mist">
                    Tier · {item.tier ?? "—"}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-volt/50" />
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-mist">
                Recent match history
              </h2>
              <span className="ml-auto font-mono text-[10px] text-mist">
                {matches.length} matches
              </span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/10 bg-panel">
              {matches.length === 0 ? (
                <p className="p-8 text-center font-mono text-xs text-mist">
                  No match history available.
                </p>
              ) : (
                matches.map((match) => (
                  <div
                    key={match.matchId}
                    className="grid grid-cols-1 gap-3 border-b border-white/5 p-4 last:border-0 sm:grid-cols-[1fr_auto] sm:items-center sm:px-6"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-bold text-white">
                          {ladderNames[match.ladder] ?? match.ladder}
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 font-mono text-[9px] uppercase ${match.ranked ? "bg-volt/10 text-volt" : "bg-white/10 text-mist"}`}
                        >
                          {match.ranked ? "Ranked" : "Unranked"}
                        </span>
                        <span
                          className={`font-mono text-[10px] uppercase ${match.result === "win" ? "text-volt" : match.result === "loss" ? "text-red-300" : "text-mist"}`}
                        >
                          {match.result}
                        </span>
                      </div>
                      <p className="mt-2 font-mono text-xs text-mist">
                        vs.{" "}
                        {match.opponentUuid ? (
                          <button
                            onClick={() => onPlayerClick(match.opponentUuid!)}
                            className="text-white hover:text-volt"
                          >
                            {match.opponentName}
                          </button>
                        ) : (
                          match.opponentName
                        )}
                        {match.score ? ` · ${match.score}` : ""}
                      </p>
                      <p className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[10px] text-mist">
                        <Clock3 className="h-3 w-3" />
                        {date(match.playedAt)}
                        {match.durationSeconds != null
                          ? ` · ${match.durationSeconds}s`
                          : ""}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p
                        className={`font-display text-xl font-bold ${match.eloDelta == null ? "text-mist" : match.eloDelta > 0 ? "text-volt" : match.eloDelta < 0 ? "text-red-300" : "text-white"}`}
                      >
                        {match.eloDelta == null
                          ? "—"
                          : `${match.eloDelta > 0 ? "+" : ""}${match.eloDelta} ELO`}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-mist">
                        {match.eloBefore == null || match.eloAfter == null
                          ? "No ELO change recorded"
                          : `${match.eloBefore} → ${match.eloAfter}`}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
