import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { DEMO_USERS, PASSWORD } from "@/data/constants";
import { RATE_ROWS, catRate, gradeFor } from "@/data/ratecard";
import { PRODUCT_MAP, restoreProductBaseline } from "@/data/products";
import { buildSeed, STATE_CODE } from "@/data/seed";
import type {
  AppState, CheckStage, GrowthCheck, InboundSource, Order, OrderItem, PartnerApplication, PickupRequest,
  Product, ProductUnit, RFQ, Role, SchemeStatus, Tree, TreeHealth, WasteCatKey,
} from "@/data/types";

const KEY = "wastree_demo_state_v1";
const STATE_VERSION = 4;

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && parsed.v === STATE_VERSION) return parsed;
    }
  } catch { /* corrupted storage, reseed below */ }
  return buildSeed();
}

function nextNum(ids: string[], match: (id: string) => boolean): number {
  let max = 0;
  for (const id of ids) {
    if (!match(id)) continue;
    const n = parseInt(id.split("-").pop() ?? "0", 10);
    if (!isNaN(n) && n > max) max = n;
  }
  return max + 1;
}

function addDaysIso(d0: string, days: number): string {
  const d = new Date(d0); d.setDate(d.getDate() + days); return d.toISOString();
}

function pushNotif(d: AppState, role: Role, title: string, body: string) {
  d.notifs.unshift({ id: `N${Date.now() % 100000}-${Math.floor(Math.random() * 999)}`, role, title, body, date: new Date().toISOString(), read: false });
  d.notifs = d.notifs.slice(0, 60);
}

/** Create (or pop) an in-stock serialised unit of a product and mark it sold against an order. */
function takeUnit(d: AppState, productId: string, orderId: string): ProductUnit {
  let unit = d.units.find((u) => u.productId === productId && u.status === "In stock");
  if (!unit) {
    const pb = d.productionBatches.filter((p) => p.productId === productId).at(-1);
    const pickupIds = d.wasteBatches.filter((b) => pb?.inputBatchIds.includes(b.id)).flatMap((b) => b.sourcePickupIds);
    unit = {
      id: `WT-PRD-${pad(nextNum(d.units.map((u) => u.id), () => true), 6)}`,
      productId, productionBatchId: pb?.id ?? "PB-ADHOC",
      wasteBatchIds: pb?.inputBatchIds ?? [], pickupIds: pickupIds.slice(0, 4),
      status: "In stock", createdAt: new Date().toISOString(),
    };
    d.units.unshift(unit);
  }
  unit.status = "Sold"; unit.orderId = orderId;
  return unit;
}

function pad(n: number, w: number) { return String(n).padStart(w, "0"); }

/** Allocate one tree for an order (one per kit for B2B gift-kit orders). */
function allocTree(d: AppState, order: Order, opts?: { replacementOf?: string; allocatedAt?: string; productId?: string }): Tree {
  const partnerId = order.channel === "B2C" ? "TP-001" : order.kind === "infra" ? "TP-003" : "TP-002";
  const ps = d.sites.filter((x) => x.partnerId === partnerId);
  const site = ps[d.trees.length % Math.max(1, ps.length)] ?? d.sites[0];
  const serial = Math.max(401, nextNum(d.trees.map((t) => t.id), () => true));
  const nowIso = new Date().toISOString();
  const checks: GrowthCheck[] = ([["6-month", 180], ["12-month", 365], ["24-month", 730], ["36-month", 1095]] as [CheckStage, number][])
    .map(([stage, days]) => ({ stage, dueDate: addDaysIso(nowIso, days) }));
  const tree: Tree = {
    id: `TREE-${STATE_CODE[site.state] ?? "IN"}-${pad(serial, 6)}`,
    orderId: order.id, customerId: order.customerId, dealerId: order.dealerId,
    productUnitId: order.unitIds[0] ?? "", productId: opts?.productId ?? order.items[0]?.productId ?? "",
    partnerId: site.partnerId, siteId: site.id, tier: order.channel === "B2B" ? 299 : 149,
    species: opts?.replacementOf ? "Neem" : site.species[d.trees.length % site.species.length],
    verification: "Allocated", health: "Healthy",
    allocatedAt: opts?.allocatedAt ?? nowIso, checks,
    replacementOf: opts?.replacementOf,
  };
  d.trees.push(tree);
  order.treeIds.push(tree.id);
  return tree;
}

/** Take units for every order line, then allocate the order's tree(s) and link units to the first tree. */
function fulfil(d: AppState, order: Order, maxUnitsPerLine = 999) {
  for (const line of order.items) {
    const prod = PRODUCT_MAP[line.productId];
    if (prod.serialised) {
      for (let k = 0; k < Math.min(line.qty, maxUnitsPerLine); k++) { const u = takeUnit(d, line.productId, order.id); order.unitIds.push(u.id); }
    } else {
      d.bulkStock[line.productId] = Math.max(0, (d.bulkStock[line.productId] ?? 0) - line.qty);
      const u = takeUnit(d, line.productId, order.id); order.unitIds.push(u.id);
    }
  }
  const n = order.kind === "gift-kit" ? Math.max(1, order.kitCount ?? 1) : 1;
  for (let k = 0; k < n; k++) allocTree(d, order);
  for (const id of order.unitIds) { const u = d.units.find((x) => x.id === id); if (u) u.treeId = order.treeIds[0]; }
}

export interface WastreeStore {
  s: AppState;
  me: { role: Role; name: string; email: string; city: string } | null;
  login(email: string, password: string): { ok: boolean; role?: Role };
  loginAs(role: Role): void;
  logout(): void;
  switchRole(role: Role): void;
  addToCart(productId: string, qty?: number): void;
  setCartQty(productId: string, qty: number): void;
  removeFromCart(productId: string): void;
  toggleWishlist(productId: string): void;
  placeOrder(opts: { address: string; city: string; slot: string; payment: string; pointsRedeemed?: number }): Order;
  schedulePickup(opts: { name: string; phone: string; address: string; city: string; categories: WasteCatKey[]; slot: string; customerId?: string; dealerId?: string; source?: PickupRequest["source"] }): PickupRequest;
  assignPickup(id: string, partnerId: string): void;
  pickupStep(id: string, status: "Accepted" | "En route" | "Arrived"): void;
  weighPickup(id: string, weights: Partial<Record<WasteCatKey, number>>, contamination?: number): void;
  createLot(opts: { cat: WasteCatKey; kg: number; contamination: number }): PickupRequest;
  createB2BOrder(opts: { kind: "gift-kit" | "infra"; items: { productId: string; qty: number }[]; kitCount?: number; logo?: string; site?: string; installDate?: string }): Order;
  subscribeCollection(opts: { name: string; type: "Housing society" | "IT park" | "Hotel" | "School" | "Campus"; area: string; kgPerDay: number }): string;
  setScheme(id: string, status: SchemeStatus): void;
  submitApplication(a: Omit<PartnerApplication, "id" | "date" | "status">): string;
  setApplicationStatus(id: string, status: PartnerApplication["status"]): void;
  editResearch(refId: string, patch: { status?: "S" | "SS" | "NV"; note?: string }): void;
  createJobWork(artisanId: string, productId: string, qty: number): void;
  inspectJobWork(id: string, defects: number, sampled: number): void;
  recordRecyclerPurchase(supplierId: string, invoiceNo: string, kg: number, cat: WasteCatKey): boolean;
  completePickup(id: string, otp: string, photo: string): boolean;
  dropAtWarehouse(ids: string[]): number;
  createWasteBatch(pickupIds: string[]): string;
  setHubKg(batchId: string, hubKg: number): void;
  advanceBatch(batchId: string): void;
  createProductionBatch(productId: string, inputBatchIds: string[], units: number, officer: string): string;
  completeProduction(pbId: string): void;
  dispatchOrder(orderId: string, courier: string): void;
  markDelivered(orderId: string): void;
  recordPlanting(treeId: string, data: { photo: string; officer: string; gps: { lat: number; lng: number; accuracy: number }; date: string }): void;
  recordCheck(treeId: string, stage: CheckStage, data: { photo: string; heightCm: number; health: TreeHealth; notes: string }): void;
  verifyTree(treeId: string): void;
  rejectTree(treeId: string, reason: string): void;
  auditTree(treeId: string): void;
  createRFQ(items: { productId: string; qty: number }[], branding: string, deliveryCity: string, note: string): RFQ;
  sendQuote(rfqId: string, total: number, leadDays: number, note: string): void;
  rfqNegotiate(rfqId: string, note: string): void;
  acceptRFQ(rfqId: string): void;
  updateProduct(id: string, patch: Partial<Product>): void;
  updateRate(key: string, rate: number): void;
  markNotifsRead(role: Role): void;
  toggleRoleSwitcher(): void;
  resetDemo(): void;
}

const Ctx = createContext<WastreeStore | null>(null);

export function WastreeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState);
  const ref = useRef(state);
  ref.current = state;

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* quota, ignore */ }
  }, [state]);

  function mutate(fn: (d: AppState) => void): AppState {
    const d: AppState = structuredClone(ref.current);
    fn(d);
    ref.current = d;
    setState(d);
    return d;
  }

  const store: WastreeStore = {
    s: state,
    me: (() => {
      const u = DEMO_USERS.find((x) => x.email === state.session.email);
      return u ? { role: u.role, name: u.name, email: u.email, city: u.city } : null;
    })(),

    login(email, password) {
      const u = DEMO_USERS.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
      if (!u || password !== PASSWORD) return { ok: false };
      mutate((d) => { d.session = { role: u.role, email: u.email }; });
      return { ok: true, role: u.role };
    },

    loginAs(role) {
      const u = DEMO_USERS.find((x) => x.role === role);
      if (!u) return;
      mutate((d) => { d.session = { role: u.role, email: u.email }; });
    },

    logout() {
      mutate((d) => { d.session = { role: null, email: null }; });
    },

    switchRole(role) {
      const u = DEMO_USERS.find((x) => x.role === role);
      if (!u) return;
      mutate((d) => { d.session = { role: u.role, email: u.email }; });
    },

    addToCart(productId, qty = 1) {
      mutate((d) => {
        const line = d.cart.find((c) => c.productId === productId);
        if (line) line.qty += qty; else d.cart.push({ productId, qty });
      });
    },

    setCartQty(productId, qty) {
      mutate((d) => {
        const line = d.cart.find((c) => c.productId === productId);
        if (!line) return;
        line.qty = qty;
        if (line.qty <= 0) d.cart = d.cart.filter((c) => c.productId !== productId);
      });
    },

    removeFromCart(productId) {
      mutate((d) => { d.cart = d.cart.filter((c) => c.productId !== productId); });
    },

    toggleWishlist(productId) {
      mutate((d) => {
        d.wishlist = d.wishlist.includes(productId)
          ? d.wishlist.filter((w) => w !== productId)
          : [...d.wishlist, productId];
      });
    },

    placeOrder(opts) {
      const s = ref.current;
      const cust = s.customers.find((c) => c.email === s.session.email);
      if (!cust || s.cart.length === 0) throw new Error("Cart is empty");
      const out: { o: Order | null } = { o: null };
      mutate((d) => {
        const items: OrderItem[] = d.cart.map((ci) => ({ productId: ci.productId, qty: ci.qty, price: PRODUCT_MAP[ci.productId].b2cPrice }));
        const subtotal = items.reduce((sum, l) => sum + l.price * l.qty, 0);
        const discount = Math.min(opts.pointsRedeemed ?? 0, Math.floor(subtotal * 0.3), cust.points);
        const delivery = subtotal >= 1499 ? 0 : 49;
        const total = subtotal - discount + delivery;
        const n = nextNum(d.orders.map((o) => o.id), (id) => id.startsWith("ORD-B2C-"));
        const order: Order = {
          id: `ORD-B2C-${n}`, channel: "B2C", customerId: cust.id, items,
          subtotal, discount, delivery, total, status: "Placed",
          placedAt: new Date().toISOString(), address: opts.address, city: opts.city, slot: opts.slot,
          payment: opts.payment, unitIds: [], treeIds: [],
          pointsRedeemed: discount > 0 ? discount : undefined,
        };
        fulfil(d, order);
        const c = d.customers.find((x) => x.id === cust.id);
        if (c) c.points = Math.max(0, c.points - discount) + Math.floor(total / 100);
        d.cart = [];
        d.orders.push(order);
        pushNotif(d, "customer", "Order placed, tree allocated", `${order.id}: this order plants 1 tree (${order.treeIds[0] ?? ""}), planted and monitored for three years.`);
        pushNotif(d, "admin", "New B2C order", `${order.id} from ${cust.name} (${cust.city}), ₹${total.toLocaleString("en-IN")}.`);
        out.o = order;
      });
      return out.o as Order;
    },

    schedulePickup(opts) {
      const out: { o: PickupRequest | null } = { o: null };
      mutate((d) => {
        const c = opts.city;
        const n = nextNum(d.pickups.map((p) => p.id), (id) => id.startsWith("PK-"));
        const p: PickupRequest = {
          id: `PK-${new Date().getFullYear()}-${String(n).padStart(4, "0")}`,
          source: opts.source ?? "Household", customerId: opts.customerId, dealerId: opts.dealerId,
          name: opts.name, phone: opts.phone, address: opts.address, city: c,
          lat: 19.076 + (Math.random() - 0.5) * 0.06, lng: 72.8777 + (Math.random() - 0.5) * 0.06,
          categories: opts.categories, slot: opts.slot,
          scheduledFor: new Date(Date.now() + 86400000).toISOString(),
          createdAt: new Date().toISOString(), status: "Requested",
        };
        d.pickups.unshift(p);
        pushNotif(d, "admin", "New pickup request", `${p.id} from ${p.name} (${p.city}), assign a pickup partner.`);
        out.o = p;
      });
      return out.o as PickupRequest;
    },

    assignPickup(id, partnerId) {
      mutate((d) => {
        const p = d.pickups.find((x) => x.id === id);
        if (!p) return;
        p.partnerId = partnerId; p.status = "Assigned";
        const partner = d.pickupPartners.find((x) => x.id === partnerId);
        pushNotif(d, "pickup", "Pickup assigned", `${p.id}, ${p.name}, ${p.city}. Slot ${p.slot}.`);
        void partner;
      });
    },

    pickupStep(id, status) {
      mutate((d) => { const p = d.pickups.find((x) => x.id === id); if (p) p.status = status; });
    },

    weighPickup(id, weights, contamination = 2) {
      mutate((d) => {
        const p = d.pickups.find((x) => x.id === id);
        if (!p) return;
        p.weights = weights; p.status = "Weighed"; p.contamination = contamination; p.grade = gradeFor(contamination);
        const base = Object.entries(weights).reduce((s, [k, kg]) => s + (kg ?? 0) * catRate(d.rateCard, k as WasteCatKey), 0);
        p.qualityBonus = p.grade === "Accepted" ? 25 : 0;
        p.earnings = p.grade === "Rejected" ? 0 : Math.round(base * (p.grade === "Discounted" ? 1 - contamination / 100 : 1) + p.qualityBonus);
        p.lotTag = `LOT-${p.id.slice(3)}`;
      });
    },

    createLot({ cat, kg, contamination }) {
      const out: { p: PickupRequest | null } = { p: null };
      mutate((d) => {
        const partner = d.pickupPartners.find((x) => x.id === "PKP-001") ?? d.pickupPartners[0];
        const n = nextNum(d.pickups.map((x) => x.id), (id) => id.startsWith("PK-"));
        const id = `PK-${new Date().getFullYear()}-${pad(n, 4)}`;
        const grade = gradeFor(contamination);
        const bonus = grade === "Accepted" ? 25 : 0;
        const base = kg * catRate(d.rateCard, cat);
        const earnings = grade === "Rejected" ? 0 : Math.round(base * (grade === "Discounted" ? 1 - contamination / 100 : 1) + bonus);
        const p: PickupRequest = {
          id, source: "Kabadi Point", name: partner.name, phone: partner.phone, address: `${partner.area}, ${partner.city}`, city: partner.city,
          lat: 19.13, lng: 72.83, categories: [cat], slot: "Walk-in lot", scheduledFor: new Date().toISOString(), createdAt: new Date().toISOString(),
          partnerId: partner.id, status: grade === "Rejected" ? "Weighed" : "Completed", weights: { [cat]: kg }, contamination, grade,
          lotTag: `LOT-${id.slice(3)}`, qualityBonus: bonus, earnings, paidUpi: grade !== "Rejected",
        };
        d.pickups.unshift(p);
        if (grade !== "Rejected") {
          d.payouts.unshift({ id: `PAY-${pad(nextNum(d.payouts.map((x) => x.id), () => true), 3)}`, partnerId: partner.id, type: "UPI payout", amount: earnings, date: new Date().toISOString(), status: "Paid", ref: `Same-day UPI to ${partner.upi} for ${p.lotTag}` });
          pushNotif(d, "warehouse", "Clean lot ready", `${p.lotTag}: ${kg} kg ${cat} from ${partner.name}, grade ${grade}.`);
        }
        out.p = p;
      });
      return out.p as PickupRequest;
    },

    completePickup(id, otp, photo) {
      if (!/^\d{4}$/.test(otp)) return false;
      mutate((d) => {
        const p = d.pickups.find((x) => x.id === id);
        if (!p) return;
        p.status = "Completed"; p.photo = photo; p.paidUpi = true;
        const partner = d.pickupPartners.find((x) => x.id === p.partnerId);
        if (partner && (p.earnings ?? 0) > 0) d.payouts.unshift({ id: `PAY-${pad(nextNum(d.payouts.map((x) => x.id), () => true), 3)}`, partnerId: partner.id, type: "UPI payout", amount: p.earnings ?? 0, date: new Date().toISOString(), status: "Paid", ref: `Same-day UPI to ${partner.upi} for ${p.lotTag ?? p.id}` });
        const cust = d.customers.find((c) => c.id === p.customerId);
        if (cust) {
          p.pointsAwarded = Math.max(10, Math.floor((p.earnings ?? 100) / 5));
          cust.points += p.pointsAwarded;
          pushNotif(d, "customer", "Reward points earned", `${p.pointsAwarded} points credited for your ${p.categories.join(", ")} pickup (${p.id}).`);
        }
        pushNotif(d, "warehouse", "Pickup completed", `${p.id} completed by partner, awaiting hub drop-off.`);
      });
      return true;
    },

    dropAtWarehouse(ids) {
      let count = 0;
      mutate((d) => {
        for (const id of ids) {
          const p = d.pickups.find((x) => x.id === id);
          if (p && p.status === "Completed") { p.status = "Dropped at hub"; count++; }
        }
        if (count) pushNotif(d, "warehouse", "Handover at hub", `${count} pickup(s) dropped by partner, verify intake weight and create waste batch.`);
      });
      return count;
    },

    createWasteBatch(pickupIds) {
      let id = "";
      mutate((d) => {
        const src = d.pickups.filter((p) => pickupIds.includes(p.id));
        if (src.length === 0) return;
        const mix: Partial<Record<WasteCatKey, number>> = {};
        let partnerKg = 0;
        for (const p of src) for (const [k, v] of Object.entries(p.weights ?? {})) {
          mix[k as WasteCatKey] = (mix[k as WasteCatKey] ?? 0) + (v ?? 0); partnerKg += v ?? 0;
        }
        const n = nextNum(d.wasteBatches.map((b) => b.id), () => true);
        const batchId = `WB-${new Date().getFullYear()}-${String(n).padStart(4, "0")}`;
        d.wasteBatches.unshift({
          id: batchId, intakeDate: new Date().toISOString(), sourcePickupIds: src.map((p) => p.id),
          mix, partnerKg: Math.round(partnerKg * 10) / 10, hubKg: Math.round(partnerKg * 0.97 * 10) / 10,
          status: "Received", inboundSource: (src.some((p) => p.source === "Bulk generator") ? "Bulk generator" : src.some((p) => p.source === "Kabadi Point") ? "Kabadi Point" : "Collective") as InboundSource,
          contamination: Math.round(src.reduce((n, p) => n + (p.contamination ?? 3), 0) / src.length),
          sortYield: Math.max(70, 94 - Math.round(src.reduce((n, p) => n + (p.contamination ?? 3), 0) / src.length)),
          residueKg: Math.round(partnerKg * 0.06 * 10) / 10, residueRevenue: Math.round(partnerKg * 0.06 * 6),
        });
        for (const p of src) p.wasteBatchId = batchId;
        id = batchId;
      });
      return id;
    },

    setHubKg(batchId, hubKg) {
      mutate((d) => { const b = d.wasteBatches.find((x) => x.id === batchId); if (b) b.hubKg = hubKg; });
    },

    advanceBatch(batchId) {
      mutate((d) => {
        const b = d.wasteBatches.find((x) => x.id === batchId);
        if (!b) return;
        b.status = b.status === "Received" ? "Sorted" : b.status === "Sorted" ? "Cleaned" : "Ready for production";
      });
    },

    createProductionBatch(productId, inputBatchIds, units, officer) {
      let id = "";
      mutate((d) => {
        const n = nextNum(d.productionBatches.map((b) => b.id), () => true);
        id = `PB-${new Date().getFullYear()}-${String(n).padStart(4, "0")}`;
        d.productionBatches.unshift({
          id, productId, inputBatchIds, units, startedAt: new Date().toISOString(),
          status: "In production", officer,
        });
        for (const b of d.wasteBatches) if (inputBatchIds.includes(b.id)) b.productionBatchId = id;
        pushNotif(d, "admin", "Production batch started", `${id}: ${units} × ${PRODUCT_MAP[productId].name}.`);
      });
      return id;
    },

    completeProduction(pbId) {
      mutate((d) => {
        const pb = d.productionBatches.find((x) => x.id === pbId);
        if (!pb || pb.status !== "In production") return;
        pb.status = "Completed"; pb.completedAt = new Date().toISOString();
        const prod = PRODUCT_MAP[pb.productId];
        const sample = prod.serialised ? pb.units : 5;
        for (let k = 0; k < sample; k++) {
          const pickupIds = d.wasteBatches.filter((b) => pb.inputBatchIds.includes(b.id)).flatMap((b) => b.sourcePickupIds);
          d.units.unshift({
            id: `WT-PRD-${pad(nextNum(d.units.map((u) => u.id), () => true), 6)}`,
            productId: pb.productId, productionBatchId: pb.id, wasteBatchIds: pb.inputBatchIds,
            pickupIds: Array.from(new Set(pickupIds)).slice(0, 4),
            status: "In stock", createdAt: pb.completedAt,
          });
        }
        if (!prod.serialised) d.bulkStock[pb.productId] = (d.bulkStock[pb.productId] ?? 0) + pb.units;
        pushNotif(d, "warehouse", "Production completed", `${pb.id}: ${pb.units} units of ${prod.name} produced and serialised.`);
      });
    },

    dispatchOrder(orderId, courier) {
      mutate((d) => {
        const o = d.orders.find((x) => x.id === orderId);
        if (!o) return;
        o.courier = courier;
        o.awb = `${courier.slice(0, 2).toUpperCase()}${Math.floor(100000000 + Math.random() * 899999999)}`;
        if (o.channel === "B2C") {
          o.status = "Shipped";
          pushNotif(d, "customer", "Order shipped", `${o.id} shipped via ${courier}, AWB ${o.awb}.`);
        } else {
          o.status = "Dispatched";
          if (!o.gstInvoiceNo) o.gstInvoiceNo = `WST/GST/${String(new Date().getFullYear()).slice(2)}/${String(300 + d.orders.filter((x) => x.gstInvoiceNo).length).padStart(4, "0")}`;
          pushNotif(d, "dealer", "PO dispatched", `${o.id} dispatched via ${courier}, AWB ${o.awb}. GST invoice available.`);
        }
      });
    },

    markDelivered(orderId) {
      mutate((d) => {
        const o = d.orders.find((x) => x.id === orderId);
        if (!o) return;
        o.status = "Delivered";
        if (o.channel === "B2C" && o.customerId) {
          const cust = d.customers.find((c) => c.id === o.customerId);
          if (cust) cust.points += Math.floor(o.total / 100);
          pushNotif(d, "customer", "Order delivered", `${o.id} delivered, thanks for feeding a forest.`);
        }
      });
    },

    recordPlanting(treeId, data) {
      mutate((d) => {
        const t = d.trees.find((x) => x.id === treeId);
        if (!t) return;
        t.verification = "Partner reported";
        t.plantedDate = data.date; t.photo = data.photo; t.officer = data.officer; t.gps = data.gps;
        t.heightCm = 25;
        pushNotif(d, "admin", "Planting upload awaiting verification", `${t.id}, ${t.species}, planted ${data.officer ? `by ${data.officer}` : ""}. Review GPS + photo in the Verification Queue.`);
      });
    },

    recordCheck(treeId, stage, data) {
      mutate((d) => {
        const t = d.trees.find((x) => x.id === treeId);
        if (!t) return;
        const c = t.checks.find((x) => x.stage === stage);
        if (c) {
          c.doneDate = new Date().toISOString(); c.photo = data.photo; c.heightCm = data.heightCm;
          c.health = data.health; c.notes = data.notes;
          c.verified = t.verification === "Wastree verified" || t.verification === "Independently audited";
        }
        t.heightCm = data.heightCm;
        if (data.health === "Dead" && !t.replacedBy) {
          t.health = "Dead";
          const order = d.orders.find((o) => o.id === t.orderId);
          if (order) {
            const rep = allocTree(d, order, { replacementOf: t.id, productId: t.productId });
            t.replacedBy = rep.id;
            pushNotif(d, "treepartner", "Replacement task created", `${rep.id} allocated to replace ${t.id}, same customer link.`);
            pushNotif(d, "customer", "Replacement tree allocated", `Your tree ${t.id} did not survive. A replacement (${rep.id}) has been allocated to you at no cost.`);
          }
        } else if (data.health !== "Dead") {
          t.health = data.health;
        }
        pushNotif(d, "admin", "Growth check recorded", `${t.id}, ${stage} check: ${data.health}, ${data.heightCm} cm.`);
      });
    },

    verifyTree(treeId) {
      mutate((d) => {
        const t = d.trees.find((x) => x.id === treeId);
        if (!t) return;
        t.verification = "Wastree verified";
        for (const c of t.checks) if (c.doneDate) c.verified = true;
        pushNotif(d, "customer", "Tree verified", `Your tree ${t.id} has been verified by Wastree, photo and GPS approved.`);
        pushNotif(d, "treepartner", "Planting approved", `${t.id} approved. Payout of ₹${d.treePartners.find((p) => p.id === t.partnerId)?.feePlanting ?? 149} scheduled.`);
      });
    },

    rejectTree(treeId, reason) {
      mutate((d) => {
        const t = d.trees.find((x) => x.id === treeId);
        if (!t) return;
        t.verification = "Rejected"; t.rejectedReason = reason;
        const order = d.orders.find((o) => o.id === t.orderId);
        if (order) {
          const rep = allocTree(d, order, { replacementOf: t.id, productId: t.productId });
          t.replacedBy = rep.id;
          pushNotif(d, "treepartner", "Upload rejected, replant", `${t.id} rejected (${reason}). Replacement ${rep.id} allocated.`);
        }
      });
    },

    auditTree(treeId) {
      mutate((d) => {
        const t = d.trees.find((x) => x.id === treeId);
        if (!t) return;
        t.verification = "Independently audited";
        t.auditId = `AUD-${new Date().getFullYear()}-${String(nextNum(d.trees.map((x) => x.auditId ?? ""), (id) => id.startsWith("AUD-"))).padStart(3, "0")}`;
        t.auditDate = new Date().toISOString();
        for (const c of t.checks) c.verified = true;
      });
    },

    createRFQ(items, branding, deliveryCity, note) {
      const out: { o: RFQ | null } = { o: null };
      mutate((d) => {
        const dealer = d.dealers.find((x) => x.email === d.session.email);
        if (!dealer) return;
        const n = nextNum(d.rfqs.map((r) => r.id), () => true) + 100;
        const rfq: RFQ = {
          id: `RFQ-${new Date().getFullYear()}-${String(n).padStart(4, "0")}`,
          dealerId: dealer.id,
          items: items.map((it) => ({ productId: it.productId, qty: it.qty, price: PRODUCT_MAP[it.productId].b2bPrice })),
          branding, deliveryCity, note, status: "Submitted", createdAt: new Date().toISOString(),
        };
        d.rfqs.unshift(rfq);
        pushNotif(d, "admin", "New RFQ needs a quote", `${rfq.id} from ${dealer.company}.`);
        out.o = rfq;
      });
      return out.o as RFQ;
    },

    sendQuote(rfqId, total, leadDays, note) {
      mutate((d) => {
        const r = d.rfqs.find((x) => x.id === rfqId);
        if (!r) return;
        r.status = "Quoted"; r.quote = { total, leadDays, note };
        pushNotif(d, "dealer", "Quote ready for your RFQ", `${r.id}: ₹${total.toLocaleString("en-IN")}, lead time ${leadDays} days.`);
      });
    },

    rfqNegotiate(rfqId, note) {
      mutate((d) => {
        const r = d.rfqs.find((x) => x.id === rfqId);
        if (!r) return;
        r.status = "Negotiation";
        if (r.quote) r.quote.note = `${r.quote.note} | Dealer: ${note}`;
        pushNotif(d, "admin", "RFQ in negotiation", `${r.id}: dealer requests better terms, ${note}`);
      });
    },

    acceptRFQ(rfqId) {
      mutate((d) => {
        const r = d.rfqs.find((x) => x.id === rfqId);
        if (!r || !r.quote) return;
        const dealer = d.dealers.find((x) => x.id === r.dealerId);
        if (!dealer) return;
        const n = nextNum(d.orders.map((o) => o.id), (id) => id.startsWith("ORD-B2B-"));
        const items = r.items.map((it) => ({ ...it, price: PRODUCT_MAP[it.productId].b2bPrice }));
        const subtotal = r.quote.total;
        const o: Order = {
          id: `ORD-B2B-${n}`, channel: "B2B", dealerId: dealer.id, items,
          subtotal, discount: 0, delivery: 0, total: subtotal,
          kind: items.some((l) => l.productId === "W14") ? "gift-kit" : items.some((l) => PRODUCT_MAP[l.productId].category === "Infrastructure") ? "infra" : "standard",
          kitCount: items.find((l) => l.productId === "W14")?.qty,
          status: "PO Placed", placedAt: new Date().toISOString(),
          address: `${dealer.company}, ${dealer.city}`, city: r.deliveryCity,
          payment: dealer.paymentTerms, unitIds: [], treeIds: [],
        };
        fulfil(d, o, 3);
        d.orders.push(o);
        r.status = "Converted to PO"; r.orderId = o.id;
        dealer.creditUsed += dealer.paymentTerms === "Net 30 credit" ? o.total : 0;
        pushNotif(d, "admin", "RFQ converted to PO", `${r.id} → ${o.id} (${dealer.company}).`);
        pushNotif(d, "dealer", "PO created", `${o.id} created from ${r.id}. Trees funded: ${o.treeIds.length}.`);
      });
    },

    updateProduct(id, patch) {
      const prod = PRODUCT_MAP[id];
      if (prod) Object.assign(prod, patch);
    },

    updateRate(key, rate) {
      mutate((d) => { d.rateCard[key] = rate; });
    },

    createB2BOrder(opts) {
      const out: { o: Order | null } = { o: null };
      mutate((d) => {
        const dealer = d.dealers.find((x) => x.email === d.session.email) ?? d.dealers[0];
        const n = nextNum(d.orders.map((o) => o.id), (id) => id.startsWith("ORD-B2B-"));
        const items: OrderItem[] = opts.kind === "gift-kit"
          ? [{ productId: "W14", qty: opts.kitCount ?? 25, price: Math.round(opts.items.reduce((s, it) => s + PRODUCT_MAP[it.productId].b2bPrice, 0) * 1.1 + 299) }]
          : opts.items.map((it) => ({ productId: it.productId, qty: it.qty, price: PRODUCT_MAP[it.productId].b2bPrice }));
        const subtotal = items.reduce((s, l) => s + l.price * l.qty, 0);
        const o: Order = {
          id: `ORD-B2B-${n}`, channel: "B2B", dealerId: dealer.id, items, kind: opts.kind,
          kitCount: opts.kind === "gift-kit" ? opts.kitCount : undefined, kitItems: opts.kind === "gift-kit" ? opts.items.map((i) => i.productId) : undefined,
          logo: opts.logo, site: opts.site, installDate: opts.installDate,
          subtotal, discount: 0, delivery: opts.kind === "infra" ? 1500 : 0, total: subtotal + (opts.kind === "infra" ? 1500 : 0),
          status: "PO Placed", placedAt: new Date().toISOString(), address: opts.site ?? `${dealer.company}, ${dealer.city}`, city: dealer.city,
          payment: dealer.paymentTerms, unitIds: [], treeIds: [],
        };
        fulfil(d, o, 3);
        d.orders.push(o);
        pushNotif(d, "admin", opts.kind === "gift-kit" ? "Gift-kit order" : "Infra order", `${o.id} from ${dealer.company}: ₹${o.total.toLocaleString("en-IN")}, ${o.treeIds.length} tree(s) allocated.`);
        out.o = o;
      });
      return out.o as Order;
    },

    subscribeCollection(opts) {
      let id = "";
      mutate((d) => {
        const dealer = d.dealers.find((x) => x.email === d.session.email);
        id = `BGC-${pad(nextNum(d.bulkClients.map((c) => c.id), () => true), 3)}`;
        const fee = opts.kgPerDay >= 150 ? 8000 : opts.kgPerDay >= 100 ? 5000 : 3000;
        d.bulkClients.unshift({ id, name: opts.name, type: opts.type, area: opts.area, city: "Mumbai", kgPerDay: opts.kgPerDay, monthlyFee: fee, since: new Date().toISOString(), dealerId: dealer?.id });
        const n = nextNum(d.serviceInvoices.map((x) => x.id), () => true);
        d.serviceInvoices.unshift({ id: `SVC-${new Date().getFullYear()}-${pad(n, 4)}`, clientId: id, month: new Date().toLocaleString("en-IN", { month: "short", year: "numeric" }), amount: fee, kgCollected: 0, status: "Due", handoverId: `HO-${new Date().getFullYear()}-${pad(n, 4)}` });
        pushNotif(d, "admin", "New Collection Services client", `${opts.name} (${opts.type}) subscribed at ₹${fee.toLocaleString("en-IN")}/month.`);
      });
      return id;
    },

    setScheme(id, status) {
      mutate((d) => { const x = d.schemes.find((s0) => s0.id === id); if (x) { x.status = status; x.updatedAt = new Date().toISOString(); } });
    },

    submitApplication(a) {
      let id = "";
      mutate((d) => {
        id = `APP-${pad(nextNum(d.applications.map((x) => x.id), () => true), 3)}`;
        d.applications.unshift({ ...a, id, date: new Date().toISOString(), status: "New" });
        pushNotif(d, "admin", `New ${a.type} application`, `${a.name} (${a.area}). Review in Partner Applications.`);
      });
      return id;
    },

    setApplicationStatus(id, status) {
      mutate((d) => { const x = d.applications.find((a) => a.id === id); if (x) x.status = status; });
    },

    editResearch(refId, patch) {
      mutate((d) => { d.researchEdits[refId] = { ...d.researchEdits[refId], ...patch, lastChecked: new Date().toISOString() }; });
    },

    createJobWork(artisanId, productId, qty) {
      mutate((d) => {
        const n = nextNum(d.jobWorks.map((j) => j.id), () => true);
        d.jobWorks.unshift({ id: `JW-${new Date().getFullYear()}-${pad(n, 4)}`, artisanId, productId, qty, issuedAt: new Date().toISOString(), status: "Issued" });
      });
    },

    inspectJobWork(id, defects, sampled) {
      mutate((d) => {
        const j = d.jobWorks.find((x) => x.id === id);
        if (!j) return;
        j.status = "Inspected"; j.defects = defects; j.sampled = sampled; j.aql = defects / Math.max(1, sampled) <= 0.15 ? "Pass" : "Fail";
      });
    },

    recordRecyclerPurchase(supplierId, invoiceNo, kg, cat) {
      if (!invoiceNo.trim()) return false;
      mutate((d) => {
        const n = nextNum(d.wasteBatches.map((b) => b.id), () => true);
        d.supplierInvoices.unshift({ id: `SINV-${pad(nextNum(d.supplierInvoices.map((x) => x.id), () => true), 3)}`, supplierId, invoiceNo, date: new Date().toISOString(), material: cat === "EWASTE" ? "De-hazarded e-waste parts" : "rPET fabric", kg, amount: kg * (cat === "EWASTE" ? 220 : 180) });
        d.wasteBatches.unshift({
          id: `WB-${new Date().getFullYear()}-${pad(n, 4)}`, intakeDate: new Date().toISOString(), sourcePickupIds: [], mix: { [cat]: kg },
          partnerKg: kg, hubKg: kg, status: "Ready for production", inboundSource: "Registered recycler purchase",
          contamination: 0, sortYield: 100, residueKg: 0, residueRevenue: 0, recyclerInvoice: invoiceNo, supplierId,
        });
      });
      return true;
    },

    markNotifsRead(role) {
      mutate((d) => { for (const n of d.notifs) if (n.role === role) n.read = true; });
    },

    toggleRoleSwitcher() {
      mutate((d) => { d.settings.roleSwitcher = !d.settings.roleSwitcher; });
    },

    resetDemo() {
      try { localStorage.removeItem(KEY); } catch { /* ignore */ }
      restoreProductBaseline();
      const fresh = buildSeed();
      fresh.session = ref.current.session;
      ref.current = fresh;
      setState(fresh);
    },
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useWastree(): WastreeStore {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useWastree must be used inside WastreeProvider");
  return ctx;
}

export const RATE_KEYS = RATE_ROWS.map((r) => r.key);
