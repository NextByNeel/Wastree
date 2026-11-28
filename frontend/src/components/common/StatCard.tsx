import type { ComponentType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { EstimatedChip } from "./Bits";

type IconType = ComponentType<{ size?: number | string; className?: string }>;

const TONES = {
  default: "bg-white border-forest/10",
  forest: "bg-forest text-sand border-forest",
  leaf: "bg-leaf-soft border-leaf/40 text-forest",
  terracotta: "bg-terracotta-soft border-terracotta/40 text-terracotta",
} as const;

export function StatCard({
  label, value, sub, icon: Icon, tone = "default", estimated = false, right, testid,
}: {
  label: string; value: ReactNode; sub?: string; icon?: IconType;
  tone?: keyof typeof TONES; estimated?: boolean; right?: ReactNode; testid?: string;
}) {
  const dark = tone === "forest";
  return (
    <div
      data-testid={testid}
      className={cn(
        "rounded-2xl border p-4 shadow-warm transition-transform duration-200 hover:-translate-y-0.5",
        TONES[tone],
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className={cn("text-[11px] font-bold uppercase tracking-[0.14em]", dark ? "text-sand/80" : "text-muted-foreground")}>
          {label}
        </p>
        {Icon && (
          <span className={cn("grid h-8 w-8 place-items-center rounded-lg", dark ? "bg-white/10 text-leaf" : "bg-leaf-soft text-forest")}>
            <Icon size={16} />
          </span>
        )}
      </div>
      <div className="mt-1.5 flex items-baseline gap-2">
        <span className={cn("text-2xl font-extrabold tracking-tight", dark ? "text-sand" : "text-forest")}>{value}</span>
        {estimated && <EstimatedChip />}
      </div>
      {sub && <p className={cn("mt-0.5 text-xs", dark ? "text-sand/70" : "text-muted-foreground")}>{sub}</p>}
      {right}
    </div>
  );
}
