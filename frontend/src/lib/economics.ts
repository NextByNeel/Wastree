import type { AppState, Product } from "@/data/types";
import { PRODUCTS, PRODUCT_MAP } from "@/data/products";

/** Per-tree programme cost: planting fee + 3 growth-check fees − partner subsidy. */
export const TREE_COST = { planting: 120, checks: 3, perCheck: 30, subsidy: 60 };
export const TREE_COST_TOTAL = TREE_COST.planting + TREE_COST.checks * TREE_COST.perCheck - TREE_COST.subsidy; // ₹150

export interface UnitEcon {
  product: Product; waste: number; processing: number; packaging: number; tree: number; logistics: number;
  cost: number; price: number; margin: number; marginPct: number;
}

/** Estimated B2C unit economics — single source for Reports and the business-model slide. */
export function unitEcon(p: Product): UnitEcon {
  const waste = Math.round(p.kgDiverted * 22);
  const processing = Math.round(p.b2cPrice * 0.28);
  const packaging = Math.round(Math.min(90, p.b2cPrice * 0.06));
  // Paver tiles sell in 500s and fund one tree per order line → ≈ ₹3 per tile.
  const tree = p.id === "P7" ? 3 : TREE_COST_TOTAL;
  const logistics = p.id === "P7" ? 6 : Math.round(Math.max(35, p.b2cPrice * 0.07));
  const cost = waste + processing + packaging + tree + logistics;
  const margin = p.b2cPrice - cost;
  return { product: p, waste, processing, packaging, tree, logistics, cost, price: p.b2cPrice, margin, marginPct: (margin / p.b2cPrice) * 100 };
}

/** Live revenue, volume and tree-programme figures computed from the demo records. */
export function businessModel(s: AppState) {
  const byProduct = PRODUCTS.map((p) => {
    let units = 0, revenue = 0, b2cUnits = 0;
    for (const o of s.orders) for (const l of o.items) {
      if (l.productId !== p.id) continue;
      units += l.qty; revenue += l.qty * l.price;
      if (o.channel === "B2C") b2cUnits += l.qty;
    }
    const e = unitEcon(p);
    return { ...e, units, revenue, b2cUnits, contribution: e.margin * b2cUnits };
  });
  const b2c = s.orders.filter((o) => o.channel === "B2C").reduce((n, o) => n + o.total, 0);
  const b2b = s.orders.filter((o) => o.channel === "B2B").reduce((n, o) => n + o.total, 0);
  const total = b2c + b2b;

  const catMap: Record<string, number> = {};
  for (const r of byProduct) catMap[r.product.category] = (catMap[r.product.category] ?? 0) + r.revenue;
  const byCategory = Object.entries(catMap).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);

  // Tree programme
  const allocated = s.trees.length;
  const replacements = s.trees.filter((t) => t.replacementOf).length;
  const verifiedPlantings = s.trees.filter((t) => t.verification === "Wastree verified" || t.verification === "Independently audited").length;
  const verifiedChecks = s.trees.reduce((n, t) => n + t.checks.filter((c) => c.verified).length, 0);
  const avgPlant = s.treePartners.reduce((n, p) => n + p.feePlanting, 0) / Math.max(1, s.treePartners.length);
  const avgCheck = s.treePartners.reduce((n, p) => n + p.feeCheck, 0) / Math.max(1, s.treePartners.length);
  const feesEarned = Math.round(verifiedPlantings * avgPlant + verifiedChecks * avgCheck);
  const committed = allocated * TREE_COST_TOTAL;
  const productsSold = byProduct.reduce((n, r) => n + r.units, 0);
  const b2cOrders = s.orders.filter((o) => o.channel === "B2C");
  const aov = b2cOrders.length ? b2c / b2cOrders.length : 0;
  const blendedB2CMargin = byProduct.reduce((n, r) => n + r.contribution, 0) /
    Math.max(1, byProduct.reduce((n, r) => n + r.price * r.b2cUnits, 0)) * 100;

  return {
    byProduct, byCategory, b2c, b2b, total, productsSold, aov, blendedB2CMargin,
    b2cOrders: b2cOrders.length, b2bOrders: s.orders.length - b2cOrders.length,
    tree: { allocated, replacements, verifiedPlantings, verifiedChecks, feesEarned, committed, pctOfRevenue: (committed / Math.max(1, total)) * 100 },
  };
}

export { PRODUCT_MAP };
