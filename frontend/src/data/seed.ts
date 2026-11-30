import { CITIES, HUB, SPECIES } from "./constants";
import { PRODUCT_MAP, PRODUCTS } from "./products";
import { catRate, defaultRateCard, gradeFor } from "./ratecard";
import SCHEMES from "./schemes.json";
import type {
  AppState, Artisan, BulkClient, CheckStage, Customer, Dealer, GrowthCheck, JobWork, NamasteStatus, Notif, Order,
  PartnerApplication, PartnerType, PickupPartner, PickupRequest, Payout, ProductUnit, ProductionBatch, RFQ,
  SchemeTrack, ServiceInvoice, Site, Supplier, SupplierInvoice, Tree, TreeHealth, TreePartner, Verification, WasteBatch, WasteCatKey,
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
const NOTES = ["Growing well, mulch refreshed", "Slight leaf yellowing, added neem cake", "Watered, stake adjusted", "Healthy new flush of leaves", "Protective fence repaired"];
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
  const rateCard = defaultRateCard();

  // Customers (40)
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

  // Dealers / B2B accounts (8)
  const DEALER_SEEDS = [
    { company: "GreenNest Décor Pvt Ltd", contact: "Rajiv Desai", city: "Pune", state: "Maharashtra", type: "Décor retailer and society facility manager", credit: 500000 },
    { company: "Giftacular Creations LLP", contact: "Ankita Bhatt", city: "Bengaluru", state: "Karnataka", type: "Corporate gifting", credit: 300000 },
    { company: "Skyline Realty Ltd", contact: "Prakash Shenoy", city: "Mumbai", state: "Maharashtra", type: "Real estate developer", credit: 800000 },
    { company: "NimbusTech Solutions Pvt Ltd", contact: "Varsha Iyengar", city: "Mumbai", state: "Maharashtra", type: "IT services (CSR buyer)", credit: 200000 },
    { company: "UrbanBloom Living", contact: "Simran Kaur", city: "Delhi NCR", state: "Delhi", type: "Décor retailer", credit: 350000 },
    { company: "Aureva Hotels & Resorts", contact: "Nikhil Menon", city: "Mumbai", state: "Maharashtra", type: "Hospitality", credit: 400000 },
    { company: "TerraThread Apparel", contact: "Lakshmi Narayan", city: "Bengaluru", state: "Karnataka", type: "Sustainable fashion", credit: 150000 },
    { company: "Utsav Events Co.", contact: "Devang Trivedi", city: "Pune", state: "Maharashtra", type: "Events and experiences", credit: 180000 },
  ];
  const dealers: Dealer[] = DEALER_SEEDS.map((d, i) => ({
    id: `DLR-${pad(i + 1, 3)}`, company: d.company, contactPerson: d.contact, phone: phone(),
    email: i === 0 ? "dealer@wastree.com" : `info@${d.company.toLowerCase().replace(/[^a-z]/g, "")}.in`,
    gstin: `${d.state === "Maharashtra" ? "27" : d.state === "Karnataka" ? "29" : "07"}AA${String.fromCharCode(65 + i)}CS${rint(1000, 9999)}L1Z${rint(1, 9)}`,
    city: d.city, state: d.state, type: d.type, creditLimit: d.credit, creditUsed: 0,
    paymentTerms: i % 3 === 0 ? "50% advance + balance" : "Net 30 credit", since: ago(rint(120, 620)),
  }));

  // Collection partners (15): 6 Kabadi Points, 3 waste-picker collectives (fictional), 6 individual collectors
  const NAM: NamasteStatus[] = ["Not started", "Profiled", "ID issued", "PPE received"];
  const CP: { name: string; type: PartnerType; area: string; city: string }[] = [
    { name: "Ramesh Yadav (Wastree Kabadi Point, Andheri)", type: "Kabadi Point", area: "Andheri West", city: "Mumbai" },
    { name: "Shaikh Scrap Traders (Kabadi Point, Bhiwandi)", type: "Kabadi Point", area: "Bhiwandi", city: "Thane" },
    { name: "Gupta Bhangar (Kabadi Point, Kalyan)", type: "Kabadi Point", area: "Kalyan West", city: "Thane" },
    { name: "Patil Raddi Centre (Kabadi Point, Thane)", type: "Kabadi Point", area: "Wagle Estate", city: "Thane" },
    { name: "Ansari Kabadi (Kabadi Point, Kurla)", type: "Kabadi Point", area: "Kurla", city: "Mumbai" },
    { name: "Jadhav Recyclers (Kabadi Point, Goregaon)", type: "Kabadi Point", area: "Goregaon East", city: "Mumbai" },
    { name: "Bhiwandi Mahila Bachat Gat", type: "Waste-picker collective", area: "Bhiwandi", city: "Thane" },
    { name: "Kalyan Kachra Vechak Sangh", type: "Waste-picker collective", area: "Kalyan", city: "Thane" },
    { name: "Malad Swachh Sakhi Samuh", type: "Waste-picker collective", area: "Malad", city: "Mumbai" },
  ];
  for (let i = 0; i < 6; i++) CP.push({ name: `${pick(FIRST)} ${pick(LAST)}`, type: "Individual collector", area: pick(["Andheri East", "Powai", "Vikhroli", "Dombivli", "Mulund", "Bhandup"]), city: r() < 0.6 ? "Mumbai" : "Thane" });
  const pickupPartners: PickupPartner[] = CP.map((c, i) => ({
    id: `PKP-${pad(i + 1, 3)}`, name: c.name, phone: phone(), city: c.city, area: c.area,
    vehicle: i === 0 ? "EV three-wheeler" : c.type === "Individual collector" ? pick(["Hand cart", "Bicycle", "Scooter"]) : pick(VEHICLES),
    kyc: i === 0 || r() < 0.85 ? "Verified" : "Pending", rating: i === 0 ? 4.8 : 4.2 + r() * 0.8,
    joinedAt: ago(i === 0 ? 520 : rint(90, 500)), wallet: i === 0 ? 1240 : rint(0, 3000),
    type: c.type, namaste: i === 0 ? "ID issued" : NAM[i % 4],
    insurance: i === 0 || i % 3 === 0 ? "Active (Foundation-funded)" : i % 3 === 1 ? "Pending" : "Not enrolled",
    upi: `${c.name.split(" ")[0].toLowerCase()}${i + 1}@upi`,
  }));

  // Tree partners (named generically in portal data) + sites
  const treePartners: TreePartner[] = [
    { id: "TP-001", org: "Partner A (geo-tagged, per-tree)", contactPerson: "Sunanda Kulkarni", phone: phone(), email: "treepartner@wastree.com", feePlanting: 149, feeCheck: 0, tier: 149, model: "Geo-tagged per-tree planting, checks at 6, 12, 24 and 36 months" },
    { id: "TP-002", org: "Partner B (3-yr care)", contactPerson: "Manjunath Rao", phone: phone(), email: "plantations@partner-b.example", feePlanting: 299, feeCheck: 0, tier: 299, model: "4 ft sapling, three years of care, geo-tag (premium B2B tier)" },
    { id: "TP-003", org: "Partner C (project-level)", contactPerson: "Deep Singh Bisht", phone: phone(), email: "field@partner-c.example", feePlanting: 149, feeCheck: 0, tier: 149, model: "Project-level tracking for CSR plantations" },
  ];
  const SITE_SEEDS = [
    { id: "SITE-MH-01", name: "Yeoor Hills Restoration", partnerId: "TP-001", state: "Maharashtra", district: "Thane", lat: 19.22, lng: 72.97, species: ["Neem", "Jamun", "Amla", "Karanj"] },
    { id: "SITE-MH-02", name: "Mutha Riverbank Belt", partnerId: "TP-001", state: "Maharashtra", district: "Pune", lat: 18.52, lng: 73.85, species: ["Peepal", "Mango", "Banyan"] },
    { id: "SITE-MH-03", name: "Sanjay Gandhi Buffer", partnerId: "TP-001", state: "Maharashtra", district: "Mumbai Suburban", lat: 19.21, lng: 72.90, species: ["Karanj", "Neem", "Jackfruit"] },
    { id: "SITE-MH-04", name: "Bhiwandi Hills Belt", partnerId: "TP-002", state: "Maharashtra", district: "Thane", lat: 19.33, lng: 73.1, species: ["Mango", "Amla", "Arjuna"] },
    { id: "SITE-MH-05", name: "Karjat Watershed", partnerId: "TP-002", state: "Maharashtra", district: "Raigad", lat: 18.91, lng: 73.32, species: ["Banyan", "Peepal", "Neem"] },
    { id: "SITE-MH-06", name: "Nashik CSR Plantation", partnerId: "TP-003", state: "Maharashtra", district: "Nashik", lat: 20.0, lng: 73.78, species: ["Bamboo", "Arjuna", "Neem"] },
  ];
  const sites: Site[] = SITE_SEEDS.map((s, i) => ({
    ...s, capacity: [9000, 6000, 4000, 12000, 7000, 5000][i], photo: TREE_PHOTOS[i % TREE_PHOTOS.length],
  }));

  // Pickups (120 over about 6 months). E-waste is never bought from collectors.
  const CATS: WasteCatKey[] = ["PET", "HDPE", "MLP", "GLASS", "PAPER", "METAL", "TYRES", "TEXTILES", "WOOD"];
  const pickups: PickupRequest[] = [];
  const mkWeights = (cats: WasteCatKey[]) => {
    const w: Partial<Record<WasteCatKey, number>> = {};
    for (const k of cats) w[k] = k === "TYRES" || k === "WOOD" ? rint(8, 30) : rint(4, 40);
    return w;
  };
  const earningsFor = (w: Partial<Record<WasteCatKey, number>>, contamination: number) =>
    Math.round(Object.entries(w).reduce((s, [k, kg]) => s + (kg ?? 0) * catRate(rateCard, k as WasteCatKey), 0) * (1 - (contamination >= 5 ? contamination / 100 : 0)));
  const addrFor = (c: typeof CITIES[number]) => `${pick(SOC)} CHS, ${pick(["Lane 3", "Road 12", "Sector 21", "Cross Road 7"])}, ${c.city}`;
  const partnerSource = (pid?: string): PickupRequest["source"] => {
    const t = pickupPartners.find((p) => p.id === pid)?.type;
    return t === "Kabadi Point" ? "Kabadi Point" : "Household";
  };

  const pushPickup = (p: Partial<PickupRequest> & { id: string; name: string; city: string }) => {
    const c = CITIES.find((x) => x.city === p.city) ?? CITIES[0];
    const partnerId = p.partnerId ?? `PKP-${pad(rint(1, 15), 3)}`;
    pickups.push({
      source: partnerSource(partnerId), phone: phone(), address: addrFor(c), lat: jit(c.lat), lng: jit(c.lng),
      categories: [pick(CATS)], slot: pick(SLOTS), createdAt: ago(rint(3, 186)), partnerId,
      status: "Dropped at hub", scheduledFor: ago(rint(3, 178), rint(9, 17)),
      ...p,
    } as PickupRequest);
  };

  pushPickup({ id: `PK-${yy}-${pad(101, 4)}`, name: "Priya Sharma", customerId: "CUS-001", source: "Household", city: "Mumbai", status: "Assigned", slot: "10 AM – 12 PM", categories: ["PET", "PAPER"], scheduledFor: todayAt(10, 30), createdAt: ago(2), partnerId: "PKP-001", address: "604, Sea Breeze CHS, Lokhandwala, Andheri West, Mumbai 400053" });
  pushPickup({ id: `PK-${yy}-${pad(102, 4)}`, name: "Powai Tech Park (bulk generator)", source: "Bulk generator", city: "Mumbai", status: "Assigned", slot: "12 – 2 PM", categories: ["PAPER", "PET"], scheduledFor: todayAt(12, 30), createdAt: ago(2), partnerId: "PKP-001", address: "Hiranandani Gardens, Powai, Mumbai 400076" });
  pushPickup({ id: `PK-${yy}-${pad(103, 4)}`, name: `${pick(FIRST)} ${pick(LAST)}`, source: "Household", city: "Thane", status: "Accepted", slot: "2 – 4 PM", categories: ["GLASS", "MLP"], scheduledFor: todayAt(14, 30), createdAt: ago(1), partnerId: "PKP-001" });
  pushPickup({ id: `PK-${yy}-${pad(104, 4)}`, name: `${pick(FIRST)} ${pick(LAST)}`, source: "Household", city: "Mumbai", status: "En route", slot: "4 – 6 PM", categories: ["TEXTILES"], scheduledFor: todayAt(16, 30), createdAt: ago(1), partnerId: "PKP-001" });
  pushPickup({ id: `PK-${yy}-${pad(105, 4)}`, name: `${pick(FIRST)} ${pick(LAST)}`, source: "Household", city: "Mumbai", status: "Completed", slot: "10 AM – 12 PM", categories: ["HDPE", "PET"], weights: mkWeights(["HDPE", "PET"]), scheduledFor: ago(1, 11), createdAt: ago(4), partnerId: "PKP-001" });
  pushPickup({ id: `PK-${yy}-${pad(106, 4)}`, name: `${pick(FIRST)} ${pick(LAST)}`, city: "Mumbai", status: "Requested", slot: "10 AM – 12 PM", categories: ["PAPER"], scheduledFor: ago(-1, 11), createdAt: ago(1), partnerId: undefined, source: "Household" });
  pushPickup({ id: `PK-${yy}-${pad(107, 4)}`, name: `${pick(FIRST)} ${pick(LAST)}`, city: "Pune", status: "Requested", slot: "2 – 4 PM", categories: ["METAL"], scheduledFor: ago(-2, 14), createdAt: ago(2), source: "Household" });
  pickups[pickups.length - 1].partnerId = undefined; pickups[pickups.length - 2].partnerId = undefined;
  pushPickup({ id: `PK-${yy}-${pad(108, 4)}`, name: `${pick(FIRST)} ${pick(LAST)}`, source: "Household", city: "Mumbai", status: "Assigned", slot: "4 – 6 PM", categories: ["METAL"], scheduledFor: ago(3, 16), createdAt: ago(6), partnerId: "PKP-001" });
  pushPickup({ id: `PK-${yy}-${pad(109, 4)}`, name: "Priya Sharma", customerId: "CUS-001", source: "Household", city: "Mumbai", categories: ["PET", "HDPE"], weights: mkWeights(["PET", "HDPE"]), scheduledFor: ago(45, 11), createdAt: ago(49), partnerId: "PKP-001", pointsAwarded: 18, address: "604, Sea Breeze CHS, Lokhandwala, Andheri West, Mumbai 400053" });
  pushPickup({ id: `PK-${yy}-${pad(110, 4)}`, name: "Priya Sharma", customerId: "CUS-001", source: "Household", city: "Mumbai", categories: ["PAPER", "GLASS"], weights: mkWeights(["PAPER", "GLASS"]), scheduledFor: ago(95, 15), createdAt: ago(99), partnerId: "PKP-001", pointsAwarded: 12, address: "604, Sea Breeze CHS, Lokhandwala, Andheri West, Mumbai 400053" });
  pushPickup({ id: `PK-${yy}-${pad(111, 4)}`, name: "Lower Parel hotel (bulk generator)", source: "Bulk generator", city: "Mumbai", categories: ["GLASS", "TEXTILES"], weights: { GLASS: 62, TEXTILES: 24 }, scheduledFor: ago(60, 10), createdAt: ago(66) });
  pushPickup({ id: `PK-${yy}-${pad(112, 4)}`, name: "Powai Tech Park (bulk generator)", source: "Bulk generator", city: "Mumbai", categories: ["PAPER"], weights: { PAPER: 88 }, scheduledFor: ago(120, 10), createdAt: ago(126) });
  let pkSeq = 113;
  while (pickups.length < 120) {
    const c = pick(CITIES.slice(0, 3));
    const cats = Array.from(new Set([pick(CATS), ...(r() < 0.5 ? [pick(CATS)] : [])]));
    pushPickup({
      id: `PK-${yy}-${pad(pkSeq++, 4)}`, name: `${pick(FIRST)} ${pick(LAST)}`, city: c.city,
      categories: cats, weights: mkWeights(cats),
      scheduledFor: ago(rint(5, 178), rint(9, 17)), createdAt: ago(rint(8, 184)),
    });
  }
  for (const p of pickups) {
    if (p.weights && (p.status === "Completed" || p.status === "Dropped at hub")) {
      p.contamination = r() < 0.7 ? rint(1, 4) : r() < 0.85 ? rint(6, 18) : rint(21, 28);
      p.grade = gradeFor(p.contamination);
      if (p.grade === "Rejected") p.contamination = rint(1, 4), p.grade = "Accepted"; // rejected lots never reach the hub
      p.earnings = earningsFor(p.weights, p.contamination);
      p.qualityBonus = p.grade === "Accepted" ? 25 : 0;
      p.lotTag = `LOT-${p.id.slice(3)}`;
      p.paidUpi = true;
    }
  }

  // Waste batches from collection drop-offs
  const wasteBatches: WasteBatch[] = [];
  const dropped = pickups.filter((p) => p.status === "Dropped at hub").sort((a, b) => a.scheduledFor.localeCompare(b.scheduledFor));
  let di = 0;
  while (di < dropped.length) {
    const size = Math.min(rint(3, 4), dropped.length - di);
    const src = dropped.slice(di, di + size);
    di += size;
    const mix: Partial<Record<WasteCatKey, number>> = {};
    let partnerKg = 0;
    for (const p of src) for (const [k, v] of Object.entries(p.weights ?? {})) {
      mix[k as WasteCatKey] = (mix[k as WasteCatKey] ?? 0) + (v ?? 0); partnerKg += v ?? 0;
    }
    const intake = new Date(src[src.length - 1].scheduledFor); intake.setDate(intake.getDate() + 1);
    const contamination = Math.round(src.reduce((n, p) => n + (p.contamination ?? 3), 0) / src.length);
    const hubKg = Math.round(partnerKg * (0.94 + r() * 0.1) * 10) / 10;
    const sortYield = Math.max(70, 96 - contamination - rint(0, 6));
    const residueKg = Math.round(hubKg * (100 - sortYield) / 10) / 10;
    const kinds = src.map((p) => p.source);
    wasteBatches.push({
      id: `WB-${yy}-${pad(wasteBatches.length + 1, 4)}`,
      intakeDate: intake.toISOString(), sourcePickupIds: src.map((p) => p.id),
      mix, partnerKg: Math.round(partnerKg * 10) / 10, hubKg, status: "Ready for production",
      inboundSource: kinds.includes("Bulk generator") ? "Bulk generator" : kinds.includes("Kabadi Point") ? "Kabadi Point" : "Collective",
      contamination, sortYield, residueKg, residueRevenue: Math.round(residueKg * 6),
    });
  }
  const sortedBatches = [...wasteBatches].sort((a, b) => b.intakeDate.localeCompare(a.intakeDate));
  sortedBatches.forEach((b, i) => {
    b.status = i < 3 ? "Received" : i < 6 ? "Sorted" : i < 9 ? "Cleaned" : "Ready for production";
    for (const pid of b.sourcePickupIds) { const p = pickups.find((x) => x.id === pid); if (p) p.wasteBatchId = b.id; }
  });

  // Registered recyclers (fictional) and their invoiced purchases (e-waste parts, rPET fabric)
  const suppliers: Supplier[] = [
    { id: "SUP-001", name: "Konkan E-Cycle Pvt Ltd", material: "De-hazarded keycaps and PCBs", registration: "Registered e-waste recycler (fictional)", city: "Taloja" },
    { id: "SUP-002", name: "Sahyadri rPET Fabrics", material: "rPET fabric", registration: "Registered PET recycler (fictional)", city: "Silvassa" },
    { id: "SUP-003", name: "Deccan Green Recyclers", material: "De-hazarded PCB offcuts", registration: "Registered e-waste recycler (fictional)", city: "Pune" },
  ];
  const supplierInvoices: SupplierInvoice[] = [];
  [["SUP-001", "EWASTE", 40, 140], ["SUP-002", "PET", 120, 100], ["SUP-003", "EWASTE", 25, 60], ["SUP-002", "PET", 90, 30]].forEach(([sid, cat, kg, age], i) => {
    const inv = `${sid === "SUP-002" ? "SRF" : sid === "SUP-001" ? "KEC" : "DGR"}/${yy - 2000}/${pad(410 + i, 4)}`;
    supplierInvoices.push({ id: `SINV-${pad(i + 1, 3)}`, supplierId: sid as string, invoiceNo: inv, date: ago(age as number), material: cat === "EWASTE" ? "De-hazarded e-waste parts" : "rPET fabric", kg: kg as number, amount: (kg as number) * (cat === "EWASTE" ? 220 : 180) });
    wasteBatches.push({
      id: `WB-${yy}-${pad(wasteBatches.length + 1, 4)}`, intakeDate: ago(age as number), sourcePickupIds: [],
      mix: { [cat as WasteCatKey]: kg as number }, partnerKg: kg as number, hubKg: kg as number, status: "Ready for production",
      inboundSource: "Registered recycler purchase", contamination: 0, sortYield: 100, residueKg: 0, residueRevenue: 0,
      recyclerInvoice: inv, supplierId: sid as string,
    });
  });

  // Production batches: one per producible product (Paver tile is R&D, not produced)
  const productionBatches: ProductionBatch[] = [];
  const producible = PRODUCTS.filter((p) => !p.pilot);
  producible.forEach((prod, i) => {
    const free = wasteBatches.filter((b) => b.status === "Ready for production" && !b.productionBatchId);
    const match = free.filter((b) => (b.mix[prod.wasteStream] ?? 0) > 0);
    const input = match[0] ?? free[0];
    const id = `PB-${yy}-${pad(i + 16, 4)}`;
    if (input) input.productionBatchId = id;
    const startedAt = addD(input ? input.intakeDate : ago(60), rint(1, 3));
    const inProd = i >= producible.length - 2;
    productionBatches.push({
      id, productId: prod.id, inputBatchIds: input ? [input.id] : [],
      units: prod.serialised ? 15 : rint(150, 300), startedAt,
      completedAt: inProd ? undefined : addD(startedAt, rint(6, 12)),
      status: inProd ? "In production" : "Completed", officer: pick(["Sanjay Verma", "Anita Qureshi", "Mohan Pillai"]),
    });
  });

  // Product units (about 400 serialised; bulk SKUs keep counted stock + 5 traceable samples)
  const units: ProductUnit[] = [];
  let uid = 101;
  const bulkStock: Record<string, number> = {};
  const mkUnit = (productId: string, pb: ProductionBatch, createdAt: string): ProductUnit => {
    const pickupIds = wasteBatches.filter((b) => pb.inputBatchIds.includes(b.id)).flatMap((b) => b.sourcePickupIds);
    const u: ProductUnit = {
      id: `WT-PRD-${pad(uid++, 6)}`, productId, productionBatchId: pb.id,
      wasteBatchIds: pb.inputBatchIds, pickupIds: Array.from(new Set(pickupIds)).slice(0, 4),
      status: "In stock", createdAt,
    };
    units.push(u);
    return u;
  };
  for (const pb of productionBatches) {
    const prod = PRODUCT_MAP[pb.productId];
    const at = pb.completedAt ?? pb.startedAt;
    if (pb.status !== "Completed") continue;
    if (prod.serialised) for (let k = 0; k < 13; k++) mkUnit(pb.productId, pb, at);
    else { for (let k = 0; k < 5; k++) mkUnit(pb.productId, pb, at); bulkStock[pb.productId] = pb.units; }
  }

  // Orders: 250 B2C + 25 B2B (weighted to gift kits, benches, bin stations, tree guards)
  const orders: Order[] = [];
  const mkStatus = (age: number, b2c: boolean): Order["status"] => {
    if (b2c) return age < 4 ? "Placed" : age < 9 ? "Packed" : age < 16 ? "Shipped" : "Delivered";
    return age < 10 ? "PO Placed" : age < 25 ? "In production" : age < 45 ? "Dispatched" : "Delivered";
  };
  const retail = PRODUCTS.filter((p) => p.buyable && !p.b2bOnly && p.b2cPrice < 6000);
  for (let i = 1; i <= 250; i++) {
    let cust: Customer = customers[rint(1, 39)];
    const a = pick(retail).id; let b = pick(retail).id; while (b === a) b = pick(retail).id;
    let lineIds: string[] = r() < 0.7 ? [a] : [a, b];
    let age = r() < 0.35 ? rint(200, 420) : rint(1, 199);
    if ([240, 230, 215, 190].includes(i)) { cust = customers[0]; age = rint(30, 380); }
    if (i === 249) { cust = customers[0]; lineIds = ["W22"]; age = rint(1, 2); }
    if (i === 248) { cust = customers[0]; lineIds = ["W02"]; age = rint(1, 3); }
    if (i === 247) { cust = customers[0]; lineIds = ["W29"]; age = rint(2, 4); }
    const items = lineIds.map((pid) => ({ productId: pid, qty: r() < 0.8 ? 1 : 2, price: PRODUCT_MAP[pid].b2cPrice }));
    const subtotal = items.reduce((s, l) => s + l.price * l.qty, 0);
    const discount = r() < 0.1 ? rint(40, 200) : 0;
    const delivery = subtotal >= 1499 ? 0 : 49;
    const status = mkStatus(age, true);
    orders.push({
      id: `ORD-B2C-${10000 + i}`, channel: "B2C", customerId: cust.id, items, kind: "standard",
      subtotal, discount, delivery, total: subtotal - discount + delivery,
      status, placedAt: ago(age, rint(9, 20)), address: cust.address, city: cust.city,
      payment: r() < 0.55 ? "UPI" : r() < 0.85 ? "Card" : "COD", unitIds: [], treeIds: [],
      awb: status === "Shipped" || status === "Delivered" ? `DL${rint(100000000, 999999999)}` : undefined,
      courier: status === "Shipped" || status === "Delivered" ? pick(COURIERS) : undefined,
      pointsRedeemed: discount > 0 ? discount : undefined,
    });
  }
  const B2B_MIX = ["W14", "W14", "W14", "W14", "W14", "W14", "W07", "W07", "W07", "W07", "W08", "W08", "W08", "W08", "W09", "W09", "W09", "W09", "W01", "W12", "W21", "W17", "W13", "W27", "W19"];
  B2B_MIX.forEach((pid, idx) => {
    const i = idx + 1;
    const dealer = r() < 0.3 ? dealers[0] : dealers[rint(1, 7)];
    const prod = PRODUCT_MAP[pid];
    const qty = pid === "W14" ? 25 * rint(1, 2) : prod.moq * rint(1, 3);
    const items = [{ productId: pid, qty, price: prod.b2bPrice }];
    const subtotal = qty * prod.b2bPrice;
    const age = rint(1, 400);
    const status = mkStatus(age, false);
    const kind: Order["kind"] = pid === "W14" ? "gift-kit" : prod.category === "Infrastructure" ? "infra" : "standard";
    orders.push({
      id: `ORD-B2B-${2000 + i}`, channel: "B2B", dealerId: dealer.id, items, kind,
      kitCount: kind === "gift-kit" ? qty : undefined, kitItems: kind === "gift-kit" ? ["W01", "W19", "W04"] : undefined,
      logo: kind === "gift-kit" ? `${dealer.company} logo` : undefined,
      site: kind === "infra" ? `${pick(["Society compound", "Campus gate", "Park entrance", "School playground"])}, ${dealer.city}` : undefined,
      installDate: kind === "infra" ? ago(age - 20) : undefined,
      subtotal, discount: 0, delivery: kind === "infra" ? 1500 : 0, total: subtotal + (kind === "infra" ? 1500 : 0),
      status, placedAt: ago(age, rint(9, 18)), address: `${dealer.company}, ${dealer.city}`, city: dealer.city,
      payment: dealer.paymentTerms, unitIds: [], treeIds: [],
      awb: status === "Dispatched" || status === "Delivered" ? `DL${rint(100000000, 999999999)}` : undefined,
      courier: status === "Dispatched" || status === "Delivered" ? pick(COURIERS) : undefined,
      gstInvoiceNo: status === "Dispatched" || status === "Delivered" ? `WST/GST/${yy - 2000}/${pad(300 + i, 4)}` : undefined,
    });
  });

  // Trees: exactly one per order (one per kit for B2B gift-kit orders)
  const queue: Record<string, ProductUnit[]> = {};
  for (const u of [...units].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) (queue[u.productId] ??= []).push(u);
  const trees: Tree[] = [];
  let serialN = 401;
  const siteCounter: Record<string, number> = {};
  const allocTree = (order: Order, opts?: { replacementOf?: string; allocatedAt?: string; productId?: string }): Tree => {
    const tier: 149 | 299 = order.channel === "B2B" ? 299 : 149;
    const partnerId = order.channel === "B2C" ? "TP-001" : order.kind === "infra" ? "TP-003" : "TP-002";
    const ps = sites.filter((s) => s.partnerId === partnerId);
    const site = ps[(siteCounter[partnerId] = (siteCounter[partnerId] ?? 0) + 1) % ps.length];
    const allocAt = opts?.allocatedAt ?? NOW.toISOString();
    const checks: GrowthCheck[] = ([["6-month", 180], ["12-month", 365], ["24-month", 730], ["36-month", 1095]] as [CheckStage, number][]).map(([stage, d]) => ({ stage, dueDate: addD(allocAt, d) }));
    const t: Tree = {
      id: `TREE-${STATE_CODE[site.state] ?? "IN"}-${pad(serialN++, 6)}`, orderId: order.id,
      customerId: order.customerId, dealerId: order.dealerId, productUnitId: order.unitIds[0] ?? "", productId: opts?.productId ?? order.items[0].productId,
      partnerId: site.partnerId, siteId: site.id, tier, species: opts?.replacementOf ? SPECIES[0] : site.species[trees.length % site.species.length],
      verification: "Allocated", health: "Healthy", allocatedAt: allocAt, checks, replacementOf: opts?.replacementOf,
    };
    trees.push(t);
    order.treeIds.push(t.id);
    return t;
  };
  for (const o of [...orders].sort((a, b) => a.placedAt.localeCompare(b.placedAt))) {
    for (const line of o.items) {
      const prod = PRODUCT_MAP[line.productId];
      const q = (queue[line.productId] ??= []);
      const take = q.splice(0, prod.serialised ? Math.min(line.qty, o.channel === "B2B" ? 3 : line.qty) : 1);
      if (take.length === 0) { const pb = productionBatches.filter((p) => p.productId === line.productId).at(-1) ?? productionBatches[0]; take.push(mkUnit(line.productId, pb, o.placedAt)); }
      for (const u of take) { u.status = "Sold"; u.orderId = o.id; o.unitIds.push(u.id); }
      if (!prod.serialised) bulkStock[line.productId] = Math.max(0, (bulkStock[line.productId] ?? 0) - line.qty);
    }
    const n = o.kind === "gift-kit" ? (o.kitCount ?? 1) : 1;
    for (let k = 0; k < n; k++) allocTree(o, { allocatedAt: o.placedAt });
    for (const uid2 of o.unitIds) { const u = units.find((x) => x.id === uid2); if (u) u.treeId = o.treeIds[0]; }
  }

  // Verification ladder by age
  const heightAt = (stage: CheckStage) => stage === "6-month" ? rint(60, 100) : stage === "12-month" ? rint(110, 170) : stage === "24-month" ? rint(180, 260) : rint(260, 340);
  for (const t of trees) {
    const age = daysSince(t.allocatedAt);
    const site = sites.find((s) => s.id === t.siteId) ?? sites[0];
    const markPlanted = (v: Verification) => {
      t.verification = v;
      t.plantedDate = addD(t.allocatedAt, rint(3, 12));
      t.photo = TREE_PHOTOS[rint(0, 3)];
      t.gps = { lat: jit(site.lat, 0.02), lng: jit(site.lng, 0.02), accuracy: rint(3, 9) };
      t.officer = pick(OFFICERS);
      t.heightCm = age < 60 ? rint(20, 40) : rint(45, 60);
    };
    if (age < 12) { /* stays Allocated */ }
    else if (age < 30) { if (r() < 0.3) markPlanted("Partner reported"); }
    else if (age < 150) { r() < 0.9 ? markPlanted("Wastree verified") : markPlanted("Partner reported"); }
    else markPlanted(r() < 0.3 ? "Independently audited" : "Wastree verified");
    if (t.plantedDate) for (const c of t.checks) {
      if (new Date(c.dueDate).getTime() < NOW.getTime()) {
        const done = new Date(c.dueDate); done.setDate(done.getDate() + rint(0, 6));
        c.doneDate = done.toISOString(); c.heightCm = heightAt(c.stage); t.heightCm = c.heightCm;
        c.health = r() < 0.9 ? "Healthy" : "Needs care"; c.notes = pick(NOTES); c.photo = TREE_PHOTOS[rint(0, 3)];
        c.verified = t.verification === "Wastree verified" || t.verification === "Independently audited";
      }
    }
  }

  // Specials: rejected uploads, dead trees with replacements, audited set, pending queue
  const orderOf = (t: Tree) => orders.find((o) => o.id === t.orderId) as Order;
  const rejectedReasons = ["GPS outside approved site boundary", "Duplicate photo: image hash matches an earlier upload"];
  let rej = 0;
  for (const t of trees.filter((x) => x.verification === "Wastree verified" && daysSince(x.allocatedAt) > 30 && daysSince(x.allocatedAt) < 90 && orderOf(x).channel === "B2C").slice(0, 2)) {
    t.verification = "Rejected"; t.rejectedReason = rejectedReasons[rej++];
    t.replacedBy = allocTree(orderOf(t), { replacementOf: t.id, allocatedAt: ago(rint(1, 4)), productId: t.productId }).id;
  }
  const deadPool = trees.filter((x) => x.verification === "Wastree verified" && daysSince(x.allocatedAt) > 200 && !x.replacementOf && x.checks[0]?.doneDate && orderOf(x).channel === "B2C").slice(0, 4);
  deadPool.forEach((t, i) => {
    const c6 = t.checks[0];
    c6.health = "Dead"; c6.notes = "Taproot damaged in dry spell, declared dead on field visit"; c6.photo = TREE_PHOTOS[1]; c6.heightCm = 52; c6.verified = true;
    for (const c of t.checks.slice(1)) { c.doneDate = undefined; c.health = undefined; c.heightCm = undefined; c.photo = undefined; c.notes = undefined; c.verified = undefined; }
    t.health = "Dead"; t.heightCm = 52;
    const rep = allocTree(orderOf(t), { replacementOf: t.id, allocatedAt: ago(rint(20, 40)), productId: t.productId });
    t.replacedBy = rep.id;
    if (i < 2) {
      const site = sites.find((s) => s.id === rep.siteId) ?? sites[0];
      rep.verification = "Wastree verified"; rep.plantedDate = ago(15); rep.photo = TREE_PHOTOS[2];
      rep.gps = { lat: jit(site.lat, 0.02), lng: jit(site.lng, 0.02), accuracy: 5 };
      rep.officer = pick(OFFICERS); rep.heightCm = 38;
    }
  });
  let audN = 201;
  for (const t of trees) {
    if (t.verification !== "Independently audited") continue;
    t.auditId = `AUD-${yy}-${pad(audN++, 3)}`; t.auditDate = ago(rint(5, 40));
    for (const c of t.checks) if (c.doneDate) c.verified = true;
  }
  const pend = trees.filter((t) => t.verification === "Partner reported");
  if (pend.length < 3) {
    for (const t of trees.filter((x) => x.verification === "Wastree verified" && daysSince(x.allocatedAt) > 30 && daysSince(x.allocatedAt) < 60).slice(0, 3 - pend.length)) t.verification = "Partner reported";
  }

  // Customer points + dealer credit usage
  for (const c of customers) {
    c.points = orders.filter((o) => o.customerId === c.id && o.status === "Delivered").reduce((s, o) => s + Math.floor(o.total / 100), 0)
      + pickups.filter((p) => p.customerId === c.id).reduce((s, p) => s + (p.pointsAwarded ?? 0), 0);
  }
  customers[0].points += 350;
  for (const d of dealers) {
    d.creditUsed = orders.filter((o) => o.dealerId === d.id && o.payment === "Net 30 credit" && o.status !== "Delivered").reduce((s, o) => s + o.total, 0);
  }

  // RFQs (6, incl. one awaiting admin quote)
  const P = PRODUCT_MAP;
  const rfqs: RFQ[] = [
    { id: `RFQ-${yy}-${pad(101, 4)}`, dealerId: "DLR-003", items: [{ productId: "W07", qty: 20, price: P.W07.b2bPrice }], branding: "Debossed Skyline logo plaque", deliveryCity: "Mumbai", note: "Powai landscape phase 2: 20 benches for the podium garden.", status: "Submitted", createdAt: ago(3) },
    { id: `RFQ-${yy}-${pad(102, 4)}`, dealerId: "DLR-001", items: [{ productId: "W14", qty: 100, price: P.W14.b2bPrice }], branding: "Diwali gift kit: coaster, notebook, keychain with logo + impact card", deliveryCity: "Pune", status: "Quoted", quote: { total: 110400, leadDays: 21, note: "8% slab discount applied. One ₹299 tree per kit (100 trees)." }, createdAt: ago(9) },
    { id: `RFQ-${yy}-${pad(103, 4)}`, dealerId: "DLR-002", items: [{ productId: "W08", qty: 10, price: P.W08.b2bPrice }], branding: "Client logo on the frame", deliveryCity: "Bengaluru", note: "Can you better the lead time to 15 days?", status: "Negotiation", quote: { total: 110000, leadDays: 25, note: "MOQ pricing, installation included." }, createdAt: ago(15) },
    { id: `RFQ-${yy}-${pad(104, 4)}`, dealerId: "DLR-001", items: [{ productId: "W09", qty: 100, price: P.W09.b2bPrice }], branding: "No branding", deliveryCity: "Pune", status: "Accepted", quote: { total: 82800, leadDays: 14, note: "8% slab discount applied; GST extra." }, createdAt: ago(25) },
    { id: `RFQ-${yy}-${pad(105, 4)}`, dealerId: "DLR-006", items: [{ productId: "W17", qty: 100, price: P.W17.b2bPrice }], branding: "From the hotel's own bar bottles", deliveryCity: "Mumbai", status: "Converted to PO", quote: { total: 73600, leadDays: 18, note: "8% slab discount applied." }, createdAt: ago(35), orderId: `ORD-B2B-${2026}` },
    { id: `RFQ-${yy}-${pad(106, 4)}`, dealerId: "DLR-004", items: [{ productId: "W21", qty: 20, price: P.W21.b2bPrice }], branding: "Employee awards with engraved names", deliveryCity: "Mumbai", status: "Accepted", quote: { total: 36000, leadDays: 14, note: "MOQ pricing, GST extra." }, createdAt: ago(18) },
  ];
  const linkedOrder: Order = {
    id: `ORD-B2B-${2026}`, channel: "B2B", dealerId: "DLR-006", kind: "standard",
    items: [{ productId: "W17", qty: 100, price: P.W17.b2bPrice }],
    subtotal: 73600, discount: 0, delivery: 0, total: 73600,
    status: "Delivered", placedAt: ago(28), address: "Aureva Hotels & Resorts, Mumbai", city: "Mumbai",
    payment: "Net 30 credit", unitIds: [], treeIds: [], courier: "BlueDart", awb: `DL${rint(100000000, 999999999)}`,
    gstInvoiceNo: `WST/GST/${yy - 2000}/0341`,
  };
  const lu = (queue.W17 ??= []).shift() ?? mkUnit("W17", productionBatches.find((p) => p.productId === "W17") ?? productionBatches[0], linkedOrder.placedAt);
  lu.status = "Sold"; lu.orderId = linkedOrder.id; linkedOrder.unitIds.push(lu.id);
  orders.push(linkedOrder);
  lu.treeId = allocTree(linkedOrder, { allocatedAt: linkedOrder.placedAt }).id;

  // Bulk-generator clients (10) with monthly service invoices (last 3 months)
  const BC: [string, BulkClient["type"], string, string][] = [
    ["Hiranandani Meadows CHS", "Housing society", "Pokhran Road, Thane", "Thane"], ["Lodha Amara Tower 4 CHS", "Housing society", "Kolshet, Thane", "Thane"],
    ["Vasant Vihar Society", "Housing society", "Vasant Vihar, Thane", "Thane"], ["Lokhandwala Residency CHS", "Housing society", "Andheri West", "Mumbai"],
    ["Sea Breeze CHS", "Housing society", "Lokhandwala, Andheri West", "Mumbai"], ["Marol Heights CHS", "Housing society", "Andheri East", "Mumbai"],
    ["Powai Tech Park", "IT park", "Powai", "Mumbai"], ["The Mill Hotel, Lower Parel", "Hotel", "Lower Parel", "Mumbai"],
    ["Kalyan Public School", "School", "Kalyan West", "Thane"], ["Andheri Business Campus", "Campus", "Andheri East", "Mumbai"],
  ];
  const bulkClients: BulkClient[] = BC.map(([name, type, area, city], i) => ({
    id: `BGC-${pad(i + 1, 3)}`, name, type, area, city, kgPerDay: type === "IT park" ? 180 : type === "Hotel" ? 140 : rint(100, 160),
    monthlyFee: type === "IT park" || type === "Hotel" ? 8000 : type === "School" ? 3000 : rint(4, 6) * 1000, since: ago(rint(100, 300)),
    dealerId: i < 2 ? "DLR-001" : undefined,
  }));
  const serviceInvoices: ServiceInvoice[] = [];
  let invN = 1;
  for (const c of bulkClients) for (let m = 3; m >= 1; m--) {
    const d = new Date(NOW); d.setMonth(d.getMonth() - m);
    serviceInvoices.push({
      id: `SVC-${yy}-${pad(invN, 4)}`, clientId: c.id, month: d.toLocaleString("en-IN", { month: "short", year: "numeric" }),
      amount: c.monthlyFee, kgCollected: Math.round(c.kgPerDay * 30 * 0.4), status: m === 1 && invN % 3 === 0 ? "Due" : "Paid", handoverId: `HO-${yy}-${pad(invN, 4)}`,
    });
    invN++;
  }

  // Artisan partners (2) with job-work orders and AQL results
  const artisans: Artisan[] = [
    { id: "ART-001", name: "Dharavi Weavers Collective", craft: "Handloom weaving of LDPE/MLP strips", location: "Dharavi, Mumbai", members: 18 },
    { id: "ART-002", name: "Kalyan Shivankam SHG", craft: "Patchwork, rag rugs and pet beds", location: "Kalyan, Thane", members: 12 },
  ];
  const jobWorks: JobWork[] = [
    { id: `JW-${yy}-0101`, artisanId: "ART-001", productId: "W15", qty: 60, issuedAt: ago(40), status: "Inspected", aql: "Pass", defects: 1, sampled: 13 },
    { id: `JW-${yy}-0102`, artisanId: "ART-002", productId: "W24", qty: 80, issuedAt: ago(30), status: "Inspected", aql: "Pass", defects: 2, sampled: 13 },
    { id: `JW-${yy}-0103`, artisanId: "ART-002", productId: "W25", qty: 50, issuedAt: ago(20), status: "Inspected", aql: "Fail", defects: 5, sampled: 8 },
    { id: `JW-${yy}-0104`, artisanId: "ART-001", productId: "W15", qty: 40, issuedAt: ago(6), status: "Received" },
    { id: `JW-${yy}-0105`, artisanId: "ART-002", productId: "W26", qty: 30, issuedAt: ago(3), status: "Issued" },
  ];

  const schemes: SchemeTrack[] = SCHEMES.tracker.map((t) => ({ id: t.id, status: t.status as SchemeTrack["status"], amountLakh: t.amountLakh, nextAction: t.nextAction, updatedAt: ago(rint(3, 30)) }));
  const applications: PartnerApplication[] = [
    { id: "APP-001", type: "Kabadi Point", name: "Sai Scrap Centre", area: "Dombivli", details: "PET, HDPE, cardboard; about 1,800 kg/month; NAMASTE: Not started", date: ago(2), status: "New" },
    { id: "APP-002", type: "Artisan", name: "Thane Mahila Udyog SHG", area: "Thane", details: "Tailoring unit, 9 members", date: ago(5), status: "New" },
    { id: "APP-003", type: "Bulk generator", name: "Rustomjee Urbania CHS", area: "Thane", details: "Housing society, about 150 kg/day", date: ago(4), status: "New" },
    { id: "APP-004", type: "Supplier", name: "Western E-Recyclers (fictional)", area: "Taloja", details: "De-hazarded keycaps, registered recycler", date: ago(12), status: "Approved" },
    { id: "APP-005", type: "Tree partner", name: "Sahyadri Green Trust (fictional)", area: "Pune", details: "Per-tree geo-tagged planting", date: ago(20), status: "Declined" },
  ];

  // Payouts
  const payouts: Payout[] = [];
  let payN = 1;
  for (let w = 7; w >= 1; w--) payouts.push({ id: `PAY-${pad(payN++, 3)}`, partnerId: "PKP-001", type: "UPI payout", amount: rint(1100, 2200), date: ago(w * 7, 18), status: "Paid", ref: `UPI/502${rint(10, 99)}0${w}` });
  payouts.push({ id: `PAY-${pad(payN++, 3)}`, partnerId: "PKP-001", type: "Bonus", amount: 250, date: ago(9, 18), status: "Paid", ref: "Quality bonus: 5 clean lots in a row" });
  const lastCompleted = pickups.find((p) => p.partnerId === "PKP-001" && p.status === "Completed");
  payouts.push({ id: `PAY-${pad(payN++, 3)}`, partnerId: "PKP-001", type: "Pickup earnings", amount: lastCompleted?.earnings ?? 283, date: ago(1, 15), status: "Pending", ref: `From ${lastCompleted?.id ?? "PK"}` });
  for (let w = 6; w >= 1; w--) payouts.push({ id: `PAY-${pad(payN++, 3)}`, partnerId: "TP-001", type: "Tree fee", amount: 149 * rint(8, 20), date: ago(w * 7, 11), status: "Paid", ref: `INV-TP-001-${pad(7 - w, 2)}` });

  const notifs: Notif[] = [
    { id: "N1", role: "admin", title: "Planting uploads awaiting verification", body: `${trees.filter((t) => t.verification === "Partner reported").length} trees need review in the Verification Queue.`, date: ago(0, 8), read: false },
    { id: "N2", role: "admin", title: "New RFQ needs a quote", body: `Skyline Realty requested 20 benches (RFQ-${yy}-0101).`, date: ago(0, 9), read: false },
    { id: "N3", role: "admin", title: "3 new partner applications", body: "A Kabadi Point, an artisan SHG and a housing society applied. Review in Partner Applications.", date: ago(1, 17), read: false },
    { id: "N4", role: "pickup", title: "4 pickups assigned for today", body: "First slot 10 AM – 12 PM: Priya Sharma, Andheri West.", date: ago(0, 7), read: false },
    { id: "N5", role: "warehouse", title: "Handovers awaiting intake", body: "Completed pickups are ready for hub weigh-verification.", date: ago(0, 8), read: false },
    { id: "N6", role: "treepartner", title: "New trees allocated", body: "Freshly funded trees have been added to your planting assignments.", date: ago(0, 9), read: false },
    { id: "N7", role: "dealer", title: "Quote ready for your RFQ", body: `RFQ-${yy}-0102 (Diwali gift kits) has been quoted.`, date: ago(1, 12), read: false },
    { id: "N8", role: "customer", title: "Growth check due", body: "A 6-month growth check is due on one of your trees this month.", date: ago(2, 10), read: false },
  ];

  return {
    v: 4, session: { role: null, email: null }, settings: { roleSwitcher: true },
    customers, dealers, pickupPartners, treePartners, sites,
    pickups, wasteBatches, productionBatches, units, orders, rfqs, trees,
    payouts, notifs, cart: [], wishlist: ["W22", "W18"], bulkStock, rateCard,
    bulkClients, serviceInvoices, suppliers, supplierInvoices, artisans, jobWorks, schemes, applications, researchEdits: {},
  };
}

export { HUB };
export type { TreeHealth };
