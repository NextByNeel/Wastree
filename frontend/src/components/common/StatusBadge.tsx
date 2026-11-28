const MAP: Record<string, string> = {
  // greens
  "Delivered": "bg-emerald-50 text-emerald-900 border-emerald-200",
  "Completed": "bg-emerald-50 text-emerald-900 border-emerald-200",
  "Dropped at hub": "bg-emerald-50 text-emerald-900 border-emerald-200",
  "Ready for production": "bg-emerald-50 text-emerald-900 border-emerald-200",
  "Paid": "bg-emerald-50 text-emerald-900 border-emerald-200",
  "Verified": "bg-emerald-50 text-emerald-900 border-emerald-200",
  "Healthy": "bg-emerald-50 text-emerald-900 border-emerald-200",
  "Accepted": "bg-emerald-50 text-emerald-900 border-emerald-200",
  "Converted to PO": "bg-emerald-50 text-emerald-900 border-emerald-200",
  "Verified — planted": "bg-emerald-50 text-emerald-900 border-emerald-200",
  // ambers
  "Packed": "bg-amber-50 text-amber-800 border-amber-200",
  "In production": "bg-amber-50 text-amber-800 border-amber-200",
  "En route": "bg-amber-50 text-amber-800 border-amber-200",
  "Arrived": "bg-amber-50 text-amber-800 border-amber-200",
  "Negotiation": "bg-amber-50 text-amber-800 border-amber-200",
  "Pending": "bg-amber-50 text-amber-800 border-amber-200",
  "Needs care": "bg-amber-50 text-amber-800 border-amber-200",
  "Cleaned": "bg-amber-50 text-amber-800 border-amber-200",
  "Sorted": "bg-amber-50 text-amber-800 border-amber-200",
  // sky
  "Shipped": "bg-sky-50 text-sky-800 border-sky-200",
  "Dispatched": "bg-sky-50 text-sky-800 border-sky-200",
  "Assigned": "bg-sky-50 text-sky-800 border-sky-200",
  "Quoted": "bg-sky-50 text-sky-800 border-sky-200",
  // neutral
  "Placed": "bg-sand-card text-forest border-forest/25",
  "PO Placed": "bg-sand-card text-forest border-forest/25",
  "Requested": "bg-sand-card text-forest border-forest/25",
  "Received": "bg-sand-card text-forest border-forest/25",
  "Submitted": "bg-sand-card text-forest border-forest/25",
  "In stock": "bg-sand-card text-forest border-forest/25",
  "Allocated": "bg-slate-100 text-slate-700 border-slate-300",
  // reds
  "Dead": "bg-red-50 text-red-800 border-red-200",
  "Rejected": "bg-red-50 text-red-800 border-red-200",
  "Overdue": "bg-red-50 text-red-800 border-red-200",
  // solid
  "Sold": "bg-forest text-sand border-forest",
  "Offline": "bg-forest/10 text-forest/70 border-forest/20",
  "Online": "bg-leaf-soft text-forest border-leaf/50",
};

export function StatusBadge({ status, className = "" }: { status: string; className?: string }) {
  const cls = MAP[status] ?? "bg-sand-card text-forest border-forest/25";
  return (
    <span
      data-testid={`status-badge-${status.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${cls} ${className}`}
    >
      {status}
    </span>
  );
}
