import { Logo, PixelRook } from "./shared";
import { DISCORD_URL, serverIps } from "../data";

const nav = [
  { label: "Server", href: "#server" },
  { label: "Leaderboard", href: "#leaderboard" },
  { label: "Get Ranks", href: "#ranks" },
  { label: "Join Discord", href: "#discord" },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-white/8 bg-panel/40">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-mist">
              A competitive Minecraft PvP server. Crisp combat, fair matchmaking and a community
              that never logs off.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {serverIps.map((s) => (
                <span
                  key={s.label}
                  className="inline-flex items-center gap-2.5 rounded-lg border border-white/10 bg-ink/60 px-4 py-2.5 font-mono text-xs text-volt"
                >
                  <PixelRook className="h-4 w-4" />
                  <span className="text-mist">{s.label}</span>
                  {s.ip}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-mono text-[11px] uppercase tracking-[0.25em] text-mist">Navigate</h4>
            <ul className="mt-5 space-y-3">
              {nav.map((n) => (
                <li key={n.href}>
                  <a
                    href={n.href}
                    className="text-sm text-white/70 transition-colors duration-200 hover:text-volt"
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[11px] uppercase tracking-[0.25em] text-mist">Season 1</h4>
            <ul className="mt-5 space-y-3 text-sm text-white/70">
              <li className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-volt pulse-dot" />
                Season 1 starting soon
              </li>
              <li className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rotate-45 bg-volt" />
                KOTH daily at 18:00 UTC
              </li>
              <li className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rotate-45 bg-volt" />
                2v2 cup every Saturday
              </li>
            </ul>
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-block font-mono text-xs text-volt underline-offset-4 hover:underline"
            >
              discord.rookmc.top
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/6 pt-8 sm:flex-row sm:items-center">
          <p className="font-mono text-[11px] text-mist">
            © 2026 <span className="text-white">RookMC.top</span> — All rights reserved.
          </p>
          <p className="max-w-md font-mono text-[11px] leading-relaxed text-mist/70">
            RookMC is not affiliated with Mojang AB or Microsoft. Minecraft is a trademark of
            Mojang AB.
          </p>
        </div>
      </div>
    </footer>
  );
}
