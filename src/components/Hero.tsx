import { useMemo, type CSSProperties } from "react";
import { ArrowUpRight, ChevronDown, Copy, Signal, Swords, Trophy, Users, type LucideIcon } from "lucide-react";
import { Counter, Reveal, toast } from "./shared";
import { DISCORD_URL, SERVER_IP, modes } from "../data";

/* ---------------- Isometric pixel cube ---------------- */
type CubePalette = {
  top: string;
  sideLeft: string;
  sideRight: string;
};

function IsoCube({
  size,
  palette,
  className,
  delay = 0,
  duration = 8,
}: {
  size: number;
  palette: CubePalette;
  className?: string;
  delay?: number;
  duration?: number;
}) {
  const half = size / 2;
  const cell = size / 7;
  const pix: CSSProperties = {
    backgroundImage:
      "linear-gradient(45deg, rgba(0,0,0,0.18) 25%, transparent 25%, transparent 75%, rgba(0,0,0,0.18) 75%), linear-gradient(45deg, rgba(0,0,0,0.18) 25%, transparent 25%, transparent 75%, rgba(0,0,0,0.18) 75%)",
    backgroundSize: `${cell * 2}px ${cell * 2}px`,
    backgroundPosition: `0 0, ${cell}px ${cell}px`,
  };

  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        animation: `floaty ${duration}s ease-in-out infinite`,
        animationDelay: `${delay}s`,
      }}
    >
      <div className="cube-scene" style={{ width: size, height: size }}>
        <div className="cube" style={{ width: size, height: size, animationDelay: `${delay}s` }}>
          <div
            className="cube-face"
            style={{ transform: `rotateX(90deg) translateZ(${half}px)`, background: palette.top, ...pix }}
          />
          <div
            className="cube-face"
            style={{ transform: `rotateY(-90deg) translateZ(${half}px)`, background: palette.sideLeft, ...pix }}
          />
          <div
            className="cube-face"
            style={{ transform: `translateZ(${half}px)`, background: palette.sideRight, ...pix }}
          />
        </div>
      </div>
    </div>
  );
}

const grassCube: CubePalette = {
  top: "linear-gradient(135deg, #8fd14f 0%, #6aa832 100%)",
  sideLeft: "linear-gradient(#7cb342 0 18%, #8a5a2b 18% 100%)",
  sideRight: "linear-gradient(#74a93c 0 18%, #7a4f26 18% 100%)",
};

const diamondCube: CubePalette = {
  top: "linear-gradient(135deg, #a5f3e4 0%, #5fd3c0 100%)",
  sideLeft: "linear-gradient(#45c0ab, #2fa896)",
  sideRight: "linear-gradient(#38b3a0, #26937f)",
};

const goldCube: CubePalette = {
  top: "linear-gradient(135deg, #ffe08a 0%, #f2b13d 100%)",
  sideLeft: "linear-gradient(#e5a92e, #c98d1e)",
  sideRight: "linear-gradient(#d99f28, #b57d18)",
};

/* ---------------- particles ---------------- */
function Particles({ count = 26 }: { count?: number }) {
  const parts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 37.7 + 9) % 100,
        top: (i * 53.3 + 5) % 100,
        size: 2 + (i % 4),
        delay: (i % 10) * 0.6,
        dur: 5 + (i % 5) * 1.4,
        volt: i % 3 === 0,
        o: 0.18 + (i % 5) * 0.09,
      })),
    [count]
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {parts.map((p, i) => (
        <span
          key={i}
          className="absolute"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: p.size,
            height: p.size,
            opacity: p.o,
            background: p.volt ? "#b9f12c" : "#ffffff",
            animation: `floaty ${p.dur}s ease-in-out infinite`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ---------------- Hero ---------------- */
export default function Hero() {
  const copyIp = async () => {
    try {
      await navigator.clipboard.writeText(SERVER_IP);
    } catch {
      /* noop */
    }
    toast(`Server IP copied — ${SERVER_IP}`);
  };

  return (
    <section id="top" className="relative overflow-hidden pt-36 sm:pt-40">
      {/* backdrop */}
      <div className="bg-grid mask-fade absolute inset-0" />
      <div className="absolute -top-40 left-1/2 h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-volt/8 blur-[140px]" />
      <div className="absolute right-[-200px] top-1/3 h-[420px] w-[420px] rounded-full bg-[#4cc9f0]/8 blur-[120px]" />
      <Particles />

      <div className="relative mx-auto grid max-w-7xl gap-16 px-5 pb-20 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:pb-28">
        {/* left — copy */}
        <div>
          <Reveal>
            <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-volt/25 bg-volt/8 px-4 py-2">
              <span className="h-1.5 w-1.5 rounded-full bg-volt pulse-dot" />
              <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-volt">
                Season 1 — Coming soon
              </span>
            </div>
          </Reveal>

          <Reveal delay={90}>
            <h1 className="font-display font-black leading-[0.92] tracking-tight">
              <span className="block text-[clamp(3.4rem,9.5vw,7.5rem)] text-white">
                ROOK<span className="text-volt">MC</span>
              </span>
              <span className="text-outline block text-[clamp(3.4rem,9.5vw,7.5rem)]">PVP</span>
            </h1>
          </Reveal>

          <Reveal delay={180}>
            <p className="mt-8 max-w-xl text-base leading-relaxed text-mist md:text-lg">
              The competitive <span className="text-white">cross-play</span> Minecraft PvP server
              — Java and Bedrock fight in the same arenas. Nodebuff, Sumo, Build UHC and a ranked
              ladder that never sleeps, running a locked <span className="text-white">20 TPS</span>{" "}
              on enterprise hardware. Zero lag, zero mercy.
            </p>
          </Reveal>

          <Reveal delay={260}>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-3.5 font-mono text-[11px] tracking-[0.25em] text-mist">
                JAVA EDITION
              </span>
              <button
                onClick={copyIp}
                className="group flex items-center gap-3 rounded-full border border-white/15 bg-white/5 py-3.5 pl-6 pr-3 font-mono text-sm text-white transition-all duration-300 hover:border-volt/60 hover:bg-volt/10"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-volt pulse-dot" />
                {SERVER_IP}
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10 transition-colors duration-300 group-hover:bg-volt group-hover:text-ink">
                  <Copy className="h-4 w-4" />
                </span>
              </button>
              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-2 rounded-full bg-volt px-7 py-3.5 text-sm font-semibold text-ink transition-all duration-300 hover:shadow-[0_0_40px_rgba(185,241,44,0.5)]"
              >
                Join Discord
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </Reveal>

          <Reveal delay={340}>
            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3">
              {["20 TPS LOCKED", "8K+ FIGHTERS", "DAILY EVENTS"].map((t) => (
                <span key={t} className="flex items-center gap-2.5 font-mono text-[11px] tracking-[0.2em] text-mist">
                  <span className="h-1.5 w-1.5 rotate-45 bg-volt" />
                  {t}
                </span>
              ))}
            </div>
          </Reveal>
        </div>

        {/* right — cubes */}
        <Reveal delay={200} className="relative hidden md:block">
          <div className="relative flex h-[460px] items-center justify-center">
            <div className="absolute left-1/2 top-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-volt/12 blur-[110px]" />
            <svg
              viewBox="0 0 400 400"
              className="spin-slow absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 text-white/10"
              fill="none"
            >
              <circle cx="200" cy="200" r="196" stroke="currentColor" strokeWidth="1" strokeDasharray="4 10" />
              <circle cx="200" cy="200" r="150" stroke="currentColor" strokeWidth="1" strokeDasharray="2 8" />
            </svg>
            <IsoCube size={168} palette={grassCube} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" duration={8} />
            <IsoCube size={92} palette={diamondCube} className="absolute left-[8%] top-[12%]" delay={-2.4} duration={7} />
            <IsoCube size={64} palette={goldCube} className="absolute bottom-[6%] right-[8%]" delay={-4.2} duration={9} />
          </div>
        </Reveal>
      </div>

      {/* scroll cue */}
      <div className="relative hidden justify-center pb-10 lg:flex">
        <div className="flex flex-col items-center gap-2 text-mist">
          <span className="font-mono text-[10px] tracking-[0.35em]">SCROLL</span>
          <ChevronDown className="h-4 w-4 animate-bounce" />
        </div>
      </div>
    </section>
  );
}

/* ---------------- Marquee ---------------- */
export function Marquee() {
  const row = [...modes, ...modes];
  return (
    <div className="relative overflow-hidden border-y border-white/8 bg-panel/60 py-5">
      <div className="marquee-track items-center">
        {row.map((m, i) => (
          <span key={i} className="flex items-center gap-8 pr-8">
            <span className="font-display text-sm font-semibold uppercase tracking-[0.22em] text-white/70">
              {m}
            </span>
            <span className="h-2 w-2 rotate-45 bg-volt/60" />
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-ink to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-ink to-transparent" />
    </div>
  );
}

/* ---------------- Stats band ---------------- */
type Stat = { icon: LucideIcon; value: number; suffix: string; label: string; decimals?: number };

const stats: Stat[] = [
  { icon: Swords, value: 10, suffix: "", label: "PvP ladders" },
  { icon: Trophy, value: 1, suffix: "×", label: "Rating per ladder" },
  { icon: Users, value: 2, suffix: "", label: "Editions supported" },
  { icon: Signal, value: 60, suffix: "s", label: "Live-data refresh" },
];

export function StatsBand() {
  return (
    <section className="border-b border-white/8 bg-panel/40">
      <div className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`flex flex-col gap-3 border-white/6 px-7 py-9 sm:px-9 ${
              i % 2 === 1 ? "border-l" : ""
            } ${i >= 2 ? "border-t lg:border-t-0" : ""} ${i > 0 ? "lg:border-l" : ""}`}
          >
            <s.icon className="h-4 w-4 text-volt" />
            <Counter
              to={s.value}
              suffix={s.suffix}
              decimals={s.decimals ?? 0}
              className="font-display text-3xl font-extrabold text-white sm:text-4xl"
            />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
