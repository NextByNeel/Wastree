import { CITIES, HUB, SPECIES, WASTE_CATS } from "./constants";
import { PRODUCT_MAP, PRODUCTS } from "./products";
import type {
  AppState, CheckStage, Customer, Dealer, GrowthCheck, Notif, Order,
  PickupPartner, PickupRequest, Payout, ProductUnit, ProductionBatch, RFQ,
  Site, Tree, TreeHealth, TreePartner, Verification, WasteBatch, WasteCatKey,
} from "./types";

export const STATE_CODE: Record<string, string> = {
  Maharashtra: "MH", Karnataka: "KA", Uttarakhand: "UK",
};

const U = (id: string) => `https://images.unsplash.com/photo-${id}?q=80&w=1200&auto=format&fit=crop`;
export const TREE_PHOTOS = [
  U("1598335624134-5bceb5de202d"),
  U("1661100545029-cc3fd140dbfa"),
  U("1584970184010-5d2fd31691ce"),
  U("1625758476104-f2ed6c81248f"),
];
export const ARTISAN_PHOTOS = [
  U("1640292343595-889db1c8262e"),
  U("1773847099204-238d283b2845"),
  U("1763475945531-7241e0015363"),
];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n: number, w: number) => String(n).padStart(w, "0");

/** Next numeric suffix across ids matching a predicate (uses the segment after the last dash). */
function nextNum(ids: string[], match: (id: string) => boolean): number {
  let max = 0;
  for (const id of ids) {
    if (!match(id)) continue;
    const n = parseInt(id.split("-").pop() ?? "0", 10);
    if (!isNaN(n) && n > max) max = n;
  }
  return max + 1;
}

const FIRST = ["Aarav", "Priya", "Vikram", "Ananya", "Rohit", "Sneha", "Karan", "Meera", "Arjun", "Divya", "Rahul", "Pooja", "Siddharth", "Kavya", "Aditya", "Neha", "Varun", "Ishita", "Nikhil", "Shreya", "Amit", "Lakshmi", "Suresh", "Deepa", "Manoj", "Ritu", "Sanjay", "Anjali", "Ravi", "Swati", "Harsh", "Nandini", "Aakash", "Preeti", "Yash", "Sanya", "Kunal", "Trupti", "Aseem", "Mohan"];
const LAST = ["Sharma", "Patel", "Iyer", "Reddy", "Gupta", "Nair", "Desai", "Kulkarni", "Mehta", "Bose", "Chauhan", "Rao", "Joshi", "Kapoor", "Menon", "Bhat", "Agarwal", "Pillai", "Verma", "Sinha"];
const SOC = ["Shanti Niketan", "Green View", "Sai Krupa", "Silver Oak", "Ramdham", "Sunrise Apartments", "Palm Grove", "Lake View"];
const OFFICERS = ["Kisan Mane", "Sunita Pawar", "Deepak Raut", "Bhavana Joshi", "Anil Kumawat", "Ganesh Latthe"];
const NOTES = ["Growing well, mulch refreshed", "Slight leaf yellowing — added neem cake", "Watered, stake adjusted", "Healthy new flush of leaves", "Protective fence repaired"];
const COURIERS = ["Delhivery", "BlueDart", "Ekart", "India Post"];
const VEHICLES = ["Scooter", "Bike", "Auto-rickshaw", "EV three-wheeler", "Mini truck (Tata Ace)"];
const SLOTS = ["8 – 10 AM", "10 AM – 12 PM", "12 – 2 PM", "2 – 4 PM", "4 – 6 PM"];

export function buildSeed(): AppState {
  const rng = mulberry32(20260214);
  const r = rng;
  const rint = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const pick = <T,>(arr: T[]): T => arr[Math.floor(r() * arr.length)];
  const NOW = new Date();
  const yy = NOW.getFullYear();
  const iso = (d: Date) => d.toISOString();
  const ago = (days: number, hour = 10, min = 15) => {
    const d = new Date(NOW); d.setDate(d.getDate() - days); d.setHours(hour, min, 0, 0); return iso(d);
  };
  const todayAt = (hour: number, min: number) => {
    const d = new Date(NOW); d.setHours(hour, min, 0, 0); return iso(d);
  };
  const addD = (d0: string, days: number) => { const d = new Date(d0); d.setDate(d.getDate() + days); return iso(d); };
  const jit = (v: number, amt = 0.03) => v + (r() * 2 - 1) * amt;
  const phone = () => `9${rint(70, 99)}${rint(1000000, 9999999)}`.slice(0, 10);
  const daysSince = (d: string) => Math.floor((NOW.getTime() - new Date(d).getTime()) / 86400000);

  // ── Customers (40) ──────────────────────────────────────────────────────────
  const customers: Customer[] = [{
    id: "CUS-001", name: "Priya Sharma", phone: phone(), email: "customer@wastree.com",
    city: "Mumbai", state: "Maharashtra",
    address: "604, Sea Breeze CHS, Lokhandwala, Andheri West, Mumbai 400053",
    since: ago(410), points: 0,
  }];
  for (let i = 2; i <= 40; i++) {
    const c = pick(CITIES);
    const name = `${pick(FIRST)} ${pick(LAST)}`;
    customers.push({
      id: `CUS-${pad(i, 3)}`, name, phone: phone(), email: `${name.toLowerCase().replace(/ /g, ".")}${i}@example.in`,
      city: c.city, state: c.state,
      address: `Flat ${rint(1, 40)}, ${pick(SOC)} CHS, ${pick(["Lokhandwala", "MG Road", "Baner Road", "Koramangala 5th Block", "Saket", "Ghodbunder Road"])}, ${c.city} ${rint(400001, 600100)}`,
      since: ago(rint(30, 700)), points: 0,
    });
  }

  // ── Dealers (8) ─────────────────────────────────────────────────────────────
  const DEALER_SEEDS = [
    { company: "GreenNest Décor Pvt Ltd", contact: "Rajiv Desai", city: "Pune", state: "Maharashtra", type: "Décor retailer", credit: 500000 },
    { company: "Giftacular Creations LLP", contact: "Ankita Bhatt", city: "Bengaluru", state: "Karnataka", type: "Corporate gifting", credit: 300000 },
    { company: "Skyline Realty Ltd", contact: "Prakash Shenoy", city: "Mumbai", state: "Maharashtra", type: "Real estate developer", credit: 800000 },
    { company: "NimbusTech Solutions Pvt Ltd", contact: "Varsha Iyengar", city: "Bengaluru", state: "Karnataka", type: "IT services (supplies e-waste)", credit: 200000 },
    { company: "UrbanBloom Living", contact: "Simran Kaur", city: "Delhi NCR", state: "Delhi", type: "Décor retailer", credit: 350000 },
    { company: "Aureva Hotels & Resorts", contact: "Nikhil Menon", city: "Mumbai", state: "Maharashtra", type: "Hospitality", credit: 400000 },
    { company: "TerraThread Apparel", contact: "Lakshmi Narayan", city: "Bengaluru", state: "Karnataka", type: "Sustainable fashion", credit: 150000 },
    { company: "Utsav Events Co.", contact: "Devang Trivedi", city: "Pune", state: "Maharashtra", type: "Events & experiences", credit: 180000 },
  ];
  const dealers: Dealer[] = DEALER_SEEDS.map((d, i) => ({
    id: `DLR-${pad(i + 1, 3)}`, company: d.company, contactPerson: d.contact, phone: phone(),
    email: i === 0 ? "dealer@wastree.com" : `info@${d.company.toLowerCase().replace(/[^a-z]/g, "")}.in`,
    gstin: `${d.state === "Maharashtra" ? "27" : d.state === "Karnataka" ? "29" : "07"}AA${String.fromCharCode(65 + i)}CS${rint(1000, 9999)}L1Z${rint(1, 9)}`,
    city: d.city, state: d.state, type: d.type, creditLimit: d.credit, creditUsed: 0,
    paymentTerms: i % 3 === 0 ? "50% advance + balance" : "Net 30 credit", since: ago(rint(120, 620)),
  }));

  // ── Pickup partners (15) ────────────────────────────────────────────────────
  const pickupPartners: PickupPartner[] = [{
    id: "PKP-001", name: "Ramesh Yadav", phone: phone(), city: "Mumbai", area: "Andheri West",
    vehicle: "EV three-wheeler", kyc: "Verified", rating: 4.8, joinedAt: ago(520), wallet: 1240,
  }];
  for (let i = 2; i <= 15; i++) {
    const c = pick(CITIES);
    pickupPartners.push({
      id: `PKP-${pad(i, 3)}`, name: `${pick(FIRST)} ${pick(LAST)}`, phone: phone(), city: c.city,
      area: pick(["East", "West", "North", "Central"]) + " zone", vehicle: pick(VEHICLES),
      kyc: r() < 0.85 ? "Verified" : "Pending", rating: 4.2 + r() * 0.8,
      joinedAt: ago(rint(90, 500)), wallet: rint(0, 3000),
    });
  }

  // ── Tree partners + sites ───────────────────────────────────────────────────
  const treePartners: TreePartner[] = [
    { id: "TP-001", org: "GreenRoots Foundation", contactPerson: "Sunanda Kulkarni", phone: phone(), email: "treepartner@wastree.com", feePlanting: 120, feeCheck: 30 },
    { id: "TP-002", org: "VanRaksha Trust", contactPerson: "Manjunath Rao", phone: phone(), email: "plantations@vanraksha.org.in", feePlanting: 130, feeCheck: 35 },
    { id: "TP-003", org: "Himalaya Green Mission", contactPerson: "Deep Singh Bisht", phone: phone(), email: "field@himalayagreen.org", feePlanting: 140, feeCheck: 30 },
  ];
  const SITE_SEEDS = [
    { id: "SITE-MH-01", name: "Yeoor Hills Restoration", partnerId: "TP-001", state: "Maharashtra", district: "Thane", lat: 19.22, lng: 72.97, species: ["Neem", "Jamun", "Amla", "Karanj"] },
    { id: "SITE-MH-02", name: "Mutha Riverbank Belt", partnerId: "TP-001", state: "Maharashtra", district: "Pune", lat: 18.52, lng: 73.85, species: ["Peepal", "Mango", "Banyan"] },
    { id: "SITE-MH-03", name: "Sanjay Gandhi Buffer", partnerId: "TP-001", state: "Maharashtra", district: "Mumbai Suburban", lat: 19.21, lng: 72.90, species: ["Karanj", "Neem", "Jackfruit"] },
    { id: "SITE-KA-01", name: "Nandi Foot Hills", partnerId: "TP-002", state: "Karnataka", district: "Chikkaballapur", lat: 13.33, lng: 77.68, species: ["Mango", "Amla", "Arjuna"] },
    { id: "SITE-KA-02", name: "Cauvery Basin Corridor", partnerId: "TP-002", state: "Karnataka", district: "Mandya", lat: 12.52, lng: 76.89, species: ["Banyan", "Peepal", "Neem"] },
    { id: "SITE-UK-01", name: "Kosi Valley Watershed", partnerId: "TP-003", state: "Uttarakhand", district: "Nainital", lat: 29.38, lng: 79.45, species: ["Bamboo", "Arjuna", "Oak", "Neem"] },
  ];
  const sites: Site[] = SITE_SEEDS.map((s, i) => ({
    ...s, capacity: [9000, 6000, 4000, 12000, 7000, 5000][i], photo: TREE_PHOTOS[i % TREE_PHOTOS.length],
  }));

  // ── Pickups (120 over ~6 months) ────────────────────────────────────────────
  const CATS = WASTE_CATS.map((c) => c.key);
  const pickups: PickupRequest[] = [];
  const mkWeights = (cats: WasteCatKey[]) => {
    const w: Partial<Record<WasteCatKey, number>> = {};
    for (const k of cats) w[k] = k === "TYRES" ? rint(8, 30) : k === "EWASTE" ? rint(3, 15) : rint(2, 20);
    return w;
  };
  const earningsFor = (w: Partial<Record<WasteCatKey, number>>) =>
    Math.round(Object.entries(w).reduce((s, [k, kg]) => s + (kg ?? 0) * (WASTE_CATS.find((c) => c.key === k)?.rate ?? 0), 0) + rint(10, 40));
  const addrFor = (c: typeof CITIES[number]) => `${pick(SOC)} CHS, ${pick(["Lane 3", "Road 12", "Sector 21", "Cross Road 7"])}, ${c.city}`;

  const pushPickup = (p: Partial<PickupRequest> & { id: string; name: string; city: string }) => {
    const c = CITIES.find((x) => x.city === p.city) ?? CITIES[0];
    pickups.push({
      source: "Household", phone: phone(), address: addrFor(c), lat: jit(c.lat), lng: jit(c.lng),
      categories: [pick(CATS)], slot: pick(SLOTS), createdAt: ago(rint(3, 186)), partnerId: `PKP-${pad(rint(1, 15), 3)}`,
      status: "Dropped at hub", scheduledFor: ago(rint(3, 178), rint(9, 17)),
      ...p,
    } as PickupRequest);
  };

  // Today's board for Ramesh (PKP-001) — the guided-demo pickup first.
  pushPickup({ id: `PK-${yy}-${pad(101, 4)}`, name: "Priya Sharma", customerId: "CUS-001", city: "Mumbai", status: "Assigned", slot: "10 AM – 12 PM", categories: ["PET", "PAPER"], scheduledFor: todayAt(10, 30), createdAt: ago(2), partnerId: "PKP-001", address: "604, Sea Breeze CHS, Lokhandwala, Andheri West, Mumbai 400053" });
  pushPickup({ id: `PK-${yy}-${pad(102, 4)}`, name: "NimbusTech Solutions — Powai office", dealerId: "DLR-004", source: "Office", city: "Mumbai", status: "Assigned", slot: "12 – 2 PM", categories: ["EWASTE", "PAPER"], scheduledFor: todayAt(12, 30), createdAt: ago(2), partnerId: "PKP-001", address: "Census Landmark, Powai, Mumbai 400076" });
  pushPickup({ id: `PK-${yy}-${pad(103, 4)}`, name: `${pick(FIRST)} ${pick(LAST)}`, city: "Thane", status: "Accepted", slot: "2 – 4 PM", categories: ["GLASS", "MLP"], scheduledFor: todayAt(14, 30), createdAt: ago(1), partnerId: "PKP-001" });
  pushPickup({ id: `PK-${yy}-${pad(104, 4)}`, name: `${pick(FIRST)} ${pick(LAST)}`, city: "Mumbai", status: "En route", slot: "4 – 6 PM", categories: ["TEXTILES"], scheduledFor: todayAt(16, 30), createdAt: ago(1), partnerId: "PKP-001" });
  pushPickup({ id: `PK-${yy}-${pad(105, 4)}`, name: `${pick(FIRST)} ${pick(LAST)}`, city: "Mumbai", status: "Completed", slot: "10 AM – 12 PM", categories: ["HDPE", "PET"], weights: mkWeights(["HDPE", "PET"]), scheduledFor: ago(1, 11), createdAt: ago(4), partnerId: "PKP-001" });
  pushPickup({ id: `PK-${yy}-${pad(106, 4)}`, name: `${pick(FIRST)} ${pick(LAST)}`, city: "Mumbai", status: "Requested", slot: "10 AM – 12 PM", categories: ["PAPER"], scheduledFor: ago(-1, 11), createdAt: ago(1) });
  pushPickup({ id: `PK-${yy}-${pad(107, 4)}`, name: `${pick(FIRST)} ${pick(LAST)}`, city: "Pune", status: "Requested", slot: "2 – 4 PM", categories: ["EWASTE"], scheduledFor: ago(-2, 14), createdAt: ago(2) });
  pushPickup({ id: `PK-${yy}-${pad(108, 4)}`, name: `${pick(FIRST)} ${pick(LAST)}`, city: "Mumbai", status: "Assigned", slot: "4 – 6 PM", categories: ["METAL"], scheduledFor: ago(3, 16), createdAt: ago(6), partnerId: "PKP-001" });
  // Priya's history + corporate e-waste
  pushPickup({ id: `PK-${yy}-${pad(109, 4)}`, name: "Priya Sharma", customerId: "CUS-001", city: "Mumbai", categories: ["PET", "HDPE"], weights: mkWeights(["PET", "HDPE"]), scheduledFor: ago(45, 11), createdAt: ago(49), partnerId: "PKP-001", pointsAwarded: 18, address: "604, Sea Breeze CHS, Lokhandwala, Andheri West, Mumbai 400053" });
  pushPickup({ id: `PK-${yy}-${pad(110, 4)}`, name: "Priya Sharma", customerId: "CUS-001", city: "Mumbai", categories: ["PAPER", "GLASS"], weights: mkWeights(["PAPER", "GLASS"]), scheduledFor: ago(95, 15), createdAt: ago(99), partnerId: "PKP-001", pointsAwarded: 12, address: "604, Sea Breeze CHS, Lokhandwala, Andheri West, Mumbai 400053" });
  pushPickup({ id: `PK-${yy}-${pad(111, 4)}`, name: "NimbusTech Solutions — IT refresh", dealerId: "DLR-004", source: "Corporate", city: "Bengaluru", categories: ["EWASTE"], weights: { EWASTE: 62 }, scheduledFor: ago(60, 10), createdAt: ago(66) });
  pushPickup({ id: `PK-${yy}-${pad(112, 4)}`, name: "NimbusTech Solutions — IT refresh", dealerId: "DLR-004", source: "Corporate", city: "Bengaluru", categories: ["EWASTE"], weights: { EWASTE: 38 }, scheduledFor: ago(120, 10), createdAt: ago(126) });
  let pkSeq = 113;
  for (let i = 113; i <= 120; i++) {
    const c = pick(CITIES);
    const cats = [pick(CATS), ...(r() < 0.4 ? [pick(CATS)] : [])];
    pushPickup({
      id: `PK-${yy}-${pad(pkSeq++, 4)}`, name: `${pick(FIRST)} ${pick(LAST)}`, city: c.city,
      source: r() < 0.25 ? "Office" : r() < 0.9 ? "Household" : "Public",
      categories: Array.from(new Set(cats)), weights: mkWeights(Array.from(new Set(cats))),
      scheduledFor: ago(rint(5, 178), rint(9, 17)), createdAt: ago(rint(8, 184)),
    });
  }
  // fill to 120 with older dropped pickups (ids continue sequentially)
  for (let i = pickups.length; i < 120; i++) {
    const c = pick(CITIES);
    const cats = [pick(CATS), pick(CATS)];
    pushPickup({
      id: `PK-${yy}-${pad(pkSeq++, 4)}`, name: `${pick(FIRST)} ${pick(LAST)}`, city: c.city,
      categories: Array.from(new Set(cats)), weights: mkWeights(Array.from(new Set(cats))),
      scheduledFor: ago(rint(20, 178), rint(9, 17)), createdAt: ago(rint(24, 184)),
    });
  }
  for (const p of pickups) {
    if (p.weights && (p.status === "Completed" || p.status === "Dropped at hub")) p.earnings = earningsFor(p.weights);
  }

  // ── Waste batches (30) ──────────────────────────────────────────────────────
  const wasteBatches: WasteBatch[] = [];
  const dropped = pickups.filter((p) => p.status === "Dropped at hub").sort((a, b) => a.scheduledFor.localeCompare(b.scheduledFor));
  let di = 0;
  while (di < dropped.length && wasteBatches.length < 30) {
    const size = Math.min(rint(3, 4), dropped.length - di);
    const src = dropped.slice(di, di + size);
    di += size;
    const mix: Partial<Record<WasteCatKey, number>> = {};
    let partnerKg = 0;
    for (const p of src) {
      for (const [k, v] of Object.entries(p.weights ?? {})) {
        mix[k as WasteCatKey] = (mix[k as WasteCatKey] ?? 0) + (v ?? 0);
        partnerKg += v ?? 0;
      }
    }
    const intake = new Date(src[src.length - 1].scheduledFor);
    intake.setDate(intake.getDate() + 1);
    wasteBatches.push({
      id: `WB-${yy}-${pad(wasteBatches.length + 1, 4)}`,
      intakeDate: intake.toISOString(), sourcePickupIds: src.map((p) => p.id),
      mix, partnerKg: Math.round(partnerKg * 10) / 10, hubKg: Math.round(partnerKg * (0.94 + r() * 0.1) * 10) / 10,
      status: "Ready for production",
    });
  }
  const sortedBatches = [...wasteBatches].sort((a, b) => b.intakeDate.localeCompare(a.intakeDate));
  sortedBatches.forEach((b, i) => {
    b.status = i < 3 ? "Received" : i < 8 ? "Sorted" : i < 14 ? "Cleaned" : "Ready for production";
    for (const pid of b.sourcePickupIds) { const p = pickups.find((x) => x.id === pid); if (p) p.wasteBatchId = b.id; }
  });

  // ── Production batches (15) ─────────────────────────────────────────────────
  const productionBatches: ProductionBatch[] = [];
  const PB_PRODUCTS = ["P1", "P3", "P2", "P4", "P6", "P8", "P9", "P10", "P7", "P5", "P1", "P3", "P8", "P2", "P4"];
  for (let i = 0; i < 15; i++) {
    const prod = PRODUCT_MAP[PB_PRODUCTS[i]];
    const cands = wasteBatches.filter((b) => (b.status === "Ready for production" || b.status === "Cleaned") && !b.productionBatchId);
    const matching = cands.filter((b) => Object.keys(b.mix).some((k) => prod.wasteCats.includes(k as WasteCatKey)));
    const pool = matching.length ? matching : cands;
    const nIn = Math.min(rint(1, 2), pool.length);
    const inputs = pool.slice(0, nIn);
    for (const b of inputs) b.productionBatchId = `PB-${yy}-${pad(i + 16, 4)}`;
    const first = inputs[0];
    const startedAt = addD(first ? first.intakeDate : ago(30), rint(1, 3));
    const isLast = i >= 13;
    const units = prod.id === "P7" ? rint(300, 600) : prod.id === "P5" || prod.id === "P10" ? rint(150, 300) : rint(30, 90);
    productionBatches.push({
      id: `PB-${yy}-${pad(i + 16, 4)}`, productId: prod.id, inputBatchIds: inputs.map((b) => b.id),
      units, startedAt, completedAt: isLast ? undefined : addD(startedAt, rint(6, 12)),
      status: isLast ? "In production" : "Completed", officer: pick(["Sanjay Verma", "Anita Qureshi", "Mohan Pillai"]),
    });
  }

  // Consumed batches are production-ready by definition; keep a few ready/cleaned for the live demo.
  for (const b of wasteBatches) if (b.productionBatchId) b.status = "Ready for production";
  const openB = wasteBatches.filter((b) => !b.productionBatchId).sort((a, b) => a.intakeDate.localeCompare(b.intakeDate));
  openB.forEach((b, i) => { if (i < 2) b.status = "Ready for production"; else if (i < 4) b.status = "Cleaned"; });

  // ── Product units (≈400 serialised; bulk SKUs keep counted stock) ──────────
  const units: ProductUnit[] = [];
  let uid = 101;
  const bulkStock: Record<string, number> = {};
  const mkUnit = (productId: string, pb: ProductionBatch, createdAt: string): ProductUnit => {
    const batchIds = pb.inputBatchIds;
    const pickupIds = wasteBatches.filter((b) => batchIds.includes(b.id)).flatMap((b) => b.sourcePickupIds);
    const u: ProductUnit = {
      id: `WT-PRD-${pad(uid++, 6)}`, productId, productionBatchId: pb.id,
      wasteBatchIds: batchIds, pickupIds: Array.from(new Set(pickupIds)).slice(0, 4),
      status: "In stock", createdAt,
    };
    units.push(u);
    return u;
  };
  const serialPBs = productionBatches.filter((p) => p.status === "Completed" && PRODUCT_MAP[p.productId].serialised);
  const bulkPBs = productionBatches.filter((p) => p.status === "Completed" && !PRODUCT_MAP[p.productId].serialised);
  let budget = 400 - 5 * bulkPBs.length;
  const per = Math.max(1, Math.floor(budget / Math.max(1, serialPBs.length)));
  let rem = budget - per * serialPBs.length;
  for (const pb of serialPBs) {
    const n = per + (rem-- > 0 ? 1 : 0);
    for (let k = 0; k < n; k++) mkUnit(pb.productId, pb, pb.completedAt ?? pb.startedAt);
  }
  for (const pb of bulkPBs) {
    for (let k = 0; k < 5; k++) mkUnit(pb.productId, pb, pb.completedAt ?? pb.startedAt);
    bulkStock[pb.productId] = (bulkStock[pb.productId] ?? 0) + pb.units;
  }

  // ── Orders (250 B2C + 25 B2B) → trees (1 per line) ─────────────────────────
  const orders: Order[] = [];
  const mkStatus = (age: number, b2c: boolean): Order["status"] => {
    if (b2c) return age < 4 ? "Placed" : age < 9 ? "Packed" : age < 16 ? "Shipped" : "Delivered";
    return age < 10 ? "PO Placed" : age < 25 ? "In production" : age < 45 ? "Dispatched" : "Delivered";
  };
  for (let i = 1; i <= 250; i++) {
    let cust: Customer = customers[rint(1, 39)];
    let lineIds: string[] = r() < 0.7 ? [pick(PRODUCTS).id] : (() => { const a = pick(PRODUCTS).id; let b = pick(PRODUCTS).id; while (b === a) b = pick(PRODUCTS).id; return [a, b]; })().slice(0, 2);
    let age = rint(1, 150);
    if ([240, 230, 215, 190].includes(i)) cust = customers[0];
    if (i === 249) { cust = customers[0]; lineIds = ["P4"]; age = rint(1, 2); }
    if (i === 248) { cust = customers[0]; lineIds = ["P3"]; age = rint(1, 3); }
    if (i === 247) { cust = customers[0]; lineIds = ["P1"]; age = rint(2, 4); }
    const items = lineIds.map((pid) => ({ productId: pid, qty: r() < 0.8 ? 1 : 2, price: PRODUCT_MAP[pid].b2cPrice }));
    const subtotal = items.reduce((s, l) => s + l.price * l.qty, 0);
    const discount = r() < 0.1 ? rint(40, 200) : 0;
    const delivery = subtotal >= 1499 ? 0 : 49;
    const status = mkStatus(age, true);
    const placedAt = ago(age, rint(9, 20));
    const o: Order = {
      id: `ORD-B2C-${10000 + i}`, channel: "B2C", customerId: cust.id, items,
      subtotal, discount, delivery, total: subtotal - discount + delivery,
      status, placedAt, address: cust.address, city: cust.city,
      payment: r() < 0.55 ? "UPI" : r() < 0.85 ? "Card" : "COD",
      unitIds: [], treeIds: [],
      awb: status === "Shipped" || status === "Delivered" ? `DL${rint(100000000, 999999999)}` : undefined,
      courier: status === "Shipped" || status === "Delivered" ? pick(COURIERS) : undefined,
      pointsRedeemed: discount > 0 ? discount : undefined,
    };
    orders.push(o);
  }
  for (let i = 1; i <= 25; i++) {
    const dealer = r() < 0.3 ? dealers[0] : dealers[rint(1, 7)];
    const nLines = r() < 0.6 ? 1 : 2;
    const lineIds: string[] = [];
    while (lineIds.length < nLines) { const p = pick(PRODUCTS).id; if (!lineIds.includes(p)) lineIds.push(p); }
    const items = lineIds.map((pid) => {
      const prod = PRODUCT_MAP[pid];
      return { productId: pid, qty: prod.moq * rint(1, prod.id === "P7" ? 3 : 4), price: prod.b2bPrice };
    });
    const subtotal = items.reduce((s, l) => s + l.price * l.qty, 0);
    const age = rint(1, 160);
    const status = mkStatus(age, false);
    const o: Order = {
      id: `ORD-B2B-${2000 + i}`, channel: "B2B", dealerId: dealer.id, items,
      subtotal, discount: 0, delivery: lineIds.includes("P7") ? 1500 : 0, total: subtotal,
      status, placedAt: ago(age, rint(9, 18)), address: `${dealer.company}, ${dealer.city}`, city: dealer.city,
      payment: dealer.paymentTerms, unitIds: [], treeIds: [],
      awb: status === "Dispatched" || status === "Delivered" ? `DL${rint(100000000, 999999999)}` : undefined,
      courier: status === "Dispatched" || status === "Delivered" ? pick(COURIERS) : undefined,
      gstInvoiceNo: status === "Dispatched" || status === "Delivered" ? `WST/GST/${yy - 2000}/${pad(300 + i, 4)}` : undefined,
    };
    orders.push(o);
  }

  // Chronological pass: allocate units + trees.
  const chrono = [...orders].sort((a, b) => a.placedAt.localeCompare(b.placedAt));
  const queue: Record<string, ProductUnit[]> = {};
  for (const u of units.filter((x) => x.status === "In stock").sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
    (queue[u.productId] ??= []).push(u);
  }
  const trees: Tree[] = [];
  let siteIdx = 0;
  const allocTree = (order: Order, productId: string, opts?: { replacementOf?: string; allocatedAt?: string }): Tree => {
    const site = sites[siteIdx++ % sites.length];
    const prod = PRODUCT_MAP[productId];
    const serial = Math.max(401, nextNum(trees.map((t) => t.id), () => true));
    const nowIso = new Date().toISOString();
    const allocAt = opts?.allocatedAt ?? nowIso;
    let unit = (queue[productId] ??= []).shift();
    if (!unit) {
      const pb = productionBatches.filter((p) => p.productId === productId).at(-1) ?? productionBatches[0];
      unit = mkUnit(productId, pb, order.placedAt);
    }
    unit.status = "Sold"; unit.orderId = order.id;
    order.unitIds.push(unit.id);
    const checks: GrowthCheck[] = ([["3-month", 90], ["6-month", 180], ["12-month", 365]] as [CheckStage, number][]).map(([stage, d]) => ({ stage, dueDate: addD(allocAt, d) }));
    const t: Tree = {
      id: `TREE-${STATE_CODE[site.state] ?? "IN"}-${pad(serial, 6)}`, orderId: order.id,
      customerId: order.customerId, dealerId: order.dealerId, productUnitId: unit.id, productId,
      partnerId: site.partnerId, siteId: site.id, species: opts?.replacementOf ? SPECIES[0] : site.species[trees.length % site.species.length],
      verification: "Allocated", health: "Healthy", allocatedAt: opts?.allocatedAt ?? nowIso,
      checks, replacementOf: opts?.replacementOf,
    };
    trees.push(t);
    order.treeIds.push(t.id);
    if (unit) unit.treeId = t.id;
    return t;
  };
  for (const o of chrono) {
    for (const line of o.items) {
      const prod = PRODUCT_MAP[line.productId];
      if (prod.serialised) {
        const q = (queue[line.productId] ??= []);
        const take = q.splice(0, line.qty);
        for (const u of take) { u.status = "Sold"; u.orderId = o.id; o.unitIds.push(u.id); }
        if (take.length === 0) {
          const pb = productionBatches.filter((p) => p.productId === line.productId).at(-1) ?? productionBatches[0];
          const u = mkUnit(line.productId, pb, o.placedAt);
          u.status = "Sold"; u.orderId = o.id; o.unitIds.push(u.id);
        }
      } else {
        bulkStock[line.productId] = Math.max(0, (bulkStock[line.productId] ?? 0) - line.qty);
      }
      allocTree(o, line.productId, { allocatedAt: o.placedAt });
    }
  }

  // Verification ladder by age.
  for (const t of trees) {
    const age = daysSince(t.allocatedAt);
    const order = orders.find((o) => o.id === t.orderId);
    const site = sites.find((s) => s.id === t.siteId) ?? sites[0];
    const markPlanted = (v: Verification) => {
      t.verification = v;
      t.plantedDate = addD(t.allocatedAt, rint(3, 12));
      t.photo = TREE_PHOTOS[rint(0, 3)];
      t.gps = { lat: jit(site.lat, 0.02), lng: jit(site.lng, 0.02), accuracy: rint(3, 9) };
      t.officer = pick(OFFICERS);
      t.heightCm = age < 40 ? rint(20, 40) : age < 100 ? rint(45, 90) : rint(90, 170);
    };
    if (age < 12) { /* stays Allocated */ }
    else if (age < 30) { if (r() < 0.3) markPlanted("Partner reported"); }
    else if (age < 100) { r() < 0.9 ? markPlanted("Wastree verified") : markPlanted("Partner reported"); }
    else { markPlanted(r() < 0.35 ? "Independently audited" : "Wastree verified"); }
    if (t.plantedDate) {
      for (const c of t.checks) {
        const due = new Date(c.dueDate).getTime();
        if (due < NOW.getTime()) {
          const h = c.stage === "3-month" ? rint(25, 45) : c.stage === "6-month" ? rint(60, 100) : rint(110, 170);
          const done = new Date(c.dueDate); done.setDate(done.getDate() + rint(0, 6));
          c.doneDate = done.toISOString(); c.heightCm = h;
          c.health = r() < 0.9 ? "Healthy" : "Needs care"; c.notes = pick(NOTES); c.photo = TREE_PHOTOS[rint(0, 3)];
          c.verified = t.verification === "Wastree verified" || t.verification === "Independently audited";
        }
      }
      if (order?.channel === "B2C" && age > 60) t.heightCm = t.checks[0]?.heightCm ?? t.heightCm;
      void order;
    }
    void site;
  }

  // Forced specials: rejected uploads, dead trees with replacements, audited set, pending queue.
  const orderOf = (t: Tree) => orders.find((o) => o.id === t.orderId) as Order;
  const rejectedReasons = ["GPS outside approved site boundary", "Duplicate photo — image hash matches an earlier upload"];
  let rej = 0;
  for (const t of [...trees].filter((x) => x.verification === "Wastree verified" && daysSince(x.allocatedAt) > 15 && daysSince(x.allocatedAt) < 60).slice(0, 2)) {
    t.verification = "Rejected"; t.rejectedReason = rejectedReasons[rej++];
    const rep = allocTree(orderOf(t), t.productId, { replacementOf: t.id, allocatedAt: ago(rint(1, 4)) });
    void rep;
  }
  const deadPool = [...trees].filter((x) => x.verification === "Wastree verified" && daysSince(x.allocatedAt) > 110 && !x.replacementOf && x.checks[0]?.doneDate).slice(0, 3);
  deadPool.forEach((t, i) => {
    const c6 = t.checks.find((c) => c.stage === "3-month");
    if (c6) { c6.health = "Dead"; c6.doneDate = ago(rint(5, 25), 12); c6.notes = "Taproot damaged in dry spell — declared dead on field visit"; c6.photo = TREE_PHOTOS[1]; c6.heightCm = 52; c6.verified = true; }
    t.health = "Dead";
    const rep = allocTree(orderOf(t), t.productId, { replacementOf: t.id, allocatedAt: ago(rint(5, 40)) });
    t.replacedBy = rep.id;
    if (i === 0) {
      const site = sites.find((s) => s.id === rep.siteId) ?? sites[0];
      rep.verification = "Wastree verified";
      rep.plantedDate = ago(30); rep.photo = TREE_PHOTOS[2];
      rep.gps = { lat: jit(site.lat, 0.02), lng: jit(site.lng, 0.02), accuracy: 5 };
      rep.officer = pick(OFFICERS); rep.heightCm = 38;
      const c3 = rep.checks.find((c) => c.stage === "3-month");
      if (c3) { c3.doneDate = ago(1); c3.heightCm = 38; c3.health = "Healthy"; c3.notes = "Replacement sapling doing well"; c3.photo = TREE_PHOTOS[2]; c3.verified = true; }
    }
  });
  const verifiedOld = trees.filter((t) => t.verification === "Wastree verified" && daysSince(t.allocatedAt) > 100);
  verifiedOld.slice(0, Math.max(0, 30 - trees.filter((t) => t.verification === "Independently audited").length)).forEach((t, i) => {
    t.verification = "Independently audited";
    t.auditId = `AUD-${yy}-${pad(201 + i, 3)}`; t.auditDate = ago(rint(5, 40));
    for (const c of t.checks) c.verified = true;
  });
  let audN = 201;
  for (const t of trees) {
    if (t.verification !== "Independently audited") continue;
    t.auditId = `AUD-${yy}-${pad(audN++, 3)}`; t.auditDate = t.auditDate ?? ago(rint(5, 40));
    for (const c of t.checks) if (c.doneDate) c.verified = true;
  }
  const pend = trees.filter((t) => t.verification === "Partner reported");
  if (pend.length < 3) {
    for (const t of trees.filter((x) => x.verification === "Wastree verified" && daysSince(x.allocatedAt) > 8 && daysSince(x.allocatedAt) < 25).slice(0, 3 - pend.length)) {
      const site = sites.find((s) => s.id === t.siteId) ?? sites[0];
      t.verification = "Partner reported";
      t.plantedDate = addD(t.allocatedAt, rint(2, 6)); t.photo = TREE_PHOTOS[rint(0, 3)];
      t.gps = { lat: jit(site.lat, 0.02), lng: jit(site.lng, 0.02), accuracy: rint(3, 9) };
      t.officer = pick(OFFICERS); t.heightCm = rint(20, 35);
    }
  }

  // Customer points + dealer credit usage.
  for (const c of customers) {
    c.points = orders.filter((o) => o.customerId === c.id && o.status === "Delivered")
      .reduce((s, o) => s + Math.floor(o.total / 100), 0)
      + pickups.filter((p) => p.customerId === c.id).reduce((s, p) => s + (p.pointsAwarded ?? 0), 0);
  }
  customers[0].points += 350;
  for (const d of dealers) {
    d.creditUsed = orders.filter((o) => o.dealerId === d.id && o.payment === "Net 30 credit" && o.status !== "Delivered")
      .reduce((s, o) => s + o.total, 0);
  }

  // ── RFQs (6, incl. one awaiting admin quote) ────────────────────────────────
  const rfqs: RFQ[] = [
    { id: `RFQ-${yy}-${pad(101, 4)}`, dealerId: "DLR-003", items: [{ productId: "P7", qty: 1000, price: PRODUCT_MAP["P7"].b2bPrice }], branding: "Skyline green mix, debossed logo", deliveryCity: "Mumbai", note: "Powai landscape phase 2 — need 1000 paver tiles for garden paths.", status: "Submitted", createdAt: ago(3) },
    { id: `RFQ-${yy}-${pad(102, 4)}`, dealerId: "DLR-001", items: [{ productId: "P1", qty: 100, price: PRODUCT_MAP["P1"].b2bPrice }, { productId: "P2", qty: 100, price: PRODUCT_MAP["P2"].b2bPrice }], branding: "Diwali corporate gifting — logo engraving + branded box", deliveryCity: "Pune", status: "Quoted", quote: { total: 166400, leadDays: 12, note: "8% slab discount applied; delivery to Pune store included." }, createdAt: ago(9) },
    { id: `RFQ-${yy}-${pad(103, 4)}`, dealerId: "DLR-002", items: [{ productId: "P8", qty: 250, price: PRODUCT_MAP["P8"].b2bPrice }], branding: "Pad-print logo, custom cable bundle", deliveryCity: "Bengaluru", note: "Can you better the lead time to 10 days? Repeats quarterly.", status: "Negotiation", quote: { total: 175500, leadDays: 14, note: "8% slab discount applied." }, createdAt: ago(15) },
    { id: `RFQ-${yy}-${pad(104, 4)}`, dealerId: "DLR-001", items: [{ productId: "P7", qty: 500, price: PRODUCT_MAP["P7"].b2bPrice }], branding: "Charcoal, no branding", deliveryCity: "Pune", status: "Accepted", quote: { total: 19530, leadDays: 14, note: "7% slab discount applied; GST extra." }, createdAt: ago(25) },
    { id: `RFQ-${yy}-${pad(105, 4)}`, dealerId: "DLR-006", items: [{ productId: "P6", qty: 150, price: PRODUCT_MAP["P6"].b2bPrice }], branding: "Clear finish, linen shades", deliveryCity: "Mumbai", status: "Converted to PO", quote: { total: 110160, leadDays: 18, note: "8% slab discount applied." }, createdAt: ago(35), orderId: `ORD-B2B-${2026}` },
    { id: `RFQ-${yy}-${pad(106, 4)}`, dealerId: "DLR-004", items: [{ productId: "P8", qty: 25, price: PRODUCT_MAP["P8"].b2bPrice }, { productId: "P9", qty: 25, price: PRODUCT_MAP["P9"].b2bPrice }], branding: "Employee awards — logo pad-print", deliveryCity: "Bengaluru", status: "Accepted", quote: { total: 31450, leadDays: 10, note: "MOQ pricing, GST extra." }, createdAt: ago(18) },
  ];
  // Link the converted RFQ to a real delivered B2B order.
  const linkedOrder: Order = {
    id: `ORD-B2B-${2026}`, channel: "B2B", dealerId: "DLR-006",
    items: [{ productId: "P6", qty: 150, price: PRODUCT_MAP["P6"].b2bPrice }],
    subtotal: 110160, discount: 0, delivery: 0, total: 110160,
    status: "Delivered", placedAt: ago(28), address: "Aureva Hotels & Resorts, Mumbai", city: "Mumbai",
    payment: "Net 30 credit", unitIds: [], treeIds: [], courier: "BlueDart", awb: `DL${rint(100000000, 999999999)}`,
    gstInvoiceNo: `WST/GST/${yy - 2000}/0341`,
  };
  orders.push(linkedOrder);
  allocTree(linkedOrder, "P6", { allocatedAt: linkedOrder.placedAt });

  // ── Payouts ─────────────────────────────────────────────────────────────────
  const payouts: Payout[] = [];
  let payN = 1;
  for (let w = 7; w >= 1; w--) {
    payouts.push({ id: `PAY-${pad(payN++, 3)}`, partnerId: "PKP-001", type: "UPI payout", amount: rint(1100, 2200), date: ago(w * 7, 18), status: "Paid", ref: `UPI/502${rint(10, 99)}0${w}` });
  }
  payouts.push({ id: `PAY-${pad(payN++, 3)}`, partnerId: "PKP-001", type: "Bonus", amount: 250, date: ago(9, 18), status: "Paid", ref: "Streak bonus — 7-day streak" });
  payouts.push({ id: `PAY-${pad(payN++, 3)}`, partnerId: "PKP-001", type: "Bonus", amount: 500, date: ago(23, 18), status: "Paid", ref: "Monthly target bonus — 500 kg" });
  const lastCompleted = pickups.find((p) => p.partnerId === "PKP-001" && p.status === "Completed");
  payouts.push({ id: `PAY-${pad(payN++, 3)}`, partnerId: "PKP-001", type: "Pickup earnings", amount: lastCompleted?.earnings ?? 283, date: ago(1, 15), status: "Pending", ref: `From ${lastCompleted?.id ?? "PK"}` });
  for (let w = 6; w >= 1; w--) {
    payouts.push({ id: `PAY-${pad(payN++, 3)}`, partnerId: "TP-001", type: "Tree fee", amount: rint(1440, 3600), date: ago(w * 7, 11), status: "Paid", ref: `INV-TP-001-${pad(7 - w, 2)}` });
  }

  // ── Notifications ───────────────────────────────────────────────────────────
  const notifs: Notif[] = [
    { id: "N1", role: "admin", title: "Planting uploads awaiting verification", body: `${trees.filter((t) => t.verification === "Partner reported").length} trees need review in the Verification Queue.`, date: ago(0, 8), read: false },
    { id: "N2", role: "admin", title: "New RFQ needs a quote", body: "Skyline Realty requested 1,000 paver tiles (RFQ-2026-0101).", date: ago(0, 9), read: false },
    { id: "N3", role: "admin", title: "New pickup partner application", body: "EcoServe Collectives (Navi Mumbai) applied — approve in Users & Partners.", date: ago(1, 17), read: false },
    { id: "N4", role: "pickup", title: "4 pickups assigned for today", body: "First slot 10 AM – 12 PM: Priya Sharma, Andheri West.", date: ago(0, 7), read: false },
    { id: "N5", role: "warehouse", title: "Handovers awaiting intake", body: "Completed pickups are ready for hub weigh-verification.", date: ago(0, 8), read: false },
    { id: "N6", role: "treepartner", title: "New trees allocated", body: "Freshly funded trees have been added to your planting assignments.", date: ago(0, 9), read: false },
    { id: "N7", role: "dealer", title: "Quote ready for your RFQ", body: "RFQ-2026-0102 (desk clocks + coasters) has been quoted.", date: ago(1, 12), read: false },
    { id: "N8", role: "customer", title: "Your tree is getting taller", body: "A 3-month growth check is due on one of your trees this week.", date: ago(2, 10), read: false },
  ];

  const rateCard: Record<string, number> = {};
  for (const c of WASTE_CATS) rateCard[c.key] = c.rate;

  return {
    v: 3, session: { role: null, email: null }, settings: { roleSwitcher: true },
    customers, dealers, pickupPartners, treePartners, sites,
    pickups, wasteBatches, productionBatches, units, orders, rfqs, trees,
    payouts, notifs, cart: [], wishlist: ["P4", "P6"], bulkStock, rateCard,
  };
}

export { HUB };
export type { TreeHealth };
