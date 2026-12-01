import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../utils/cn";

/* ---------------- Reveal on scroll ---------------- */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add("is-in");
            io.disconnect();
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={cn("reveal", className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* ---------------- Animated counter ---------------- */
export function Counter({
  to,
  suffix = "",
  prefix = "",
  decimals = 0,
  duration = 1800,
  className,
}: {
  to: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.disconnect();
          const start = performance.now();
          const tick = (now: number) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(2, -10 * p);
            setVal(to * (p === 1 ? 1 : eased));
            if (p < 1) raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        });
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, duration]);

  const formatted = val.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/* ---------------- Section heading ---------------- */
export function SectionHeading({
  index,
  label,
  title,
  description,
}: {
  index: string;
  label: string;
  title: ReactNode;
  description?: string;
}) {
  return (
    <div className="mb-12 md:mb-16">
      <Reveal>
        <div className="mb-5 flex items-center gap-4">
          <span className="font-mono text-xs text-volt">{index}</span>
          <span className="h-px w-12 bg-volt/40" />
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-mist">{label}</span>
        </div>
      </Reveal>
      <Reveal delay={80}>
        <h2 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-white sm:text-5xl lg:text-6xl">
          {title}
        </h2>
      </Reveal>
      {description && (
        <Reveal delay={160}>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-mist md:text-lg">{description}</p>
        </Reveal>
      )}
    </div>
  );
}

/* ---------------- Pixel rook logo ---------------- */
export function PixelRook({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <rect x="4" y="3" width="5" height="3.5" />
      <rect x="9.5" y="3" width="5" height="3.5" />
      <rect x="15" y="3" width="5" height="3.5" />
      <rect x="4" y="6.5" width="16" height="2.5" />
      <rect x="6" y="9" width="12" height="7.5" />
      <rect x="4" y="16.5" width="16" height="3" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <a href="#top" className="group flex items-center gap-3">
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-volt text-ink shadow-[0_0_24px_rgba(185,241,44,0.35)] transition-transform duration-300 group-hover:-translate-y-0.5">
        <PixelRook className="h-5 w-5" />
      </span>
      {!compact && (
        <span className="font-display text-sm font-bold tracking-[0.18em] text-white">
          ROOK<span className="text-volt">MC</span>
        </span>
      )}
    </a>
  );
}

/* ---------------- Player avatar (pixel gradient initial) ---------------- */
export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 360;
  return (
    <span
      className="relative grid shrink-0 place-items-center rounded-lg font-display font-bold text-white"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        background: `linear-gradient(135deg, hsl(${hash} 72% 55%), hsl(${(hash + 45) % 360} 72% 38%))`,
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.22), 0 4px 14px rgba(0,0,0,0.4)",
      }}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

/* ---------------- Toast ---------------- */
export function toast(msg: string) {
  window.dispatchEvent(new CustomEvent("rook:toast", { detail: msg }));
}
