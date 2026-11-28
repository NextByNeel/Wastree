import type { AppState, WasteCatKey } from "@/data/types";
import { PRODUCT_MAP } from "@/data/products";
import { WASTE_CATS } from "@/data/constants";
import { fmtMonth } from "./format";

/** All dashboard totals are derived from records — never hard-coded. */
export function metrics(s: AppState) {
  const collected = s.pickups.filter((p) => p.weights && (p.status === "Completed" || p.status === "Dropped at hub"));
  const byCat: Record<string, number> = {};
  for (const p of collected) for (const [k, v] of Object.entries(p.weights ?? {})) byCat[k] = (byCat[k] ?? 0) + (v ?? 0);
  const wasteKg = Object.values(byCat).reduce((a, b) => a + b, 0);
  const productsSold = s.orders.reduce((n, o) => n + o.items.reduce((m, l) => m + l.qty, 0), 0);
  const kgDiverted = s.orders.reduce((n, o) => n + o.items.reduce((m, l) => m + l.qty * PRODUCT_MAP[l.productId].kgDiverted, 0), 0);
  const co2 = s.orders.reduce((n, o) => n + o.items.reduce((m, l) => m + l.qty * PRODUCT_MAP[l.productId].co2Kg, 0), 0);
  const trees = s.trees;
  const allocated = trees.length;
  const planted = trees.filter((t) => t.plantedDate && t.verification !== "Rejected").length;
  const verified = trees.filter((t) => t.verification === "Wastree verified" || t.verification === "Independently audited").length;
  const audited = trees.filter((t) => t.verification === "Independently audited").length;
  const dead = trees.filter((t) => t.health === "Dead").length;
  const surviving = planted - dead;
  const b2c = s.orders.filter((o) => o.channel === "B2C").reduce((n, o) => n + o.total, 0);
  const b2b = s.orders.filter((o) => o.channel === "B2B").reduce((n, o) => n + o.total, 0);
  return { byCat, wasteKg, productsSold, kgDiverted, co2, allocated, planted, verified, audited, dead, surviving, b2c, b2b, collected };
}

/** Last 6 months series: waste kg, revenue split, trees. */
export function monthly(s: AppState) {
  const now = new Date();
  const rows: { m: string; key: string; waste: number; b2c: number; b2b: number; trees: number; planted: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    rows.push({ m: fmtMonth(d), key: `${d.getFullYear()}-${d.getMonth()}`, waste: 0, b2c: 0, b2b: 0, trees: 0, planted: 0 });
  }
  const k = (iso: string) => { const d = new Date(iso); return `${d.getFullYear()}-${d.getMonth()}`; };
  for (const p of s.pickups) {
    if (!p.weights) continue;
    const r = rows.find((x) => x.key === k(p.scheduledFor));
    if (r) r.waste += Object.values(p.weights).reduce((a, b) => a + (b ?? 0), 0);
  }
  for (const o of s.orders) {
    const r = rows.find((x) => x.key === k(o.placedAt));
    if (r) { if (o.channel === "B2C") r.b2c += o.total; else r.b2b += o.total; }
  }
  for (const t of s.trees) {
    const r = rows.find((x) => x.key === k(t.allocatedAt));
    if (r) r.trees += 1;
    if (t.plantedDate) { const r2 = rows.find((x) => x.key === k(t.plantedDate as string)); if (r2) r2.planted += 1; }
  }
  return rows.map((r) => ({ ...r, waste: Math.round(r.waste) }));
}

export function catRows(byCat: Record<string, number>) {
  return WASTE_CATS.map((c) => ({ name: c.short, key: c.key as WasteCatKey, kg: Math.round(byCat[c.key] ?? 0), color: c.color })).filter((r) => r.kg > 0);
}

export const CHART = { forest: "#1F4D3A", leaf: "#4CAF50", terracotta: "#C8643B", sand: "#B5893C", grid: "rgba(31,77,58,0.1)" };
