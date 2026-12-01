import { useEffect, useState } from "react";
import { Copy, Menu, X, ArrowUpRight } from "lucide-react";
import { cn } from "../utils/cn";
import { Logo, toast } from "./shared";
import { DISCORD_URL, serverIps, SERVER_IP } from "../data";

const links = [
  { label: "Server", href: "#server" },
  { label: "Leaderboard", href: "#leaderboard" },
  { label: "Ranks", href: "#ranks" },
  { label: "Discord", href: "#discord" },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const copyIp = async (label: string, ip: string) => {
    try {
      await navigator.clipboard.writeText(ip);
    } catch {
      /* clipboard unavailable */
    }
    toast(`${label} IP copied — ${ip}`);
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6">
        <div
          className={cn(
            "mx-auto flex max-w-7xl items-center justify-between rounded-2xl border px-4 py-3 transition-all duration-500 sm:px-5",
            scrolled
              ? "border-white/10 bg-ink/80 shadow-[0_10px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl"
              : "border-transparent bg-transparent"
          )}
        >
          <Logo />

          <nav className="hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="rounded-full px-4 py-2 text-sm font-medium text-mist transition-colors duration-200 hover:bg-white/5 hover:text-white"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => copyIp("Java", SERVER_IP)}
              title={`Copy Java IP — ${SERVER_IP}`}
              className="group hidden items-center gap-2.5 rounded-full border border-white/12 bg-white/5 py-2 pl-4 pr-2 font-mono text-xs text-white transition-all duration-300 hover:border-volt/50 hover:bg-volt/10 sm:flex"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-volt pulse-dot" />
              {SERVER_IP}
              <span className="grid h-7 w-7 place-items-center rounded-full bg-white/8 text-mist transition-colors duration-300 group-hover:bg-volt group-hover:text-ink">
                <Copy className="h-3.5 w-3.5" />
              </span>
            </button>
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-full bg-volt px-5 py-2.5 text-sm font-semibold text-ink transition-all duration-300 hover:shadow-[0_0_30px_rgba(185,241,44,0.45)] md:flex"
            >
              Join Discord
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <button
              onClick={() => setOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full border border-white/12 bg-white/5 text-white lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <div
        className={cn(
          "fixed inset-0 z-[80] flex flex-col bg-ink/95 backdrop-blur-2xl transition-all duration-400 lg:hidden",
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <div className="flex items-center justify-between px-4 pt-4 sm:px-6">
          <Logo />
          <button
            onClick={() => setOpen(false)}
            className="grid h-10 w-10 place-items-center rounded-full border border-white/12 bg-white/5 text-white"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex flex-1 flex-col items-start justify-center gap-2 px-8">
          {links.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={cn(
                "group flex items-baseline gap-4 font-display text-4xl font-extrabold text-white transition-all duration-500",
                open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
              )}
              style={{ transitionDelay: open ? `${120 + i * 70}ms` : "0ms" }}
            >
              <span className="font-mono text-sm text-volt">0{i + 1}</span>
              <span className="transition-colors group-hover:text-volt">{l.label}</span>
            </a>
          ))}
        </nav>
        <div className="space-y-2.5 px-8 pb-10">
          {serverIps.map((s) => (
            <button
              key={s.label}
              onClick={() => {
                copyIp(s.label, s.ip);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between rounded-2xl border border-white/12 bg-white/5 px-5 py-4 font-mono text-sm text-white"
            >
              <span className="flex items-center gap-2.5">
                <span className="w-16 text-left text-[10px] uppercase tracking-[0.2em] text-volt">
                  {s.label}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-volt pulse-dot" />
                {s.ip}
              </span>
              <Copy className="h-4 w-4 text-mist" />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
