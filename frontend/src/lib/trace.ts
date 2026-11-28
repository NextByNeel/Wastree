import type { AppState, Order, PickupRequest, ProductUnit, ProductionBatch, Tree, WasteBatch } from "@/data/types";

export interface TraceChain {
  pickups: PickupRequest[];
  batches: WasteBatch[];
  pbs: ProductionBatch[];
  units: ProductUnit[];
  orders: Order[];
  trees: Tree[];
}

/** Walk every relation from any entity ID to build the full waste→impact chain. */
export function buildChain(s: AppState, id: string): (TraceChain & { root: string }) | null {
  const out: TraceChain = { pickups: [], batches: [], pbs: [], units: [], orders: [], trees: [] };
  const pushOrder = (o?: Order) => { if (o && !out.orders.includes(o)) out.orders.push(o); };
  const pushBatch = (b?: WasteBatch) => { if (b && !out.batches.includes(b)) out.batches.push(b); };
  const pushPb = (p?: ProductionBatch) => { if (p && !out.pbs.includes(p)) out.pbs.push(p); };
  const pushUnit = (u?: ProductUnit) => { if (u && !out.units.includes(u)) out.units.push(u); };
  const pushTree = (t?: Tree) => { if (t && !out.trees.includes(t)) out.trees.push(t); };
  const pushPickup = (p?: PickupRequest) => { if (p && !out.pickups.includes(p)) out.pickups.push(p); };

  // Sibling units of a production batch are only pulled in when tracing forward from waste.
  const fromWaste = id.startsWith("PK-") || id.startsWith("WB-") || id.startsWith("PB-");
  const expandBackward = () => {
    for (const u of [...out.units]) {
      pushPb(s.productionBatches.find((p) => p.id === u.productionBatchId));
      for (const b of u.wasteBatchIds) pushBatch(s.wasteBatches.find((x) => x.id === b));
    }
    for (const b of [...out.batches]) {
      for (const pid of b.sourcePickupIds) pushPickup(s.pickups.find((p) => p.id === pid));
      if (b.productionBatchId) pushPb(s.productionBatches.find((p) => p.id === b.productionBatchId));
    }
    for (const pb of [...out.pbs]) {
      for (const b of pb.inputBatchIds) pushBatch(s.wasteBatches.find((x) => x.id === b));
      if (fromWaste) for (const u of s.units.filter((u) => u.productionBatchId === pb.id)) pushUnit(u);
    }
  };
  const expandForward = () => {
    for (const u of [...out.units]) {
      if (u.orderId) pushOrder(s.orders.find((o) => o.id === u.orderId));
      if (u.treeId) pushTree(s.trees.find((t) => t.id === u.treeId));
    }
    for (const o of [...out.orders]) {
      for (const uid of o.unitIds) pushUnit(s.units.find((u) => u.id === uid));
      for (const tid of o.treeIds) pushTree(s.trees.find((t) => t.id === tid));
    }
    for (const t of [...out.trees]) {
      if (t.orderId) pushOrder(s.orders.find((o) => o.id === t.orderId));
      if (t.productUnitId) pushUnit(s.units.find((u) => u.id === t.productUnitId));
      if (t.replacedBy) pushTree(s.trees.find((x) => x.id === t.replacedBy));
      if (t.replacementOf) pushTree(s.trees.find((x) => x.id === t.replacementOf));
    }
  };

  if (id.startsWith("PK-")) {
    const p = s.pickups.find((x) => x.id === id);
    if (!p) return null;
    pushPickup(p);
    if (p.wasteBatchId) pushBatch(s.wasteBatches.find((b) => b.id === p.wasteBatchId));
    expandBackward(); expandForward();
  } else if (id.startsWith("WB-")) {
    const b = s.wasteBatches.find((x) => x.id === id);
    if (!b) return null;
    pushBatch(b); expandBackward(); expandForward();
  } else if (id.startsWith("PB-")) {
    const pb = s.productionBatches.find((x) => x.id === id);
    if (!pb) return null;
    pushPb(pb); expandBackward(); expandForward();
  } else if (id.startsWith("WT-PRD-")) {
    const u = s.units.find((x) => x.id === id);
    if (!u) return null;
    pushUnit(u); expandBackward(); expandForward();
  } else if (id.startsWith("ORD-")) {
    const o = s.orders.find((x) => x.id === id);
    if (!o) return null;
    pushOrder(o); expandForward(); expandBackward();
  } else if (id.startsWith("TREE-")) {
    const t = s.trees.find((x) => x.id === id);
    if (!t) return null;
    pushTree(t); expandForward(); expandBackward();
  } else {
    return null;
  }
  return { ...out, root: id };
}
