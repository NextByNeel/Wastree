import { ArrowRight, Cog, Filter, Package, Recycle } from "lucide-react";
import type { Product } from "@/data/types";

const STEPS = [
  { key: "waste", label: "Waste collected", icon: Recycle },
  { key: "sorting", label: "Sorted at hub", icon: Filter },
  { key: "processing", label: "Processed", icon: Cog },
  { key: "product", label: "Finished product", icon: Package },
] as const;

/** Waste → sorting → processing → product visual on every product page. */
export function TransformationJourney({ product }: { product: Product }) {
  return (
    <div className="grid gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] sm:items-stretch" data-testid="transformation-journey">
      {STEPS.map((s, i) => (
        <div key={s.key} className="contents">
          <div className="rounded-2xl border border-forest/12 bg-white p-3.5 shadow-warm">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-leaf-soft text-forest">
              <s.icon size={17} />
            </span>
            <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-terracotta">Step {i + 1}</p>
            <p className="text-sm font-bold text-forest">{s.label}</p>
            <p className="mt-1 text-xs leading-snug text-muted-foreground">{product.transformation[s.key]}</p>
          </div>
          {i < STEPS.length - 1 && (
            <div className="grid place-items-center text-leaf max-sm:rotate-90">
              <ArrowRight size={16} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
