import { Link } from "react-router-dom";
import { REF_MAP } from "@/data/references";

/** Superscript citation: hover shows the source, click jumps to /research#ref-ID. */
export function Citation({ ids }: { ids: string[] }) {
  return (
    <sup className="ml-0.5 inline-flex gap-0.5 align-super">
      {ids.map((id) => {
        const ref = REF_MAP[id];
        return (
          <span key={id} className="group/cite relative">
            <Link
              to={`/research#ref-${id}`}
              data-testid={`citation-${id}`}
              className="rounded bg-leaf-soft px-1 text-[10px] font-bold text-forest no-underline transition-colors duration-200 hover:bg-forest hover:text-sand"
            >
              {id}
            </Link>
            {ref && (
              <span role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 w-64 -translate-x-1/2 rounded-lg bg-forest-deep px-3 py-2 text-left text-[11px] font-normal leading-snug text-sand opacity-0 shadow-warm-lg transition-opacity duration-200 group-hover/cite:opacity-100">
                <b className="text-leaf">{ref.source}</b><br />{ref.claim}
              </span>
            )}
          </span>
        );
      })}
    </sup>
  );
}

export type ClaimStatus = "Sourced" | "Secondary source" | "Estimate" | "Needs verification";
const CLAIM_CLS: Record<ClaimStatus, string> = {
  "Sourced": "bg-emerald-50 text-emerald-800 border-emerald-300",
  "Secondary source": "bg-amber-50 text-amber-800 border-amber-300",
  "Estimate": "bg-slate-100 text-slate-700 border-slate-300",
  "Needs verification": "bg-white text-terracotta border-terracotta",
};
export const STATUS_LABEL = { S: "Sourced", SS: "Secondary source", NV: "Needs verification" } as const;

export function ClaimBadge({ status }: { status: ClaimStatus }) {
  return (
    <span data-testid={`claim-badge-${status.toLowerCase().replace(/ /g, "-")}`} className={`inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-bold ${CLAIM_CLS[status]}`}>
      {status}
    </span>
  );
}
