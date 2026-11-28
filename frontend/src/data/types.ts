// ─── Wastree domain types ────────────────────────────────────────────────────
// Pure front-end prototype: these interfaces are the single source of truth for
// the mock data layer (no backend models to mirror in this app).

export type Role = "customer" | "dealer" | "pickup" | "warehouse" | "treepartner" | "admin";

export type WasteCatKey =
  | "PET" | "HDPE" | "MLP" | "EWASTE" | "GLASS" | "PAPER" | "METAL" | "TYRES" | "TEXTILES";

export type Verification =
  | "Allocated" | "Partner reported" | "Wastree verified" | "Independently audited" | "Rejected";

export type TreeHealth = "Healthy" | "Needs care" | "Dead";
export type CheckStage = "3-month" | "6-month" | "12-month";

export interface Customer {
  id: string; name: string; phone: string; email: string;
  city: string; state: string; address: string; since: string; points: number;
}

export interface Dealer {
  id: string; company: string; contactPerson: string; phone: string; email: string;
  gstin: string; city: string; state: string; type: string;
  creditLimit: number; creditUsed: number; paymentTerms: string; since: string;
}

export interface PickupPartner {
  id: string; name: string; phone: string; city: string; area: string;
  vehicle: string; kyc: "Verified" | "Pending"; rating: number; joinedAt: string; wallet: number;
}

export interface TreePartner {
  id: string; org: string; contactPerson: string; phone: string; email: string;
  feePlanting: number; feeCheck: number;
}

export interface Site {
  id: string; name: string; partnerId: string; state: string; district: string;
  lat: number; lng: number; capacity: number; species: string[]; photo: string;
}

export type PickupStatus =
  | "Requested" | "Assigned" | "Accepted" | "En route" | "Arrived" | "Weighed" | "Completed" | "Dropped at hub";

export interface PickupRequest {
  id: string; source: "Household" | "Office" | "Corporate" | "Public";
  customerId?: string; dealerId?: string;
  name: string; phone: string; address: string; city: string; lat: number; lng: number;
  categories: WasteCatKey[]; slot: string; scheduledFor: string; createdAt: string;
  partnerId?: string; status: PickupStatus;
  weights?: Partial<Record<WasteCatKey, number>>; hubKg?: number;
  otp?: string; photo?: string; wasteBatchId?: string; earnings?: number; pointsAwarded?: number;
}

export interface WasteBatch {
  id: string; intakeDate: string; sourcePickupIds: string[];
  mix: Partial<Record<WasteCatKey, number>>; partnerKg: number; hubKg: number;
  status: "Received" | "Sorted" | "Cleaned" | "Ready for production"; productionBatchId?: string;
}

export interface ProductionBatch {
  id: string; productId: string; inputBatchIds: string[]; units: number;
  startedAt: string; completedAt?: string; status: "In production" | "Completed"; officer: string;
}

export interface ProductUnit {
  id: string; productId: string; productionBatchId: string; wasteBatchIds: string[]; pickupIds: string[];
  status: "In stock" | "Sold"; orderId?: string; treeId?: string; createdAt: string;
}

export interface OrderItem { productId: string; qty: number; price: number; }

export type B2CStatus = "Placed" | "Packed" | "Shipped" | "Delivered";
export type B2BStatus = "PO Placed" | "In production" | "Dispatched" | "Delivered";

export interface Order {
  id: string; channel: "B2C" | "B2B"; customerId?: string; dealerId?: string;
  items: OrderItem[]; subtotal: number; discount: number; delivery: number; total: number;
  status: B2CStatus | B2BStatus; placedAt: string; address: string; city: string; slot?: string;
  payment: string; awb?: string; courier?: string; gstInvoiceNo?: string;
  unitIds: string[]; treeIds: string[]; pointsRedeemed?: number;
}

export interface RFQ {
  id: string; dealerId: string; items: OrderItem[]; branding: string; deliveryCity: string; note?: string;
  status: "Submitted" | "Quoted" | "Negotiation" | "Accepted" | "Converted to PO";
  quote?: { total: number; leadDays: number; note: string }; orderId?: string; createdAt: string;
}

export interface GrowthCheck {
  stage: CheckStage; dueDate: string; doneDate?: string; photo?: string;
  heightCm?: number; health?: TreeHealth; notes?: string; verified?: boolean;
}

export interface Tree {
  id: string; orderId: string; customerId?: string; dealerId?: string;
  productUnitId: string; productId: string;
  partnerId: string; siteId: string; species: string;
  verification: Verification; health: TreeHealth;
  allocatedAt: string; plantedDate?: string; photo?: string;
  gps?: { lat: number; lng: number; accuracy: number };
  officer?: string; heightCm?: number; checks: GrowthCheck[];
  rejectedReason?: string; replacementOf?: string; replacedBy?: string;
  auditId?: string; auditDate?: string;
}

export interface Payout {
  id: string; partnerId: string; type: "Pickup earnings" | "Bonus" | "UPI payout" | "Tree fee";
  amount: number; date: string; status: "Paid" | "Pending"; ref: string;
}

export interface Notif {
  id: string; role: Role; title: string; body: string; date: string; read: boolean;
}

export interface CartItem { productId: string; qty: number; }

export interface AppState {
  v: number;
  session: { role: Role | null; email: string | null };
  settings: { roleSwitcher: boolean };
  customers: Customer[]; dealers: Dealer[]; pickupPartners: PickupPartner[];
  treePartners: TreePartner[]; sites: Site[];
  pickups: PickupRequest[]; wasteBatches: WasteBatch[]; productionBatches: ProductionBatch[];
  units: ProductUnit[]; orders: Order[]; rfqs: RFQ[]; trees: Tree[];
  payouts: Payout[]; notifs: Notif[];
  cart: CartItem[]; wishlist: string[];
  /** Counted (non-serialised) stock for bulk SKUs — paver tiles, totes, notebooks. */
  bulkStock: Record<string, number>;
  /** Editable per-kg rate card (₹/kg) used for pickup partner earnings. */
  rateCard: Record<string, number>;
}

export interface Product {
  id: string; name: string; category: "Home décor" | "Accessories" | "Tech" | "Stationery" | "Construction";
  wasteSource: string; wasteCats: WasteCatKey[];
  b2cPrice: number; b2bPrice: number; moq: number;
  kgDiverted: number; co2Kg: number; leadDays: number;
  story: string; transformation: { waste: string; sorting: string; processing: string; product: string };
  image: string; serialised: boolean; slabs: { minQty: number; discount: number }[];
  customisation: string[];
}
