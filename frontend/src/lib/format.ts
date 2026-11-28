const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const inrFmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const numFmt = new Intl.NumberFormat("en-IN");

/** ₹1,25,000 — Indian grouping. */
export function inr(n: number): string {
  return inrFmt.format(Math.round(n));
}

/** 1,25,000 without the symbol. */
export function inNumber(n: number): string {
  return numFmt.format(Math.round(n));
}

/** ₹1.25 L / ₹12.4 K style compact money for KPI tiles. */
export function inrCompact(n: number): string {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)} K`;
  return inr(n);
}

function asDate(d: string | Date): Date {
  return typeof d === "string" ? new Date(d) : d;
}

/** DD MMM YYYY, e.g. 14 Nov 2026. */
export function fmtDate(d: string | Date | undefined | null): string {
  if (!d) return "—";
  const dt = asDate(d);
  if (isNaN(dt.getTime())) return "—";
  return `${String(dt.getDate()).padStart(2, "0")} ${MONTHS[dt.getMonth()]} ${dt.getFullYear()}`;
}

/** DD MMM, HH:mm for field-app timestamps. */
export function fmtDateTime(d: string | Date | undefined | null): string {
  if (!d) return "—";
  const dt = asDate(d);
  if (isNaN(dt.getTime())) return "—";
  const hh = String(dt.getHours()).padStart(2, "0");
  const mm = String(dt.getMinutes()).padStart(2, "0");
  return `${fmtDate(dt)}, ${hh}:${mm}`;
}

/** MMM 'YY — chart axis labels. */
export function fmtMonth(d: string | Date): string {
  const dt = asDate(d);
  return `${MONTHS[dt.getMonth()]} '${String(dt.getFullYear()).slice(2)}`;
}

export function timeAgo(d: string | Date): string {
  const dt = asDate(d).getTime();
  const diff = Date.now() - dt;
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return fmtDate(new Date(dt));
}

export function addDays(d: string | Date, days: number): Date {
  const dt = asDate(d);
  dt.setDate(dt.getDate() + days);
  return dt;
}

/** +91 98XXX XXXXX */
export function fmtPhone(p: string): string {
  const digits = p.replace(/\D/g, "").slice(-10);
  if (digits.length !== 10) return p;
  return `+91 ${digits.slice(0, 3)}XXX XXXXX`;
}

export function kg(n: number): string {
  return `${numFmt.format(Math.round(n * 10) / 10)} kg`;
}
