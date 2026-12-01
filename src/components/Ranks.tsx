import { ArrowUpRight, Check } from "lucide-react";
import { cn } from "../utils/cn";
import { Reveal, SectionHeading } from "./shared";
import { ranks, DISCORD_URL, type Rank } from "../data";

function RankCard({ rank, index }: { rank: Rank; index: number }) {
  const featured = !!rank.featured;
  return (
    <Reveal delay={index * 100} className="h-full">
      <div
        className={cn(
          "relative flex h-full flex-col rounded-3xl border p-7 transition-all duration-300",
          featured
            ? "border-2 bg-gradient-to-b from-[#f2c14e]/10 via-panel to-panel shadow-[0_0_70px_rgba(242,193,78,0.14)]"
            : "border-white/10 bg-panel/60 hover:-translate-y-1.5 hover:border-white/25"
        )}
        style={featured ? { borderColor: "rgba(242,193,78,0.65)" } : undefined}
      >
        {/* header: dot + name + badge */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="h-3 w-3 rounded-full"
              style={{ background: rank.color, boxShadow: `0 0 14px ${rank.color}` }}
            />
            <h3 className="font-display text-2xl font-extrabold text-white">{rank.name}</h3>
          </div>
          {rank.badge && (
            <span
              className={cn(
                "whitespace-nowrap rounded-full px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]",
                featured
                  ? "border border-[#f2c14e]/40 bg-[#f2c14e]/10 text-[#f2c14e]"
                  : "border border-white/10 bg-white/5 text-mist"
              )}
            >
              {rank.badge}
            </span>
          )}
        </div>

        {/* in-chat preview */}
        <div className="mt-6 rounded-xl border border-white/5 bg-ink/80 px-4 py-3.5 font-mono text-xs leading-relaxed">
          <span className="text-mist/60">{rank.chat.code}</span>
          <span className="mx-2 text-white/25">|</span>
          <span style={{ color: rank.color }}>{rank.chat.rankTag}</span>
          <span className="ml-1.5" style={{ color: rank.color }}>
            {rank.chat.player}
          </span>
          <span className="text-white/40">: </span>
          <span className="text-mist">{rank.chat.message}</span>
        </div>

        {/* perks */}
        <ul className="mt-6 flex-1 space-y-3.5">
          {rank.perks.map((perk) => (
            <li key={perk} className="flex items-start gap-3 text-sm text-white/85">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4ade80]" strokeWidth={3} />
              <span>{perk}</span>
            </li>
          ))}
        </ul>

        {/* CTA */}
        <a
          href={DISCORD_URL}
          target="_blank"
          rel="noreferrer"
          className={cn(
            "group mt-8 flex items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold transition-all duration-300",
            featured
              ? "bg-[#f2c14e] text-ink hover:shadow-[0_0_45px_rgba(242,193,78,0.5)]"
              : "border border-white/15 text-white hover:border-volt/60 hover:text-volt"
          )}
        >
          Get {rank.name} in Discord
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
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
          label="Get Ranks"
          title={
            <>
              Pick your
              <br />
              <span className="text-outline">rank.</span>
            </>
          }
          description="Support RookMC and flex in style — chat prefixes, armor trims, kill & death effects, shield presets and bigger parties. Every perk is cosmetic or lobby-only, so PvP stays fair for everyone."
        />

        <div className="grid gap-5 md:grid-cols-3">
          {ranks.map((rank, i) => (
            <RankCard key={rank.id} rank={rank} index={i} />
          ))}
        </div>

        <Reveal delay={200}>
          <p className="mt-8 text-center font-mono text-xs text-mist">
            Ranks are claimed in our Discord — join{" "}
            <span className="text-volt">discord.rookmc.top</span> and open a ticket · Perks apply
            instantly · VIP+ and Elite include all lower rank perks
          </p>
        </Reveal>
      </div>
    </section>
  );
}
