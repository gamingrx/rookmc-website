import { useEffect, useState } from "react";
import { SERVER_IP } from "../data";

type StatusPayload = { online?: boolean; players?: { online?: number; max?: number }; version?: { name_clean?: string } };

export default function ServerStatus() {
  const [status, setStatus] = useState<StatusPayload | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    const fetchStatus = async () => {
      try {
        const r = await fetch(`https://api.mcstatus.io/v2/status/java/${encodeURIComponent(SERVER_IP)}`, { cache: "no-store" });
        if (!r.ok) throw new Error("status failed");
        const data = await r.json() as StatusPayload;
        if (active) { setStatus(data); setError(false); }
      } catch { if (active) setError(true); }
    };
    fetchStatus();
    const interval = window.setInterval(fetchStatus, 60_000);
    return () => { active = false; window.clearInterval(interval); };
  }, []);
  const online = status?.online === true;
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-volt/20 bg-gradient-to-r from-volt/10 to-transparent p-6">
      <div className="flex items-center gap-4">
        <span className={`h-2 w-2 rounded-full ${online ? "bg-volt pulse-dot" : "bg-red-400"}`} />
        <p className="text-sm text-white">Server: <span className={`font-semibold ${online ? "text-volt" : "text-red-300"}`}>{online ? "Online" : error ? "Status unavailable" : status ? "Offline" : "Checking…"}</span>
          {online && <span className="ml-2 font-mono text-xs text-mist">{status?.players?.online ?? 0}/{status?.players?.max ?? "?"} players</span>}
        {online && status?.version?.name_clean && <span className="ml-2 font-mono text-xs text-mist">{status.version.name_clean}</span>}
        </p>
      </div>
      <span className="font-mono text-xs text-mist">Java {SERVER_IP} · auto-refresh 60s</span>
    </div>
  );
}
