import type { Role, WasteCatKey } from "./types";

export const PASSWORD = "demo123";

export interface DemoUser {
  role: Role; name: string; email: string; city: string; blurb: string;
}

export const DEMO_USERS: DemoUser[] = [
  { role: "customer", name: "Priya Sharma", email: "customer@wastree.com", city: "Mumbai", blurb: "Shops upcycled décor, tracks her forest" },
  { role: "dealer", name: "GreenNest Décor Pvt Ltd", email: "dealer@wastree.com", city: "Pune", blurb: "B2B buyer — RFQs, POs, CSR forest" },
  { role: "pickup", name: "Ramesh Yadav", email: "pickup@wastree.com", city: "Andheri, Mumbai", blurb: "Field app — collect, weigh, drop at hub" },
  { role: "warehouse", name: "Wastree Bhiwandi Hub", email: "warehouse@wastree.com", city: "Bhiwandi, Thane", blurb: "Intake, sorting, production, dispatch" },
  { role: "treepartner", name: "GreenRoots Foundation", email: "treepartner@wastree.com", city: "Maharashtra", blurb: "Plants and monitors every funded tree" },
  { role: "admin", name: "Wastree Operations", email: "admin@wastree.com", city: "HQ", blurb: "Control tower — sees everything" },
];

export const ROLE_HOME: Record<Role, string> = {
  customer: "/customer",
  dealer: "/dealer",
  pickup: "/pickup",
  warehouse: "/warehouse",
  treepartner: "/treepartner",
  admin: "/admin",
};

export const ROLE_LABEL: Record<Role, string> = {
  customer: "B2C Customer",
  dealer: "B2B Dealer",
  pickup: "Pickup Partner",
  warehouse: "Warehouse",
  treepartner: "Tree Partner",
  admin: "Wastree Admin",
};

export interface WasteCat { key: WasteCatKey; label: string; short: string; rate: number; color: string; }

export const WASTE_CATS: WasteCat[] = [
  { key: "PET", label: "Plastic – PET bottles", short: "PET", rate: 18, color: "#4CAF50" },
  { key: "HDPE", label: "Plastic – HDPE containers", short: "HDPE", rate: 22, color: "#2E7D32" },
  { key: "MLP", label: "Multi-layer plastic", short: "MLP", rate: 8, color: "#8F8064" },
  { key: "EWASTE", label: "E-waste (IT assets)", short: "E-waste", rate: 45, color: "#C8643B" },
  { key: "GLASS", label: "Glass bottles & jars", short: "Glass", rate: 5, color: "#7A8B99" },
  { key: "PAPER", label: "Paper & cardboard", short: "Paper", rate: 10, color: "#B5893C" },
  { key: "METAL", label: "Metal scrap", short: "Metal", rate: 28, color: "#6B7280" },
  { key: "TYRES", label: "Tyres", short: "Tyres", rate: 14, color: "#374151" },
  { key: "TEXTILES", label: "Textiles", short: "Textiles", rate: 12, color: "#A8577E" },
];

export const WASTE_CAT_MAP: Record<WasteCatKey, WasteCat> = Object.fromEntries(
  WASTE_CATS.map((c) => [c.key, c]),
) as Record<WasteCatKey, WasteCat>;

export const PRODUCT_CATEGORIES = ["Home décor", "Accessories", "Tech", "Stationery", "Construction"] as const;

export const SPECIES = ["Neem", "Peepal", "Banyan", "Mango", "Gulmohar", "Jamun", "Amla", "Arjuna", "Jackfruit", "Bamboo"];

export const CITIES = [
  { city: "Mumbai", state: "Maharashtra", lat: 19.076, lng: 72.8777 },
  { city: "Thane", state: "Maharashtra", lat: 19.2183, lng: 72.9781 },
  { city: "Pune", state: "Maharashtra", lat: 18.5204, lng: 73.8567 },
  { city: "Bengaluru", state: "Karnataka", lat: 12.9716, lng: 77.5946 },
  { city: "Delhi NCR", state: "Delhi", lat: 28.6139, lng: 77.209 },
];

export const HUB = { name: "Wastree Bhiwandi Hub", lat: 19.2916, lng: 73.0644 };

export const VERIFICATION_INFO: Record<string, { desc: string; level: number }> = {
  "Allocated": { desc: "Funded by a sale — species and plantation site reserved, waiting for planting", level: 1 },
  "Partner reported": { desc: "Plantation partner uploaded a geo-tagged, time-stamped planting photo", level: 2 },
  "Wastree verified": { desc: "Wastree reviewed the photo, GPS and date and approved the planting record", level: 3 },
  "Independently audited": { desc: "A third-party auditor's field visit sampled this tree and confirmed it", level: 4 },
  "Rejected": { desc: "Upload rejected (e.g. GPS outside approved site or duplicate photo) — sent back to the replacement queue", level: 0 },
};

export const B2C_STATUSES = ["Placed", "Packed", "Shipped", "Delivered"];
export const B2B_STATUSES = ["PO Placed", "In production", "Dispatched", "Delivered"];
export const PICKUP_FLOW = ["Assigned", "Accepted", "En route", "Arrived", "Weighed", "Completed", "Dropped at hub"];

export interface GuidedStep { n: number; role: Role; title: string; route: string; summary: string; }

export const GUIDED_STEPS: GuidedStep[] = [
  { n: 1, role: "customer", title: "Customer buys — tree allocated", route: "/shop/p3", summary: "As Priya (customer), add the Recycled HDPE Planter or Tyre Ottoman to cart and check out. The confirmation shows the tree ID allocated to this sale." },
  { n: 2, role: "treepartner", title: "Tree partner records planting", route: "/treepartner/assignments", summary: "As GreenRoots Foundation, open Planting Assignments and record the planting of the tree allocated in step 1 — GPS + photo captured." },
  { n: 3, role: "admin", title: "Admin verifies the upload", route: "/admin/trees", summary: "As Wastree Operations, open the Verification Queue and approve the planting from step 2. Note the rejected example with its reason." },
  { n: 4, role: "customer", title: "Customer sees verified tree", route: "/customer/forest", summary: "Back as Priya, My Forest now shows the tree as 'Wastree verified' with photo and map pin. Open its certificate." },
  { n: 5, role: "pickup", title: "Pickup partner collects waste", route: "/pickup", summary: "As Ramesh, run today's first pickup end to end: Accept → Navigate → Arrived → Weigh → Photo → OTP (any 4 digits), then drop it at the hub." },
  { n: 6, role: "warehouse", title: "Waste becomes products", route: "/warehouse/production", summary: "As the Bhiwandi hub, verify the inbound handover, create a production batch and generate serialised product units with QR codes." },
  { n: 7, role: "dealer", title: "Dealer RFQ → quote → PO", route: "/dealer/rfq", summary: "As GreenNest Décor, raise an RFQ for 500 paver tiles. Then switch to Admin to quote it, and back to Dealer to accept — it converts to a PO." },
  { n: 8, role: "admin", title: "Full traceability chain", route: "/admin/trace", summary: "As Admin, paste any ID — pickup, batch, product unit, order or tree — and see the unbroken chain from waste to verified impact." },
];
