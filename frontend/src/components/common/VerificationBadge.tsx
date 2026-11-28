import { AlertTriangle, CheckCircle2, Clock, ShieldCheck, UploadCloud } from "lucide-react";
import type { Verification } from "@/data/types";
import { VERIFICATION_INFO } from "@/data/constants";
import { Tooltip } from "./Bits";

const CONF: Record<Verification, { cls: string; icon: typeof Clock }> = {
  "Allocated": { cls: "bg-slate-100 text-slate-700 border-slate-300", icon: Clock },
  "Partner reported": { cls: "bg-amber-50 text-amber-800 border-amber-300", icon: UploadCloud },
  "Wastree verified": { cls: "bg-emerald-50 text-emerald-800 border-emerald-300", icon: CheckCircle2 },
  "Independently audited": { cls: "bg-indigo-50 text-indigo-800 border-indigo-300", icon: ShieldCheck },
  "Rejected": { cls: "bg-red-50 text-red-800 border-red-300", icon: AlertTriangle },
};

/** 5-level tree verification badge with an explanatory tooltip. */
export function VerificationBadge({ status, className = "" }: { status: Verification; className?: string }) {
  const c = CONF[status];
  const Icon = c.icon;
  const info = VERIFICATION_INFO[status];
  return (
    <Tooltip tip={info?.desc ?? status}>
      <span
        data-testid={`verification-badge-${status.toLowerCase().replace(/ /g, "-")}`}
        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${c.cls} ${className}`}
      >
        <Icon size={12} />
        {status}
      </span>
    </Tooltip>
  );
}
