import type { WasteCatKey } from "./types";

/** Section 6.2 collection partner rate card. buy = Wastree buy rate for clean, sorted grade (₹/kg, Estimate). */
export interface RateRow { key: string; material: string; benchmark: string; refs: string[]; buy: string; cat: WasteCatKey | null; defaultRate: number; adminSet?: boolean; notBought?: boolean }

export const RATE_ROWS: RateRow[] = [
  { key: "newspaper", material: "Newspaper", benchmark: "12 to 16", refs: ["R13", "R14"], buy: "13 to 15", cat: "PAPER", defaultRate: 14 },
  { key: "office_paper", material: "White office paper", benchmark: "10 to 18", refs: ["R13", "R15"], buy: "14 to 16", cat: "PAPER", defaultRate: 15 },
  { key: "cardboard", material: "Cardboard", benchmark: "8 to 15", refs: ["R13", "R14"], buy: "9 to 11", cat: "PAPER", defaultRate: 10 },
  { key: "pet", material: "PET bottles (clean, capless)", benchmark: "7 to 16", refs: ["R14", "R16"], buy: "14 to 17", cat: "PET", defaultRate: 15 },
  { key: "hdpe", material: "HDPE/PP hard plastic (colour-sorted)", benchmark: "5 to 30", refs: ["R13", "R16", "R17"], buy: "16 to 22", cat: "HDPE", defaultRate: 19 },
  { key: "ldpe", material: "LDPE film / soft plastic", benchmark: "10 to 15", refs: ["R13"], buy: "10 to 12", cat: "MLP", defaultRate: 11 },
  { key: "cans", material: "Beverage cans", benchmark: "25 to 90", refs: ["R13"], buy: "30 to 60", cat: "METAL", defaultRate: 45 },
  { key: "glass", material: "Glass bottles (bar grade)", benchmark: "Needs verification", refs: [], buy: "Per-bottle rate, set by Admin", cat: "GLASS", defaultRate: 4, adminSet: true },
  { key: "textile", material: "Textile offcuts", benchmark: "Needs verification", refs: [], buy: "Set by Admin", cat: "TEXTILES", defaultRate: 6, adminSet: true },
  { key: "ewaste", material: "E-waste", benchmark: "Not bought from collectors", refs: [], buy: "Redirect to registered recycler", cat: "EWASTE", defaultRate: 0, notBought: true },
];

/** Local kabadi midpoint (₹/kg) used for the "earned with Wastree vs local kabadi rate" card (Estimate). */
export const LOCAL_RATE: Partial<Record<WasteCatKey, number>> = { PAPER: 11, PET: 11, HDPE: 15, MLP: 12, METAL: 50, GLASS: 2, TEXTILES: 4, TYRES: 3, WOOD: 2 };

export const RATE_NOTE = "Rates vary two to three times within Mumbai, even across pages of the same aggregator.";

export function defaultRateCard(): Record<string, number> {
  return Object.fromEntries(RATE_ROWS.map((r) => [r.key, r.defaultRate]));
}

/** Effective ₹/kg for a waste category from the editable rate card (average of its rows). */
export function catRate(rateCard: Record<string, number>, cat: WasteCatKey): number {
  const rows = RATE_ROWS.filter((r) => r.cat === cat);
  if (!rows.length) return cat === "TYRES" ? 4 : cat === "WOOD" ? 3 : 0;
  return Math.round(rows.reduce((n, r) => n + (rateCard[r.key] ?? r.defaultRate), 0) / rows.length);
}

export const GRADE_SPEC = [
  { grade: "Accepted", rule: "Clean, dry, colour-sorted, contamination under 5%", effect: "Full posted rate + quality bonus", img: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?q=60&w=600&auto=format&fit=crop" },
  { grade: "Discounted", rule: "Contamination 5% to 20%, or mixed colours", effect: "Rate reduced by the contamination %", img: "https://images.unsplash.com/photo-1604187351574-c75ca79f5807?q=60&w=600&auto=format&fit=crop" },
  { grade: "Rejected", rule: "Contamination above 20%, wet, food-soiled or hazardous", effect: "Not bought; returned to partner", img: "https://images.unsplash.com/photo-1530587191325-3db32d826c18?q=60&w=600&auto=format&fit=crop" },
] as const;

export function gradeFor(contamination: number): "Accepted" | "Discounted" | "Rejected" {
  return contamination < 5 ? "Accepted" : contamination <= 20 ? "Discounted" : "Rejected";
}
