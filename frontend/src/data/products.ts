import type { Product, WasteCatKey } from "./types";
import RAW from "./products.json";

type Raw = (typeof RAW)[number];
const num = (s: string) => { const m = s.match(/[\d,]+/); return m ? parseInt(m[0].replace(/,/g, ""), 10) : 0; };

function toProduct(r: Raw): Product {
  const b2b = num(r.b2bPrice);
  const t = r.transformationSteps;
  return {
    ...r,
    wasteStream: r.wasteStream as WasteCatKey,
    marketBenchmark: { text: r.marketBenchmark.text, ref: Array.isArray(r.marketBenchmark.ref) ? r.marketBenchmark.ref : "Estimate" },
    b2cPriceLabel: r.b2cPrice, b2bPriceLabel: r.b2bPrice,
    b2cPrice: r.b2cPrice === "-" ? b2b : num(r.b2cPrice), b2bPrice: b2b,
    wasteSource: r.wasteInput, wasteCats: [r.wasteStream as WasteCatKey],
    kgDiverted: r.wasteKgEst,
    leadDays: r.category === "Infrastructure" || r.category === "Furniture" ? 21 : r.category === "Corporate Gifting" ? 14 : 5,
    story: `${r.differentiation}. Made from ${r.wasteInput.toLowerCase()} through: ${r.process.toLowerCase()}.`,
    image: r.images[0],
    transformation: { waste: t[0], sorting: t[1], processing: t[2], product: t[3] },
    slabs: [{ minQty: r.moq, discount: 0 }, { minQty: r.moq * 4, discount: 8 }, { minQty: r.moq * 10, discount: 12 }],
    customisation: r.category === "Infrastructure" ? ["Logo plaque", "Colour choice", "Installation on site"] : ["Logo engraving or inlay", "Branded recycled-board box", "Custom impact card"],
  };
}

export const PRODUCTS: Product[] = RAW.map(toProduct);

export const PRODUCT_MAP: Record<string, Product> = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
export const PRODUCT_BY_SLUG: Record<string, Product> = Object.fromEntries(PRODUCTS.map((p) => [p.slug, p]));

/** Products whose tree is per kit for B2B orders. */
export const KIT_PRODUCT = "W14";
/** B2B lines the seed and B2B portal weight towards. */
export const B2B_HEROES = ["W14", "W07", "W08", "W09"];

export const IDEA_BANK = [
  "HDPE lampshades", "Terrazzo trivets", "Phone stands", "Laptop risers", "Bookends", "Magazine racks", "Tyre swings",
  "Denim aprons", "Event-flex bags", "Bicycle-tube belts and wallets", "MLP-woven yoga mats", "Chip-packet baskets",
  "HDPE building blocks for kids", "Recycled rulers and geometry sets", "Waste-sorting game kits for schools", "Rope dog toys",
  "Bird feeders", "Society compost bins", "Tree-name plaques", "Event décor rentals", "Upcycling workshop kits",
];

const PRODUCT_BASELINE: Product[] = JSON.parse(JSON.stringify(PRODUCTS)) as Product[];

/** Restore catalogue rows edited by the admin pricing editor, used by Reset demo data. */
export function restoreProductBaseline() {
  for (let i = 0; i < PRODUCTS.length; i++) Object.assign(PRODUCTS[i], PRODUCT_BASELINE[i]);
}
