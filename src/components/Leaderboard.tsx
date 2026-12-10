import { useEffect, useMemo, useState } from "react";
import {
  Crown,
  Minus,
  TrendingDown,
  TrendingUp,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { cn } from "../utils/cn";
import { Avatar, Reveal, SectionHeading } from "./shared";
import MinecraftHead2D from "./MinecraftHead2D";
import {
  lbTabs,
  ladders,
  type LBRow,
} from "../data";

type TabId = (typeof lbTabs)[number]["id"];
type ApiResponse = { players: LBRow[]; updatedAt?: string; ladder?: string };
const API_URL = (import.meta.env.VITE_ROOKMC_API_URL ?? "").replace(/\/$/, "");

const formatPlaytime = (seconds: number | undefined) => {
  const total = Math.max(0, Math.floor(seconds ?? 0));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
};

const meta: Record<TabId, { label: string; format: (r: LBRow) => string }> = {
  elo: { label: "Rating", format: (r) => r.elo.toLocaleString("en-US") },
  kills: {
    label: "Total kills",
    format: (r) => r.kills.toLocaleString("en-US"),
  },
  wins: { label: "Total wins", format: (r) => r.wins.toLocaleString("en-US") },
  streak: { label: "Best win streak", format: (r) => `${r.streak}` },
  kdr: { label: "Kill / death ratio", format: (r) => r.kdr.toFixed(2) },
  playtimeSeconds: {
    label: "Total playtime",
    format: (r) => formatPlaytime(r.playtimeSeconds),
  },
};

function Trend({ t }: { t: LBRow["trend"] }) {
  if (t === "up") return <TrendingUp className="h-4 w-4 text-volt" />;
  if (t === "down") return <TrendingDown className="h-4 w-4 text-[#ff6b6b]" />;
  return <Minus className="h-4 w-4 text-mist" />;
}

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
function PodiumCard({
  row,
  rank,
  active,
  big,
  onPlayerClick,
}: {
  row: LBRow;
  rank: number;
  active: TabId;
  big?: boolean;
  onPlayerClick: (uuid: string) => void;
}) {
  return (
    <div
      onClick={() => row.uuid && onPlayerClick(row.uuid)}
      className={cn(
        "group relative flex cursor-pointer flex-col items-center rounded-3xl border p-6 text-center transition-all duration-300 hover:-translate-y-1",
        big
          ? "border-volt/50 bg-gradient-to-b from-volt/12 via-panel to-panel shadow-[0_0_60px_rgba(185,241,44,0.15)] hover:border-volt/70 hover:shadow-[0_0_70px_rgba(185,241,44,0.2)]"
          : rank === 2
            ? "border-slate-300/25 bg-gradient-to-b from-slate-300/[0.07] to-panel/80 hover:border-slate-300/40"
            : "border-orange-400/25 bg-gradient-to-b from-orange-400/[0.07] to-panel/80 hover:border-orange-400/40",
      )}
    >
      {big && (
        <span className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-volt px-3.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-ink">
          <Crown className="h-3 w-3" />
          Season Leader
        </span>
      )}
      <span
        className={cn(
          "rounded-full border px-3 py-1 font-mono text-xs font-bold tracking-wider",
          big
            ? "border-volt/30 bg-volt/10 text-volt"
            : rank === 2
              ? "border-slate-300/25 bg-slate-300/10 text-slate-200"
              : "border-orange-400/25 bg-orange-400/10 text-orange-300",
        )}
      >
        #{rank}
      </span>
      <div
        className={cn(
          "mt-4 overflow-hidden rounded-2xl border p-1 transition-colors",
          big
            ? "border-volt/40 bg-volt/5 group-hover:border-volt/70"
            : rank === 2
              ? "border-slate-300/25 bg-slate-300/5 group-hover:border-slate-300/50"
              : "border-orange-400/25 bg-orange-400/5 group-hover:border-orange-400/50",
        )}
      >
        <MinecraftHead2D name={row.name} uuid={row.uuid} size={big ? 72 : 56} />
      </div>
      <h3
        className={cn(
          "mt-3 font-display font-bold text-white",
          big ? "text-xl" : "text-base",
        )}
      >
        {row.name}
      </h3>
      <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5">
        <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] tracking-widest text-mist">
          {renderMinecraftPrefix(row.tag || "PLAYER", row.tier)}
        </span>
        {row.tier && row.tier !== "—" && (
          <span className="rounded-md border border-volt/30 bg-volt/10 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-volt">
            {row.tier}
          </span>
        )}
      </div>
      <div className="mt-4 border-t border-white/8 pt-4">
        <div
          className={cn(
            "font-display font-extrabold text-white",
            big ? "text-3xl" : "text-2xl",
          )}
        >
          {meta[active].format(row)}
        </div>
        <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-mist">
          {meta[active].label}
        </div>
      </div>
    </div>
  );
}

export default function Leaderboard({
  onPlayerClick,
}: {
  onPlayerClick: (uuid: string) => void;
}) {
  const [tab, setTab] = useState<TabId>("elo");
  const [ladder, setLadder] = useState("overall");
  const [apiRows, setApiRows] = useState<LBRow[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [remoteSearchRows, setRemoteSearchRows] = useState<LBRow[] | null>(
    null,
  );
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [tab, ladder, search]);

  useEffect(() => {
    if (
      (ladder !== "overall" || search.trim().length > 0) &&
      tab === "playtimeSeconds"
    ) {
      setTab("elo");
    }
  }, [ladder, search, tab]);

  useEffect(() => {
    if (!API_URL) {
      setApiRows(null);
      setApiError(null);
      return;
    }
    let alive = true;
    const load = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `${API_URL}/api/leaderboard?ladder=${encodeURIComponent(ladder)}`,
          { cache: "no-store" },
        );
        if (!response.ok) throw new Error(`API returned ${response.status}`);
        const payload = (await response.json()) as ApiResponse;
        if (!Array.isArray(payload.players))
          throw new Error("Unexpected API response format");
        if (alive) {
          setApiRows(payload.players);
          setLastUpdated(payload.updatedAt ?? new Date().toISOString());
          setApiError(null);
        }
      } catch (err) {
        if (alive) {
          setApiRows(null);
          setApiError(err instanceof Error ? err.message : "API unavailable");
        }
      } finally {
        if (alive) setLoading(false);
      }
    };
    load();
    const timer = window.setInterval(load, 60_000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [ladder, refreshKey]);

  useEffect(() => {
    const query = search.trim();

    if (query.length < 2 || !API_URL) {
      setRemoteSearchRows(null);
      setSearchLoading(false);
      setSearchError(null);
      return;
    }

    let alive = true;
    const controller = new AbortController();
    setSearchLoading(true);
    setSearchError(null);

    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/search?name=${encodeURIComponent(query)}`,
          { cache: "no-store", signal: controller.signal },
        );

        if (!response.ok)
          throw new Error(`Search API returned ${response.status}`);

        const payload = await response.json();
        if (!Array.isArray(payload.players))
          throw new Error("Unexpected search response");

        const players: LBRow[] = payload.players.map((player: any) => ({
          uuid: String(player.uuid),
          name: String(player.name ?? "Unknown"),
          tag: String(player.tag || "PLAYER"),
          kills: Number(player.kills || 0),
          wins: Number(player.wins || 0),
          streak: Number(player.streak || 0),
          kdr: Number(player.kdr || 0),
          elo: Number(player.elo || 0),
          trend: "same",
        }));

        if (alive) setRemoteSearchRows(players);
      } catch (err) {
        if (alive && !controller.signal.aborted) {
          setRemoteSearchRows([]);
          setSearchError(err instanceof Error ? err.message : "Search failed");
        }
      } finally {
        if (alive) setSearchLoading(false);
      }
    }, 300);

    return () => {
      alive = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  const usingLive = Boolean(API_URL && apiRows !== null);
  const sourceRows = apiRows ?? [];
  const rows = useMemo(
    () =>
      [...sourceRows].sort(
        (a, b) => (Number(b[tab]) || 0) - (Number(a[tab]) || 0),
      ),
    [sourceRows, tab],
  );
  const localFilteredRows = useMemo(
    () =>
      rows.filter((r) =>
        r.name.toLowerCase().includes(search.trim().toLowerCase()),
      ),
    [rows, search],
  );
  const searching = search.trim().length > 0;
  const useGlobalSearch = search.trim().length >= 2 && Boolean(API_URL);
  const filteredRows = useGlobalSearch
    ? (remoteSearchRows ?? [])
    : localFilteredRows;
  const rankingRows = searching ? filteredRows : filteredRows.slice(3);
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(rankingRows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const displayRows = rankingRows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const [first, second, third] = rows;
  const updatedLabel = lastUpdated
    ? new Date(lastUpdated).toLocaleTimeString()
    : "not connected";
  const selectedLadder =
    ladders.find((item) => item.id === ladder)?.label ?? ladder;
  const topPlayer = rows[0];

  return (
    <section
      id="leaderboard"
      className="relative scroll-mt-24 border-t border-white/6 py-16 sm:py-20 lg:py-24 2xl:py-28"
    >
      <div className="absolute right-[-200px] top-0 h-[380px] w-[380px] rounded-full bg-[#4cc9f0]/6 blur-[130px]" />
      <div className="relative mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 2xl:px-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            index="02"
            label="Leaderboard"
            title={
              <>
                The season's
                <br />
                <span className="text-outline">deadliest.</span>
              </>
            }
            description="Choose a ladder, check the ratings, and chase your place at the top. Live data refreshes automatically when the RookMC stats API is connected."
          />
          <Reveal
            delay={200}
            className="w-full min-w-0 lg:mb-12 lg:w-auto lg:min-w-[360px] 2xl:mb-16"
          >
            <div className="flex w-full min-w-0 flex-col gap-3 sm:items-end">
              <div className="flex items-center gap-2 rounded-full border border-white/12 bg-panel/50 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-mist transition-colors">
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    usingLive ? "bg-volt pulse-dot" : "bg-amber-400",
                  )}
                />
{usingLive
  ? `LIVE · Updated ${updatedLabel}`
  : loading
    ? "CONNECTING TO API"
    : apiError
      ? "API OFFLINE"
      : "API NOT CONFIGURED"}
                {loading && <RefreshCw className="h-3 w-3 animate-spin" />}
              </div>
              <label className="flex w-full items-center gap-3 rounded-full border border-white/12 bg-panel/80 px-4 py-2 transition-colors hover:border-volt/30 sm:w-auto">
                <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-mist">
                  Ladder
                </span>
                <select
                  value={ladder}
                  onChange={(e) => setLadder(e.target.value)}
                  className="min-w-0 flex-1 cursor-pointer bg-transparent font-mono text-[11px] font-semibold uppercase tracking-wider text-white outline-none sm:flex-none"
                >
                  {ladders.map((l) => (
                    <option key={l.id} value={l.id} className="bg-[#111] text-white">
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex w-full flex-wrap justify-start rounded-2xl border border-white/12 bg-panel/70 p-1 sm:w-auto sm:justify-end sm:rounded-full">
                {lbTabs
                  .filter(
                    (t) =>
                      t.id !== "playtimeSeconds" ||
                      (ladder === "overall" && search.trim().length === 0),
                  )
                  .map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setTab(t.id)}
                      className={cn(
                        "rounded-full px-3 py-2 font-mono text-[10px] uppercase tracking-wider transition-all duration-200",
                        tab === t.id
                          ? "bg-volt font-semibold text-ink shadow-[0_0_18px_rgba(190,255,0,0.18)]"
                          : "text-mist hover:bg-white/[0.045] hover:text-white",
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
              </div>
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-white/12 bg-panel px-4 py-2.5 transition-colors focus-within:border-volt/50 sm:min-w-[220px] xl:min-w-[280px]">
                  <Search className="h-4 w-4 shrink-0 text-mist" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search player..."
                    aria-label="Search players"
                    className="w-full min-w-0 bg-transparent font-mono text-xs text-white outline-none placeholder:text-mist/60"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear player search"
                      className="rounded-full p-1 text-mist transition hover:bg-white/10 hover:text-volt"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </label>
                <button
                  onClick={() => setRefreshKey((key) => key + 1)}
                  disabled={loading || !API_URL}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/12 bg-panel px-4 py-2.5 font-mono text-[10px] uppercase tracking-wider text-white transition hover:border-volt/50 hover:text-volt disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RefreshCw
                    className={cn("h-3.5 w-3.5", loading && "animate-spin")}
                  />
                  Refresh
                </button>
              </div>
            </div>
          </Reveal>
        </div>
        {apiError && API_URL && (
  <p className="mb-4 font-mono text-xs text-amber-300">
    Live leaderboard unavailable: {apiError}. Please try refreshing.
  </p>
)}

        <Reveal delay={80}>
          <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <div className="group rounded-2xl border border-white/8 bg-panel/60 p-5 transition-all duration-200 hover:-translate-y-1 hover:border-volt/30 hover:bg-panel">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mist">
                Players ranked
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold text-white">
                {rows.length.toLocaleString("en-US")}
              </p>
              <p className="mt-1 text-xs text-mist">
                {usingLive
                  ? "Live server leaderboard"
                  : loading
                    ? "Loading live data..."
                    : apiError
                      ? "Live data unavailable"
                      : "No live data available"}
              </p>
            </div>
            <div className="group rounded-2xl border border-white/8 bg-panel/60 p-5 transition-all duration-200 hover:-translate-y-1 hover:border-volt/30 hover:bg-panel">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mist">
                Top {meta[tab].label}
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold text-volt">
                {topPlayer ? meta[tab].format(topPlayer) : "—"}
              </p>
              <p className="mt-1 truncate text-xs text-mist">
                {topPlayer ? topPlayer.name : "No players ranked yet"}
              </p>
            </div>
            <div className="group rounded-2xl border border-white/8 bg-panel/60 p-5 transition-all duration-200 hover:-translate-y-1 hover:border-volt/30 hover:bg-panel sm:col-span-2 xl:col-span-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mist">
                Selected ladder
              </p>
              <p className="mt-2 truncate font-display text-2xl font-extrabold text-white">
                {selectedLadder}
              </p>
              <p className="mt-1 text-xs text-mist">Current ranking category</p>
            </div>
          </div>
        </Reveal>

        {!searching && (
          <Reveal>
            <div className="grid grid-cols-1 items-end gap-5 border-t border-white/5 pt-6 md:grid-cols-3 md:gap-5 md:pt-8 xl:gap-6">
              {second && (
                <div
                  className="rise order-2 md:order-1"
                  style={{ animationDelay: "0ms" }}
                >
                  <PodiumCard
                    row={second}
                    rank={2}
                    active={tab}
                    onPlayerClick={onPlayerClick}
                  />
                </div>
              )}
              {first && (
                <div
                  className="rise order-1 md:order-2"
                  style={{ animationDelay: "120ms" }}
                >
                  <PodiumCard
                    row={first}
                    rank={1}
                    active={tab}
                    big
                    onPlayerClick={onPlayerClick}
                  />
                </div>
              )}
              {third && (
                <div
                  className="rise order-3 md:order-3"
                  style={{ animationDelay: "240ms" }}
                >
                  <PodiumCard
                    row={third}
                    rank={3}
                    active={tab}
                    onPlayerClick={onPlayerClick}
                  />
                </div>
              )}
            </div>
          </Reveal>
        )}
        <Reveal delay={120}>
          <div className="mt-6 overflow-hidden rounded-3xl border border-white/8 bg-panel/50">
            <div className="flex flex-col gap-3 border-b border-white/8 bg-white/[0.015] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                {searching
                  ? search.trim().length < 2
                    ? "Type 2+ characters to search"
                    : searchLoading
                      ? "Searching players..."
                      : `Search results · ${filteredRows.length}`
                  : `Rankings · ${rankingRows.length}`}{" "}
                — {meta[tab].label}
              </span>
              <span className="font-mono text-[11px] text-mist">
                {useGlobalSearch
                  ? "Global player search"
                  : usingLive
                    ? "Live server data"
                    : "Live data unavailable"}
              </span>
            </div>
            <div
              className="hidden border-b border-white/8 bg-white/[0.025] px-6 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-mist sm:grid sm:grid-cols-[3.5rem_minmax(0,1fr)_auto_auto] sm:items-center sm:gap-4"
            >
              <span>Rank</span>
              <span>Player</span>
              <span className="text-center">Trend</span>
              <span className="text-right">{meta[tab].label}</span>
            </div>
            <div key={`${tab}-${ladder}`}>
              {displayRows.map((r, i) => {
                const rank = searching
                  ? (currentPage - 1) * pageSize + i + 1
                  : 3 + (currentPage - 1) * pageSize + i + 1;
                return (
                  <div
                    key={r.uuid ?? r.name}
                    onClick={() => r.uuid && onPlayerClick(r.uuid)}
                    className="rise group cursor-pointer grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-2 border-b border-white/5 px-3 py-3.5 transition-all duration-200 last:border-0 hover:border-volt/15 hover:bg-volt/[0.035] hover:shadow-[inset_3px_0_0_rgba(190,255,0,0.45)] sm:grid-cols-[3.5rem_minmax(0,1fr)_auto_auto] sm:gap-4 sm:px-6 sm:py-4 xl:py-5"
                    style={{ animationDelay: `${i * 45}ms` }}
                  >
                    <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-white/8 bg-white/[0.025] px-1.5 font-mono text-xs text-mist transition-colors group-hover:border-volt/25 group-hover:text-volt">
                      <span className="text-white/30">#</span>{rank}
                    </span>
                    <span className="flex min-w-0 items-center gap-3.5">
                      <span className="overflow-hidden rounded-lg border border-white/10 transition-colors group-hover:border-volt/30">
                        <MinecraftHead2D name={r.name} uuid={r.uuid} size={38} />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-white">
                          {r.name}
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10px] tracking-widest text-mist">
                            {renderMinecraftPrefix(r.tag || "PLAYER", r.tier)}
                          </span>
                          {r.tier && r.tier !== "—" && (
                            <span className="rounded border border-volt/30 bg-volt/10 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-volt">
                              {r.tier}
                            </span>
                          )}
                        </span>
                      </span>
                    </span>
                    <span className="hidden sm:block">
                      <Trend t={r.trend} />
                    </span>
                    <span className="text-right font-display text-base font-bold text-volt">
                      {meta[tab].format(r)}
                    </span>
                  </div>
                );
              })}
              {searchError && useGlobalSearch && (
                <div className="px-6 py-8 text-center">
                  <p className="font-display text-lg font-bold text-white">
                    Search unavailable
                  </p>
                  <p className="mt-1 font-mono text-xs text-mist">
                    {searchError}
                  </p>
                </div>
              )}
              {searchLoading && useGlobalSearch && (
                <div className="px-6 py-8 text-center font-mono text-xs text-mist">
                  Searching all players...
                </div>
              )}
              {!loading &&
  !searchLoading &&
  !searchError &&
  displayRows.length === 0 && (
    <div className="border-t border-white/5 bg-white/[0.015] px-6 py-14 text-center">
      <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-volt/70 shadow-[0_0_16px_rgba(190,255,0,0.25)]" />
      <p className="font-display text-lg font-bold text-white">
        {searching
          ? "No players found"
          : apiError
            ? "Leaderboard unavailable"
            : !API_URL
              ? "Live stats not configured"
              : "No ranked players yet"}
      </p>
      <p className="mt-1 font-mono text-xs text-mist">
        {searching
          ? "Try another username or clear your search."
          : apiError
            ? "Live stats couldn't be loaded. Please try refreshing."
            : !API_URL
              ? "The leaderboard API connection hasn't been configured."
              : "There are currently no players ranked in this ladder."}
      </p>
    </div>
  )}
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-4 border-t border-white/8 px-4 py-4 sm:px-6">
                <span className="font-mono text-[11px] text-mist">
                  PAGE {currentPage} / {totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => setPage(currentPage - 1)}
                    className="rounded-xl border border-white/10 px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-white transition hover:border-volt/40 hover:text-volt disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => setPage(currentPage + 1)}
                    className="rounded-xl border border-white/10 px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-white transition hover:border-volt/40 hover:text-volt disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
