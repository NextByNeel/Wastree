import type { ComponentType, ReactNode } from "react";
import { Leaf } from "lucide-react";

type IconType = ComponentType<{ size?: number | string; className?: string }>;

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-forest/10 ${className}`} />;
}

export function Progress({
  value, className = "", barClass = "bg-leaf",
}: { value: number; className?: string; barClass?: string }) {
  return (
    <div
      className={`h-2 w-full overflow-hidden rounded-full bg-forest/10 ${className}`}
      role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ${barClass}`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export function Toggle({
  checked, onCheckedChange, testid, ariaLabel,
}: { checked: boolean; onCheckedChange: (v: boolean) => void; testid?: string; ariaLabel?: string }) {
  return (
    <button
      type="button" role="switch" aria-checked={checked} aria-label={ariaLabel}
      data-testid={testid}
      onClick={() => onCheckedChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 ${checked ? "bg-leaf" : "bg-forest/25"}`}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all duration-200 ${checked ? "left-6" : "left-1"}`}
      />
    </button>
  );
}

/** Impact numbers must carry this unless backed by a verified record. */
export function EstimatedChip({ label = "Estimated" }: { label?: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-1.5 py-px text-[10px] font-bold uppercase tracking-wider text-amber-800">
      {label}
    </span>
  );
}

export function EmptyState({
  icon: Icon = Leaf, title, body, action,
}: { icon?: IconType; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-forest/25 bg-white/60 px-6 py-12 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-leaf-soft text-forest">
        <Icon size={22} />
      </span>
      <p className="mt-3 font-semibold text-forest">{title}</p>
      {body && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SectionHeading({
  overline, title, sub, right,
}: { overline?: string; title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        {overline && <p className="overline-label">{overline}</p>}
        <h2 className="font-heading text-2xl font-bold tracking-tight text-forest md:text-3xl">{title}</h2>
        {sub && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function PageTitle({
  title, sub, right,
}: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-forest md:text-[28px]">{title}</h1>
        {sub && <p className="mt-0.5 text-sm text-muted-foreground">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function KV({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5">
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{k}</span>
      <span className="text-right text-sm font-semibold text-foreground">{v}</span>
    </div>
  );
}

/** Lightweight CSS tooltip — no portalled component needed. */
export function Tooltip({ tip, children }: { tip: string; children: ReactNode }) {
  return (
    <span className="group/tt relative inline-flex cursor-help items-center" tabIndex={0}>
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 w-56 -translate-x-1/2 rounded-lg bg-forest-deep px-3 py-2 text-left text-xs font-normal not-italic leading-snug text-sand opacity-0 shadow-warm-lg transition-opacity duration-200 group-hover/tt:opacity-100 group-focus-within/tt:opacity-100"
      >
        {tip}
      </span>
    </span>
  );
}
