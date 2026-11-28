import { Link } from "react-router-dom";
import { ArrowRight, Boxes, Factory, ShieldCheck, ShoppingBag, Sparkles, TreeDeciduous, Truck } from "lucide-react";
import type { TraceChain as Chain } from "@/lib/trace";
import { cn } from "@/lib/utils";
import { IdLink } from "@/components/common/IdLink";

const STEPS = [
  { key: "pickups", label: "Waste Pickup", icon: Truck },
  { key: "batches", label: "Waste Batch", icon: Boxes },
  { key: "pbs", label: "Production Batch", icon: Factory },
  { key: "units", label: "Product Unit", icon: Sparkles },
  { key: "orders", label: "Order", icon: ShoppingBag },
  { key: "trees", label: "Tree", icon: TreeDeciduous },
  { key: "audit", label: "Growth & Audit", icon: ShieldCheck },
] as const;

/** Horizontal (vertical on mobile) clickable chain: Pickup → … → Verified impact. */
export function TraceChain({ chain, compact = false }: { chain: Chain; compact?: boolean }) {
  return (
    <div className={cn("flex flex-col gap-2 lg:flex-row lg:items-stretch", compact && "gap-1.5")}>
      {STEPS.map((step, i) => {
        const list: { id: string; sub?: string }[] =
          step.key === "pickups" ? chain.pickups.map((p) => ({ id: p.id, sub: p.city }))
          : step.key === "batches" ? chain.batches.map((b) => ({ id: b.id, sub: `${b.hubKg} kg` }))
          : step.key === "pbs" ? chain.pbs.map((p) => ({ id: p.id, sub: `${p.units} units` }))
          : step.key === "units" ? chain.units.map((u) => ({ id: u.id, sub: u.status }))
          : step.key === "orders" ? chain.orders.map((o) => ({ id: o.id, sub: o.channel }))
          : step.key === "trees" ? chain.trees.map((t) => ({ id: t.id, sub: t.verification }))
          : chain.trees.filter((t) => t.auditId).map((t) => ({ id: t.auditId as string, sub: t.auditDate?.slice(0, 10) }));
        const empty = list.length === 0;
        return (
          <div key={step.key} className="flex flex-1 flex-col gap-2 lg:flex-row lg:items-stretch">
            <div
              className={cn(
                "min-w-0 flex-1 rounded-xl border p-3 transition-colors duration-200",
                empty ? "border-dashed border-forest/20 bg-white/50" : "border-forest/15 bg-white shadow-warm",
              )}
              data-testid={`trace-node-${step.key}`}
            >
              <div className="flex items-center gap-1.5">
                <step.icon size={13} className={empty ? "text-forest/30" : "text-leaf"} />
                <p className={cn("text-[10px] font-bold uppercase tracking-[0.14em]", empty ? "text-forest/35" : "text-forest")}>
                  {step.label}
                </p>
                {!empty && list.length > 1 && (
                  <span className="ml-auto rounded-full bg-leaf-soft px-1.5 text-[10px] font-extrabold text-forest">×{list.length}</span>
                )}
              </div>
              <div className="mt-1.5 space-y-1">
                {empty ? (
                  <p className="font-mono text-xs text-forest/30">—</p>
                ) : (
                  list.slice(0, compact ? 2 : 4).map((x) => (
                    <p key={x.id} className="truncate text-xs">
                      <IdLink id={x.id} />
                      {x.sub && <span className="ml-1.5 text-[10px] font-semibold text-muted-foreground">{x.sub}</span>}
                    </p>
                  ))
                )}
              </div>
            </div>
            {i < STEPS.length - 1 && (
              <div className="grid place-items-center px-0.5 text-leaf lg:py-0 lg:px-0">
                <ArrowRight size={15} className="rotate-90 lg:rotate-0" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function TraceHint() {
  return (
    <p className="text-xs text-muted-foreground">
      Click any ID to open its full journey. Try <IdLink id="PK-2026-0101" /> or paste IDs on the{" "}
      <Link to="/track" className="font-bold text-forest underline decoration-leaf/60 underline-offset-2">Track page</Link>.
    </p>
  );
}
