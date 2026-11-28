import { CheckCircle2, CircleDashed, Sprout, TrendingUp, TriangleAlert, XCircle } from "lucide-react";
import type { Tree } from "@/data/types";
import { cn } from "@/lib/utils";
import { fmtDate } from "@/lib/format";
import { IdLink } from "@/components/common/IdLink";
import { Img } from "@/components/common/Img";
import { StatusBadge } from "@/components/common/StatusBadge";

/** Allocated → Sapling planted → 3-month → 6-month → 12-month → Established. */
export function TreeGrowthTimeline({ tree, className = "" }: { tree: Tree; className?: string }) {
  const planted = Boolean(tree.plantedDate);
  const stages: { label: string; date?: string; state: "done" | "current" | "pending" | "dead"; note?: string; photo?: string }[] = [
    { label: "Allocated — funded by a sale", date: tree.allocatedAt, state: "done" },
    planted
      ? { label: "Sapling planted", date: tree.plantedDate, state: tree.verification === "Rejected" ? "dead" : "done", photo: tree.photo }
      : { label: "Sapling planted", state: "current", note: "Awaiting plantation partner" },
  ];
  for (const c of tree.checks) {
    const done = Boolean(c.doneDate);
    stages.push({
      label: `${c.stage} check`,
      date: c.doneDate ?? c.dueDate,
      state: done ? (c.health === "Dead" ? "dead" : "done") : "pending",
      note: c.notes,
      photo: c.photo,
    });
  }
  const verified = tree.verification === "Wastree verified" || tree.verification === "Independently audited";
  stages.push({
    label: "Established",
    state: verified && tree.checks.every((c) => c.doneDate) ? "done" : "pending",
    note: verified ? "Growth verified — impact counts towards verified totals" : "Verifiable after verified growth checks",
  });

  const iconFor = (st: string) =>
    st === "done" ? CheckCircle2 : st === "dead" ? XCircle : st === "current" ? Sprout : CircleDashed;

  return (
    <div className={cn("space-y-0", className)} data-testid="tree-growth-timeline">
      {tree.rejectedReason && (
        <div className="mb-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5">
          <TriangleAlert size={16} className="mt-0.5 shrink-0 text-red-700" />
          <p className="text-xs leading-snug text-red-900">
            <b>Upload rejected:</b> {tree.rejectedReason}. A replacement tree keeps this customer's link.
            {tree.replacedBy && <> Replacement: <IdLink id={tree.replacedBy} /></>}
          </p>
        </div>
      )}
      <ol className="relative space-y-5 border-l-2 border-forest/15 pl-5">
        {stages.map((st, i) => {
          const Icon = iconFor(st.state);
          return (
            <li key={i} className="relative">
              <span
                className={cn(
                  "absolute -left-[31px] grid h-6 w-6 place-items-center rounded-full border-2 bg-white",
                  st.state === "done" ? "border-leaf text-forest" : st.state === "dead" ? "border-red-300 text-red-600" : st.state === "current" ? "border-leaf text-leaf animate-node-pulse" : "border-forest/20 text-forest/30",
                )}
              >
                <Icon size={13} />
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <p className={cn("text-sm font-bold", st.state === "pending" ? "text-forest/40" : "text-forest")}>{st.label}</p>
                {st.date && <span className="text-xs text-muted-foreground">{fmtDate(st.date)}</span>}
                {st.state === "pending" && <StatusBadge status="Pending" />}
              </div>
              {st.note && <p className="mt-0.5 text-xs text-muted-foreground">{st.note}</p>}
              {st.photo && st.state !== "pending" && (
                <Img src={st.photo} alt={`${st.label} photo`} className="mt-2 h-28 w-40 rounded-xl border border-forest/10 object-cover" />
              )}
            </li>
          );
        })}
      </ol>
      {tree.health === "Needs care" && (
        <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-amber-700">
          <TrendingUp size={13} /> Latest field note: needs care — the plantation partner has a follow-up task.
        </p>
      )}
      {tree.auditId && (
        <p className="mt-2 text-xs text-muted-foreground">
          Third-party audit <span className="font-mono font-bold text-forest">{tree.auditId}</span> on {fmtDate(tree.auditDate)}.
        </p>
      )}
      <p className="mt-2 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        <Sprout size={11} /> Growth records are uploaded geo-tagged by the plantation partner
      </p>
    </div>
  );
}
