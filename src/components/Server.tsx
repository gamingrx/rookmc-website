import { Globe, ShieldCheck, Swords, Trophy, Users, Zap, type LucideIcon } from "lucide-react";
import { Reveal, SectionHeading } from "./shared";
import ServerStatus from "./ServerStatus";
import { SERVER_IP, SERVER_IP_BEDROCK } from "../data";

const features: { icon: LucideIcon; title: string; desc: string }[] = [
  {
    icon: Zap,
    title: "Performance focused",
    desc: "A Paper-based PvP setup with arena-focused configuration and lightweight server-side features.",
  },
  {
    icon: ShieldCheck,
    title: "Fair-play protection",
    desc: "Server-side protection and staff moderation help keep matches fair for everyone.",
  },
  {
    icon: Swords,
    title: "Ranked ladders",
    desc: "Ten PvP styles with their own ratings, so players can compete in the modes they enjoy.",
  },
  {
    icon: Trophy,
    title: "Events & fun modes",
    desc: "Practice, compete with friends, and take part in special events and casual game modes.",
  },
  {
    icon: Globe,
    title: "Java + Bedrock Cross-play",
    desc: `Geyser bridges both editions — Bedrock players connect on ${SERVER_IP_BEDROCK} and fight side by side with Java.`,
  },
  {
    icon: Users,
    title: "Community",
    desc: "Meet other players, find practice partners, and follow server announcements through the community channels.",
  },
];

const steps = [
  {
    n: "01",
    title: "Launch your edition",
    desc: "Java 1.8.9 up to 1.21, or Bedrock on any device — one account plays on both platforms.",
  },
  {
    n: "02",
    title: "Add the server",
    desc: `Java → address ${SERVER_IP}. Bedrock → address ${SERVER_IP} with port 5012.`,
  },
  {
    n: "03",
    title: "Drop into spawn",
    desc: "Hit Join Server, grab a kit, and queue for your first ranked match.",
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
