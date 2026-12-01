import { useEffect, useMemo, useState } from "react";
import { Crown, Minus, TrendingDown, TrendingUp, RefreshCw } from "lucide-react";
import { cn } from "../utils/cn";
import { Avatar, Reveal, SectionHeading } from "./shared";
import { leaderboard as demoLeaderboard, lbTabs, ladders, type LBRow } from "../data";

type TabId = (typeof lbTabs)[number]["id"];
type ApiResponse = { players: LBRow[]; updatedAt?: string; ladder?: string };
const API_URL = (import.meta.env.VITE_ROOKMC_API_URL ?? "").replace(/\/$/, "");

const meta: Record<TabId, { label: string; format: (r: LBRow) => string }> = {
  elo: { label: "Rating", format: (r) => r.elo.toLocaleString("en-US") },
  kills: { label: "Total kills", format: (r) => r.kills.toLocaleString("en-US") },
  wins: { label: "Total wins", format: (r) => r.wins.toLocaleString("en-US") },
  streak: { label: "Best win streak", format: (r) => `${r.streak}` },
  kdr: { label: "Kill / death ratio", format: (r) => r.kdr.toFixed(2) },
};

function Trend({ t }: { t: LBRow["trend"] }) {
  if (t === "up") return <TrendingUp className="h-4 w-4 text-volt" />;
  if (t === "down") return <TrendingDown className="h-4 w-4 text-[#ff6b6b]" />;
  return <Minus className="h-4 w-4 text-mist" />;
}

function PodiumCard({ row, rank, active, big }: { row: LBRow; rank: number; active: TabId; big?: boolean }) {
  return (
    <div className={cn("relative flex flex-col items-center rounded-3xl border p-6 text-center transition-all duration-500", big ? "border-volt/50 bg-gradient-to-b from-volt/12 to-panel shadow-[0_0_60px_rgba(185,241,44,0.15)]" : "border-white/10 bg-panel/70")}>
      {big && <span className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-volt px-3.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-ink"><Crown className="h-3 w-3" />Season Leader</span>}
      <span className={cn("font-mono text-xs", big ? "text-volt" : "text-mist")}>#{rank}</span>
      <div className="mt-3"><Avatar name={row.name} size={big ? 72 : 56} /></div>
      <h3 className={cn("mt-3 font-display font-bold text-white", big ? "text-xl" : "text-base")}>{row.name}</h3>
      <span className="mt-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] tracking-widest text-mist">[{row.tag || "PLAYER"}]</span>
      <div className="mt-4 border-t border-white/8 pt-4">
        <div className={cn("font-display font-extrabold text-white", big ? "text-3xl" : "text-2xl")}>{meta[active].format(row)}</div>
        <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-mist">{meta[active].label}</div>
      </div>
    </div>
  );
}

export default function Leaderboard() {
  const [tab, setTab] = useState<TabId>("elo");
  const [ladder, setLadder] = useState("overall");
  const [apiRows, setApiRows] = useState<LBRow[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (!API_URL) { setApiRows(null); setApiError(null); return; }
    let alive = true;
    const load = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/api/leaderboard?ladder=${encodeURIComponent(ladder)}`, { cache: "no-store" });
        if (!response.ok) throw new Error(`API returned ${response.status}`);
        const payload = (await response.json()) as ApiResponse;
        if (!Array.isArray(payload.players)) throw new Error("Unexpected API response format");
        if (alive) { setApiRows(payload.players); setLastUpdated(payload.updatedAt ?? new Date().toISOString()); setApiError(null); }
      } catch (err) {
        if (alive) { setApiRows(null); setApiError(err instanceof Error ? err.message : "API unavailable"); }
      } finally { if (alive) setLoading(false); }
    };
    load();
    const timer = window.setInterval(load, 60_000);
    return () => { alive = false; window.clearInterval(timer); };
  }, [ladder]);

  const usingLive = Boolean(API_URL && apiRows !== null);
  const sourceRows = usingLive ? apiRows! : demoLeaderboard;
  const rows = useMemo(() => [...sourceRows].sort((a, b) => b[tab] - a[tab]), [sourceRows, tab]);
  const [first, second, third] = rows;
  const updatedLabel = lastUpdated ? new Date(lastUpdated).toLocaleTimeString() : "not connected";

  return (
    <section id="leaderboard" className="relative scroll-mt-24 border-t border-white/6 py-24 md:py-32">
      <div className="absolute right-[-200px] top-0 h-[380px] w-[380px] rounded-full bg-[#4cc9f0]/6 blur-[130px]" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <SectionHeading index="02" label="Leaderboard" title={<>The season's<br /><span className="text-outline">deadliest.</span></>} description="Choose a ladder, check the ratings, and chase your place at the top. Live data refreshes automatically when the RookMC stats API is connected." />
          <Reveal delay={200} className="mb-12 md:mb-16">
            <div className="flex flex-col gap-3 sm:items-end">
              <div className="flex items-center gap-2 rounded-full border border-white/12 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-mist">
                <span className={cn("h-2 w-2 rounded-full", usingLive ? "bg-volt pulse-dot" : "bg-amber-400")} />
                {usingLive ? `LIVE · Updated ${updatedLabel}` : "DEMO DATA · API not connected"}
                {loading && <RefreshCw className="h-3 w-3 animate-spin" />}
              </div>
              <select value={ladder} onChange={(e) => setLadder(e.target.value)} className="rounded-full border border-white/12 bg-panel px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-white outline-none focus:border-volt/50">
                {ladders.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
              </select>
              <div className="flex flex-wrap rounded-full border border-white/12 bg-panel/70 p-1">
                {lbTabs.map((t) => <button key={t.id} onClick={() => setTab(t.id)} className={cn("rounded-full px-3 py-2 font-mono text-[10px] uppercase tracking-wider transition-all duration-300", tab === t.id ? "bg-volt font-semibold text-ink" : "text-mist hover:text-white")}>{t.label}</button>)}
              </div>
            </div>
          </Reveal>
        </div>
        {apiError && API_URL && <p className="mb-4 font-mono text-xs text-amber-300">Live API unavailable ({apiError}); showing sample data.</p>}
        <Reveal>
          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-3 sm:gap-5">
            {second && <div className="rise order-2 sm:order-1" style={{ animationDelay: "0ms" }}><PodiumCard row={second} rank={2} active={tab} /></div>}
            {first && <div className="rise order-1 sm:order-2" style={{ animationDelay: "120ms" }}><PodiumCard row={first} rank={1} active={tab} big /></div>}
            {third && <div className="rise order-3" style={{ animationDelay: "240ms" }}><PodiumCard row={third} rank={3} active={tab} /></div>}
          </div>
        </Reveal>
        <Reveal delay={120}>
          <div className="mt-6 overflow-hidden rounded-3xl border border-white/8 bg-panel/50">
            <div className="flex items-center justify-between border-b border-white/8 px-6 py-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-mist">Top {rows.length} — {meta[tab].label}</span>
              <span className="hidden font-mono text-[11px] text-mist sm:block">{usingLive ? "Live server data" : "Sample players"}</span>
            </div>
            <div key={`${tab}-${ladder}`}>
              {rows.slice(3).map((r, i) => {
                const rank = i + 4;
                return <div key={r.uuid ?? r.name} className="rise group grid grid-cols-[2.75rem_1fr_auto] items-center gap-4 border-b border-white/5 px-4 py-3.5 transition-colors duration-200 last:border-0 hover:bg-white/4 sm:grid-cols-[3.5rem_1fr_auto_auto] sm:px-6" style={{ animationDelay: `${i * 45}ms` }}>
                  <span className="font-mono text-sm text-mist"><span className="text-white/30">#</span>{rank}</span>
                  <span className="flex min-w-0 items-center gap-3.5"><Avatar name={r.name} size={38} /><span className="min-w-0"><span className="block truncate text-sm font-semibold text-white">{r.name}</span><span className="block font-mono text-[10px] tracking-widest text-mist">[{r.tag || "PLAYER"}]</span></span></span>
                  <span className="hidden sm:block"><Trend t={r.trend} /></span>
                  <span className="text-right font-display text-base font-bold text-white">{meta[tab].format(r)}</span>
                </div>;
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
