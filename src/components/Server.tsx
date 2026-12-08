import { Globe, ShieldCheck, Swords, Trophy, Users, Zap, type LucideIcon } from "lucide-react";
import { Reveal, SectionHeading } from "./shared";
import ServerStatus from "./ServerStatus";
import { SERVER_IP } from "../data";

const features: { icon: LucideIcon; title: string; desc: string }[] = [
  {
    icon: Zap,
    title: "Performance focused",
    desc: "A Paper-based Minecraft PvP experience built around responsive combat and smooth gameplay.",
  },
  {
    icon: ShieldCheck,
    title: "Fair-play protection",
    desc: "Server-side protection and staff moderation help keep matches fair.",
  },
  {
    icon: Swords,
    title: "Ranked ladders",
    desc: "Compete across dedicated PvP ladders, build your rating, and climb the leaderboard.",
  },
  {
    icon: Trophy,
    title: "Practice & events",
    desc: "Sharpen your skills, challenge other players, and take part in community events.",
  },
  {
    icon: Globe,
    title: "Java Edition",
    desc: "Play on Minecraft Java Edition with support for the server's configured versions.",
  },
  {
    icon: Users,
    title: "Community",
    desc: "Meet other players, find practice partners, and follow server announcements on Discord.",
  },
];

const steps = [
  {
    n: "01",
    title: "Launch Minecraft Java",
    desc: "Open Minecraft Java Edition using a version supported by the server.",
  },
  {
    n: "02",
    title: "Add RookMC",
    desc: `Add the server address: ${SERVER_IP}`,
  },
  {
    n: "03",
    title: "Join the arena",
    desc: "Connect to RookMC, choose your preferred game mode, and start playing.",
  },
];

export default function Server() {
  return (
    <section id="server" className="relative scroll-mt-24 py-24 md:py-32">
      <div className="absolute left-[-220px] top-1/4 h-[420px] w-[420px] rounded-full bg-volt/6 blur-[130px]" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-6">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          {/* left */}
          <div className="lg:col-span-5">
            <SectionHeading
              index="01"
              label="The Server"
              title={
                <>
                  One server.
                  <br />
                  <span className="text-outline">Every arena.</span>
                </>
              }
              description="RookMC is a PvP-focused Minecraft server with practice, ranked ladders, and casual modes. Compete, improve, and play with friends."
            />

            <div className="space-y-2">
              {steps.map((s, i) => (
                <Reveal key={s.n} delay={i * 90}>
                  <div className="group flex gap-5 rounded-2xl border border-white/8 bg-panel/60 p-5 transition-all duration-300 hover:border-volt/30 hover:bg-panel">
                    <span className="font-mono text-sm text-volt">{s.n}</span>
                    <div>
                      <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
                        {s.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-mist">{s.desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* right — feature grid */}
          <div className="lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-2">
              {features.map((f, i) => (
                <Reveal key={f.title} delay={(i % 2) * 80 + Math.floor(i / 2) * 60}>
                  <div className="group h-full rounded-2xl border border-white/8 bg-panel/60 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-volt/35 hover:bg-panel hover:shadow-[0_20px_50px_rgba(185,241,44,0.07)]">
                    <div className="mb-5 grid h-11 w-11 place-items-center rounded-xl border border-volt/25 bg-volt/8 text-volt transition-all duration-300 group-hover:bg-volt group-hover:text-ink group-hover:shadow-[0_0_24px_rgba(185,241,44,0.4)]">
                      <f.icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
                      {f.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-mist">{f.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={200}>
              <ServerStatus />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
