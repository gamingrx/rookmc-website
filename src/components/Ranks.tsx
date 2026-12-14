import { ArrowUpRight, Check, Clock3, ShieldCheck } from "lucide-react";
import { cn } from "../utils/cn";
import { Reveal, SectionHeading } from "./shared";
import { ranks, DISCORD_URL, type Rank } from "../data";

const playtimeRanks = [
  { name: "PLAYER", time: "Starting rank", color: "#94a3b8" },
  { name: "REGULAR", time: "10 hours", color: "#4ade80" },
  { name: "VETERAN", time: "25 hours", color: "#2dd4bf" },
  { name: "CHAMPION", time: "50 hours", color: "#60a5fa" },
  { name: "LEGEND", time: "100 hours", color: "#f2c14e" },
];

function RankCard({ rank, index }: { rank: Rank; index: number }) {
  const featured = !!rank.featured;
  const free = rank.price === "FREE";

  return (
    <Reveal delay={index * 80} className="h-full">
      <div
        className={cn(
          "relative flex h-full flex-col rounded-3xl border p-6 transition-all duration-300",
          featured
            ? "border-2 bg-gradient-to-b from-[#f2c14e]/10 via-panel to-panel shadow-[0_0_55px_rgba(242,193,78,0.12)]"
            : "border-white/10 bg-panel/60 hover:-translate-y-1 hover:border-white/25"
        )}
        style={featured ? { borderColor: "rgba(242,193,78,0.65)" } : undefined}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="h-3 w-3 rounded-full"
              style={{
                background: rank.color,
                boxShadow: `0 0 14px ${rank.color}`,
              }}
            />
            <h3 className="font-display text-2xl font-extrabold text-white">
              {rank.name}
            </h3>
          </div>

          {rank.badge && (
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-mist">
              {rank.badge}
            </span>
          )}
        </div>

        <div className="mt-6">
          <div
            className="font-display text-3xl font-extrabold"
            style={{ color: rank.color }}
          >
            {rank.price}
          </div>
          {!free && (
            <p className="mt-1 text-xs text-mist">Monthly subscription</p>
          )}
        </div>

        <ul className="mt-6 flex-1 space-y-3">
          {rank.perks.map((perk) => (
            <li key={perk} className="flex items-start gap-3 text-sm text-white/85">
              <Check
                className="mt-0.5 h-4 w-4 shrink-0 text-[#4ade80]"
                strokeWidth={3}
              />
              <span>{perk}</span>
            </li>
          ))}
        </ul>

        <a
          href={DISCORD_URL}
          target="_blank"
          rel="noreferrer"
          className={cn(
            "group mt-8 flex items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold transition-all duration-300",
            featured
              ? "bg-[#f2c14e] text-ink hover:shadow-[0_0_35px_rgba(242,193,78,0.4)]"
              : "border border-white/15 text-white hover:border-volt/60 hover:text-volt"
          )}
        >
          {free ? "Join Official Discord" : "Rank Enquiries"}
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </div>
    </Reveal>
  );
}

export default function Ranks() {
  return (
    <section id="ranks" className="relative scroll-mt-24 border-t border-white/6 py-24 md:py-32">
      <div className="absolute left-1/2 top-0 h-[300px] w-[700px] -translate-x-1/2 rounded-full bg-volt/5 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-6">
        <SectionHeading
          index="03"
          label="Ranks & Cosmetics"
          title={
            <>
              Choose your
              <br />
              <span className="text-outline">rank.</span>
            </>
          }
          description="Unlock cosmetics, customization and extra convenience. Every rank follows RookMC's fair-play policy."
        />

        <div className="mb-5 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-volt" />
          <h3 className="font-display text-lg font-bold text-white">
            Community & Premium Ranks
          </h3>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {ranks.map((rank, i) => (
            <RankCard key={rank.id} rank={rank} index={i} />
          ))}
        </div>

        <Reveal delay={150}>
          <div className="mt-20">
            <div className="mb-6 flex items-center gap-3">
              <Clock3 className="h-5 w-5 text-volt" />
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  Playtime Ranks
                </h3>
                <p className="mt-1 text-sm text-mist">
                  Earn progression ranks by playing on RookMC.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {playtimeRanks.map((rank, index) => (
                <div
                  key={rank.name}
                  className="rounded-2xl border border-white/10 bg-panel/60 p-5"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ background: rank.color }}
                    />
                    <span className="font-mono text-xs text-mist">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h4
                    className="font-display text-lg font-extrabold"
                    style={{ color: rank.color }}
                  >
                    {rank.name}
                  </h4>
                  <p className="mt-1 text-sm text-mist">{rank.time}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={200}>
          <div className="mt-16 rounded-3xl border border-volt/20 bg-volt/5 p-6 text-center md:p-8">
            <ShieldCheck className="mx-auto h-8 w-8 text-volt" />
            <h3 className="mt-3 font-display text-xl font-extrabold text-white">
              Fair Play. No Pay-to-Win.
            </h3>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-mist">
              RookMC ranks provide cosmetics and convenience only. No paid
              combat advantages, Elo boosts or matchmaking advantages.
            </p>
            <p className="mt-4 font-mono text-xs font-bold tracking-wider text-red-400">
              ALL PURCHASES ARE FINAL — NO REFUNDS
            </p>
          </div>

          <p className="mt-7 text-center font-mono text-xs text-mist">
            For paid rank enquiries, join{" "}
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noreferrer"
              className="text-volt transition-colors hover:text-white"
            >
              discord.rookmc.top
            </a>{" "}
            and open a ticket. No website checkout is available.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
