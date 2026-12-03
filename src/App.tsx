import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import Nav from "./components/Nav";
import Hero, { Marquee, StatsBand } from "./components/Hero";
import Server from "./components/Server";
import Leaderboard from "./components/Leaderboard";
import PlayerProfile from "./components/PlayerProfile";
import Ranks from "./components/Ranks";
import DiscordSection from "./components/Discord";
import Footer from "./components/Footer";

function Toast() {
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    let timer: number;
    const handler = (e: Event) => {
      setMsg((e as CustomEvent<string>).detail);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setMsg(null), 2400);
    };
    window.addEventListener("rook:toast", handler);
    return () => {
      window.removeEventListener("rook:toast", handler);
      window.clearTimeout(timer);
    };
  }, []);

  if (!msg) return null;

  return (
    <div className="toast-anim fixed bottom-6 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-3 rounded-full border border-volt/40 bg-ink/90 py-3 pl-4 pr-6 shadow-[0_10px_50px_rgba(0,0,0,0.6)] backdrop-blur-xl">
      <span className="grid h-7 w-7 place-items-center rounded-full bg-volt text-ink">
        <Check className="h-4 w-4" />
      </span>
      <span className="whitespace-nowrap font-mono text-xs text-white">{msg}</span>
    </div>
  );
}

export default function App() {
  const [playerUuid, setPlayerUuid] = useState<string | null>(() => {
    const match = window.location.pathname.match(/^\/player\/([a-f0-9-]{36})\/?$/i);
    return match ? match[1] : null;
  });

  useEffect(() => {
    const handlePopState = () => {
      const match = window.location.pathname.match(/^\/player\/([a-f0-9-]{36})\/?$/i);
      setPlayerUuid(match ? match[1] : null);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const openPlayer = (uuid: string) => {
    window.history.pushState({}, "", `/player/${uuid}`);
    setPlayerUuid(uuid);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="relative min-h-screen bg-ink text-white">
      <div className="noise-overlay" aria-hidden="true" />
      <Nav />
      <main>
        {playerUuid ? (
          <PlayerProfile
            uuid={playerUuid}
            onBack={() => {
              window.history.pushState({}, "", "/");
              setPlayerUuid(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onPlayerClick={openPlayer}
          />
        ) : (
          <>
            <Hero />
            <Marquee />
            <StatsBand />
            <Server />
            <Leaderboard onPlayerClick={openPlayer} />
            <Ranks />
            <DiscordSection />
          </>
        )}
      </main>
      <Footer />
      <Toast />
    </div>
  );
}
