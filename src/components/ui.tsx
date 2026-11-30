import { useEffect, useRef, type ReactNode } from "react";

/** The page's one headline. It takes focus on arrival so keyboard and screen reader users start here. */
export function PageTitle({ children, tab, className = "text-[34px] leading-[1.1]" }: { children: ReactNode; tab: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    document.title = `${tab} | TEE`;
    ref.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [tab]);
  return (
    <h1 ref={ref} tabIndex={-1} className={`font-bold ${className}`}>
      {children}
    </h1>
  );
}

/** Three surface levels give the UI depth. */
export const panel = "rounded-2xl border border-line bg-panel";
export const raised = "rounded-2xl border border-line-strong bg-raised shadow-raised";
export const lit = "lit rounded-2xl bg-lamp text-ground shadow-lamp";

export function Bar({ value, max, label, className = "h-5" }: { value: number; max: number; label: string; className?: string }) {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div role="img" aria-label={label} className={`overflow-hidden rounded-full border-2 border-white ${className}`}>
      <div className="h-full bg-sky transition-[width] duration-700 ease-out motion-reduce:transition-none" style={{ width: `${percent}%` }} />
    </div>
  );
}

/** A progress ring. `children` goes in the middle. */
export function Ring({ value, max, size, stroke, label, children }: { value: number; max: number; size: number; stroke: number; label?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const around = 2 * Math.PI * r;
  const filled = max > 0 ? Math.min(1, value / max) * around : 0;
  return (
    <span role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute inset-0 -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-line-strong)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-sky)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${filled} ${around}`}
          className="transition-[stroke-dasharray] duration-700 motion-reduce:transition-none"
        />
      </svg>
      {children && <span className="relative flex flex-col items-center leading-none">{children}</span>}
    </span>
  );
}

export function Chip({ on, onClick, children, className = "min-h-11 text-base" }: { on: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-lg border-2 px-3.5 font-bold ${on ? "border-sky bg-sky text-ground" : "border-edge hover:border-white"} ${className}`}
    >
      {children}
    </button>
  );
}

export const Tag = ({ children, className = "bg-raised" }: { children: ReactNode; className?: string }) => (
  <span className={`rounded-full px-3 py-1 text-[15px] ${className}`}>{children}</span>
);

/** The sky-blue "Up to 30 XP" style label. */
export const SkyTag = ({ children }: { children: ReactNode }) => <span className="rounded-full bg-sky-tint px-3 py-1 text-[15px] font-bold text-sky">{children}</span>;

/** A big T or E in a tile. Lit when its pillar is open. */
export const LetterTile = ({ letter, on = false, className = "size-11 text-[28px]" }: { letter: string; on?: boolean; className?: string }) => (
  <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-[10px] font-bold ${on ? "bg-sky text-ground shadow-glow" : "border border-line-strong bg-raised text-sky"} ${className}`}>
    {letter}
  </span>
);

/** Extra detail, one tap away and never in the way. */
export function More({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <details className={`text-[17px] leading-normal ${className}`}>
      <summary className="inline-flex min-h-11 list-none items-center font-bold underline [&::-webkit-details-marker]:hidden">{label}</summary>
      {children}
    </details>
  );
}

const button = "inline-flex items-center justify-center rounded-[10px] px-8 font-bold transition-transform active:scale-[0.98] motion-reduce:transition-none";
export const darkButton = `${button} bg-ground text-white shadow-button hover:bg-black`;
export const lampButton = `${button} bg-lamp text-ground hover:bg-white`;
export const skyButton = `${button} bg-sky text-ground hover:bg-white`;
export const outlineButton = `${button} border-2 border-sky bg-raised text-sky hover:bg-sky-tint`;
