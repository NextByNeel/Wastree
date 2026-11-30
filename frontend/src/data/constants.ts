import type { Role, WasteCatKey } from "./types";

export const PASSWORD = "demo123";

export interface DemoUser {
  role: Role; name: string; email: string; city: string; blurb: string;
}

export const DEMO_USERS: DemoUser[] = [
  { role: "customer", name: "Priya Sharma", email: "customer@wastree.com", city: "Mumbai", blurb: "Shops upcycled décor, tracks her forest" },
  { role: "dealer", name: "GreenNest Décor Pvt Ltd", email: "dealer@wastree.com", city: "Pune", blurb: "B2B buyer: gift kits, infra, collection services" },
  { role: "pickup", name: "Ramesh Yadav (Wastree Kabadi Point, Andheri)", email: "pickup@wastree.com", city: "Andheri, Mumbai", blurb: "Collection Partner app: weigh, grade, QR lot tag, UPI payout" },
  { role: "warehouse", name: "Wastree Bhiwandi Hub", email: "warehouse@wastree.com", city: "Bhiwandi, Thane", blurb: "Intake, sorting, job-work, production, dispatch" },
  { role: "treepartner", name: "Partner A (geo-tagged, per-tree)", email: "treepartner@wastree.com", city: "Maharashtra", blurb: "Plants and monitors each tree for three years" },
  { role: "admin", name: "Wastree Operations", email: "admin@wastree.com", city: "HQ", blurb: "Control tower: schemes, partners, research, KPIs" },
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
  pickup: "Collection Partner",
  warehouse: "Warehouse",
  treepartner: "Tree Partner",
  admin: "Wastree Admin",
};

export interface WasteCat { key: WasteCatKey; label: string; short: string; rate: number; color: string; }

export const WASTE_CATS: WasteCat[] = [
  { key: "PET", label: "Plastic: PET bottles", short: "PET", rate: 15, color: "#4CAF50" },
  { key: "HDPE", label: "Plastic: HDPE/PP hard", short: "HDPE", rate: 19, color: "#2E7D32" },
  { key: "MLP", label: "LDPE film, MLP, mixed plastic", short: "MLP/LDPE", rate: 11, color: "#8F8064" },
  { key: "EWASTE", label: "E-waste parts (registered recycler only)", short: "E-waste parts", rate: 0, color: "#C8643B" },
  { key: "GLASS", label: "Glass bottles (bar grade)", short: "Glass", rate: 4, color: "#7A8B99" },
  { key: "PAPER", label: "Paper and cardboard", short: "Paper", rate: 13, color: "#B5893C" },
  { key: "METAL", label: "Beverage cans", short: "Cans", rate: 45, color: "#6B7280" },
  { key: "TYRES", label: "Tyres", short: "Tyres", rate: 4, color: "#374151" },
  { key: "TEXTILES", label: "Textile offcuts", short: "Textiles", rate: 6, color: "#A8577E" },
  { key: "WOOD", label: "Wood pallets", short: "Pallets", rate: 3, color: "#8B5A2B" },
  { key: "FLOWERS", label: "Temple flowers", short: "Flowers", rate: 0, color: "#E39B2E" },
];

export const WASTE_CAT_MAP: Record<WasteCatKey, WasteCat> = Object.fromEntries(
  WASTE_CATS.map((c) => [c.key, c]),
) as Record<WasteCatKey, WasteCat>;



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
  "Allocated": { desc: "Funded by an order: species and plantation site reserved, waiting for planting", level: 1 },
  "Partner reported": { desc: "Plantation partner uploaded a geo-tagged, time-stamped planting photo", level: 2 },
  "Wastree verified": { desc: "Wastree reviewed the photo, GPS and date and approved the planting record", level: 3 },
  "Independently audited": { desc: "A third-party auditor's field visit sampled this tree and confirmed it", level: 4 },
  "Rejected": { desc: "Upload rejected (e.g. GPS outside approved site or duplicate photo), sent back to the replacement queue", level: 0 },
};

export const B2C_STATUSES = ["Placed", "Packed", "Shipped", "Delivered"];
export const B2B_STATUSES = ["PO Placed", "In production", "Dispatched", "Delivered"];
export const PICKUP_FLOW = ["Assigned", "Accepted", "En route", "Arrived", "Weighed", "Completed", "Dropped at hub"];

export interface GuidedStep { n: number; role: Role; title: string; route: string; summary: string; }

export const GUIDED_STEPS: GuidedStep[] = [
  { n: 1, role: "customer", title: "Customer buys, tree allocated", route: "/product/recycled-planter-pots", summary: "As Priya (customer), add the Recycled Planter Pots or Tyre Ottoman to cart and check out. The confirmation shows the one tree allocated to this order (planted and monitored for three years)." },
  { n: 2, role: "treepartner", title: "Tree partner records planting", route: "/treepartner/assignments", summary: "As Partner A, open Planting Assignments and record the planting of the tree allocated in step 1 with GPS and a photo." },
  { n: 3, role: "admin", title: "Admin verifies the upload", route: "/admin/trees", summary: "As Wastree Operations, open the Verification Queue and approve the planting from step 2. Note the rejected example with its reason." },
  { n: 4, role: "customer", title: "Customer sees verified tree", route: "/customer/forest", summary: "Back as Priya, My Forest now shows the tree as Wastree verified with photo and map pin. Open its certificate." },
  { n: 5, role: "pickup", title: "Collection partner collects waste", route: "/pickup", summary: "As Ramesh (Kabadi Point), run today's first pickup: Accept, Navigate, Arrived, Weigh with contamination %, Photo, OTP (any 4 digits), then drop it at the hub." },
  { n: 6, role: "warehouse", title: "Waste becomes products", route: "/warehouse/production", summary: "As the Bhiwandi hub, verify the inbound handover, create a production batch and generate serialised product units with QR codes." },
  { n: 7, role: "dealer", title: "Dealer RFQ, quote, PO", route: "/dealer/rfq", summary: "As GreenNest Décor, raise an RFQ for 3-seater benches. Then switch to Admin to quote it, and back to Dealer to accept: it converts to a PO with one tree." },
  { n: 8, role: "admin", title: "Full traceability chain", route: "/admin/trace", summary: "As Admin, paste any ID (pickup, batch, product unit, order or tree) and see the chain from waste to verified tree." },
  { n: 9, role: "pickup", title: "Kabadi Point uploads a clean HDPE lot", route: "/pickup/lot", summary: "As Ramesh, open New Lot, enter a clean HDPE lot with low contamination. The app grades it Accepted, prints a QR lot tag and pays same-day UPI (mock)." },
  { n: 10, role: "dealer", title: "Housing society subscribes to Collection Services", route: "/dealer/services", summary: "As GreenNest (managing a housing society), subscribe a society to Collection Services. A monthly invoice, waste report and handover record appear." },
  { n: 11, role: "admin", title: "Seed Fund moves to Sanctioned", route: "/admin/schemes", summary: "As Admin, open the Scheme Tracker and move Startup India Seed Fund to Sanctioned. The Funding dashboard updates." },
  { n: 12, role: "customer", title: "Panel checks the research", route: "/", summary: "On the Home page, click any small citation number in the Why this matters strip. It opens /research at that reference's row." },
];
