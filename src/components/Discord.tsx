import { ArrowUpRight, Hash } from "lucide-react";
import { Avatar, Counter, Reveal, SectionHeading } from "./shared";
import { chatMessages, DISCORD_URL } from "../data";

function DiscordMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.058a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.009c.12.099.246.197.373.292a.077.077 0 0 1-.006.128 12.3 12.3 0 0 1-1.873.891.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.029 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.055c.5-5.177-.838-9.674-3.549-13.66a.06.06 0 0 0-.031-.029ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
    </svg>
  );
}

export default function DiscordSection() {
  return (
    <section id="discord" className="relative scroll-mt-24 border-t border-white/6 py-24 md:py-32">
      <div className="absolute right-[-180px] bottom-0 h-[380px] w-[380px] rounded-full bg-[#5865f2]/10 blur-[130px]" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-6">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-panel2 via-panel to-ink p-8 sm:p-12 lg:p-16">
          <div className="bg-grid mask-fade absolute inset-0 opacity-60" />
          <div className="absolute -right-24 -top-24 h-[340px] w-[340px] rounded-full bg-volt/8 blur-[110px]" />

          <div className="relative grid items-center gap-12 lg:grid-cols-2">
            {/* left */}
            <div>
              <SectionHeading
                index="04"
                label="Join Discord"
                title={
                  <>
                    Enter the
                    <br />
                    <span className="text-volt">war room.</span>
                  </>
                }
                description="Scrims, tournaments, patch notes, LFG channels and a staff team that actually answers. If it happens on RookMC, it starts on Discord."
              />

              <Reveal delay={180}>
                <div className="mb-8 flex flex-wrap gap-6">
                  {[
                    { v: 8412, s: "+", l: "Members" },
                    { v: 1180, s: "", l: "Online now" },
                    { v: 96, s: "%", l: "Tickets answered" },
                  ].map((s) => (
                    <div key={s.l}>
                      <div className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                        <Counter to={s.v} suffix={s.s} />
                      </div>
                      <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-mist">
                        {s.l}
                      </div>
                    </div>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={240}>
                <a
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-3 rounded-full bg-volt px-8 py-4 text-sm font-semibold text-ink transition-all duration-300 hover:shadow-[0_0_50px_rgba(185,241,44,0.5)]"
                >
                  <DiscordMark className="h-5 w-5" />
                  discord.rookmc.top
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </Reveal>
            </div>

            {/* right — chat mock */}
            <Reveal delay={150}>
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink/80 shadow-[0_30px_80px_rgba(0,0,0,0.5)]">
                <div className="flex items-center justify-between border-b border-white/8 px-5 py-3.5">
                  <span className="flex items-center gap-2 font-mono text-xs text-white">
                    <Hash className="h-4 w-4 text-volt" />
                    general
                  </span>
                  <span className="flex items-center gap-2 font-mono text-[11px] text-mist">
                    <span className="h-1.5 w-1.5 rounded-full bg-volt pulse-dot" />
                    1,180 online
                  </span>
                </div>
                <div className="space-y-5 p-5">
                  {chatMessages.map((m) => (
                    <div key={m.name + m.time} className="flex gap-3.5">
                      <Avatar name={m.name} size={36} />
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2">
                          <span className="text-sm font-semibold" style={{ color: m.color }}>
                            {m.name}
                          </span>
                          <span className="font-mono text-[10px] text-mist">{m.time}</span>
                        </div>
                        <p className="mt-0.5 text-sm leading-relaxed text-white/80">{m.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t border-white/8 px-5 py-3.5">
                  <div className="flex items-center gap-2.5 rounded-lg border border-white/8 bg-white/4 px-4 py-2.5">
                    <span className="text-sm text-mist">Message #general</span>
                    <span className="ml-auto h-4 w-2 animate-pulse bg-volt/70" />
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
