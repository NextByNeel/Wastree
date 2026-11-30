import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { AlertTriangle, Boxes, ChevronRight, Factory, Package, Send, Truck } from "lucide-react";
import { toast } from "sonner";
import { useWastree } from "@/store/store";
import { PRODUCTS, PRODUCT_MAP } from "@/data/products";
import { WASTE_CAT_MAP, WASTE_CATS } from "@/data/constants";
import type { WasteCatKey } from "@/data/types";
import { fmtDate, kg } from "@/lib/format";
import { cn } from "@/lib/utils";
import { EmptyState, PageTitle, Progress } from "@/components/common/Bits";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { IdLink } from "@/components/common/IdLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const kgOf = (w?: Partial<Record<WasteCatKey, number>>) => Object.values(w ?? {}).reduce((a, b) => a + (b ?? 0), 0);
const stockOf = (s: ReturnType<typeof useWastree>["s"], pid: string) => PRODUCT_MAP[pid].serialised ? s.units.filter((u) => u.productId === pid && u.status === "In stock").length : s.bulkStock[pid] ?? 0;

export function WHOverview() {
  const { s } = useWastree();
  const inbound = s.pickups.filter((p) => p.status === "Dropped at hub" && !p.wasteBatchId).length;
  const stockByCat: Record<string, number> = {};
  for (const b of s.wasteBatches.filter((b) => !b.productionBatchId)) for (const [k, v] of Object.entries(b.mix)) stockByCat[k] = (stockByCat[k] ?? 0) + (v ?? 0);
  const low = PRODUCTS.filter((p) => stockOf(s, p.id) < (p.serialised ? 10 : 200));
  const toShip = s.orders.filter((o) => o.status === "Placed" || o.status === "Packed" || o.status === "PO Placed" || o.status === "In production").length;
  return (
    <div>
      <PageTitle title="Bhiwandi Hub" sub="Inbound → sorting → production → inventory → dispatch." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Awaiting intake" value={inbound} icon={Truck} tone="terracotta" />
        <StatCard label="Waste batches open" value={s.wasteBatches.filter((b) => !b.productionBatchId).length} icon={Boxes} />
        <StatCard label="In production" value={s.productionBatches.filter((p) => p.status === "In production").length} icon={Factory} tone="leaf" />
        <StatCard label="Orders to dispatch" value={toShip} icon={Send} tone="forest" />
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm"><p className="mb-2 font-bold text-forest">Raw stock by category (unallocated batches)</p>{WASTE_CATS.map((c) => <div key={c.key} className="mt-2 flex items-center gap-3 text-sm"><span className="w-20 font-semibold">{c.short}</span><Progress value={((stockByCat[c.key] ?? 0) / 300) * 100} barClass="" className="[&>div]:bg-forest" /><span className="w-20 text-right font-bold">{kg(stockByCat[c.key] ?? 0)}</span></div>)}</div>
        <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm"><p className="mb-2 flex items-center gap-2 font-bold text-forest"><AlertTriangle size={16} className="text-terracotta" />Low-stock alerts</p>{low.length === 0 ? <p className="text-sm text-muted-foreground">All finished goods above threshold.</p> : low.map((p) => <div key={p.id} className="flex items-center justify-between border-t border-forest/8 py-2 text-sm"><span>{p.name}</span><span className="font-bold text-terracotta">{stockOf(s, p.id)} left</span></div>)}</div>
      </div>
    </div>
  );
}

export function WHInbound() {
  const { s, createWasteBatch, setHubKg } = useWastree();
  const waiting = s.pickups.filter((p) => p.status === "Dropped at hub" && !p.wasteBatchId);
  const [sel, setSel] = useState<string[]>(waiting.map((p) => p.id));
  const [hub, setHub] = useState("");
  const partnerKg = waiting.filter((p) => sel.includes(p.id)).reduce((n, p) => n + kgOf(p.weights), 0);
  const variance = hub ? ((Number(hub) - partnerKg) / Math.max(1, partnerKg)) * 100 : 0;
  const create = () => {
    if (!sel.length) return;
    const id = createWasteBatch(sel);
    if (hub) setHubKg(id, Number(hub));
    toast.success(`Waste batch ${id} created`);
    setSel([]); setHub("");
  };
  return (
    <div>
      <PageTitle title="Inbound" sub="Verify partner handovers by re-weighing, then create a waste batch." />
      {waiting.length === 0 ? <EmptyState icon={Truck} title="No handovers waiting" body="When a collection partner drops pickups at the hub, they appear here." /> : (
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <div className="space-y-2">{waiting.map((p) => <label key={p.id} className="flex items-center gap-3 rounded-2xl border border-forest/10 bg-white p-3.5 shadow-warm"><Checkbox checked={sel.includes(p.id)} onCheckedChange={(v) => setSel((x) => (v ? [...x, p.id] : x.filter((y) => y !== p.id)))} data-testid={`inbound-select-${p.id}`} /><div className="flex-1"><IdLink id={p.id} /><p className="text-xs text-muted-foreground">{p.name} • {Object.entries(p.weights ?? {}).map(([k, v]) => `${WASTE_CAT_MAP[k as WasteCatKey].short} ${v}kg`).join(", ")}</p></div><span className="font-bold">{kg(kgOf(p.weights))}</span></label>)}</div>
          <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm">
            <p className="font-bold text-forest">Weight verification</p>
            <p className="mt-2 text-sm">Partner-reported: <b>{kg(partnerKg)}</b></p>
            <Label className="mt-3 block">Hub-weighed (kg)</Label>
            <Input type="number" className="mt-1 h-11" value={hub} onChange={(e) => setHub(e.target.value)} placeholder={String(Math.round(partnerKg * 0.97 * 10) / 10)} data-testid="inbound-hub-kg-input" />
            {hub && <p className={cn("mt-2 text-sm font-bold", Math.abs(variance) > 5 ? "text-terracotta" : "text-leaf")} data-testid="inbound-variance">Variance {variance > 0 ? "+" : ""}{variance.toFixed(1)}% {Math.abs(variance) > 5 ? "- flagged for review" : "- within tolerance"}</p>}
            <Button className="mt-4 w-full rounded-full bg-forest" disabled={!sel.length} onClick={create} data-testid="inbound-create-batch">Create waste batch ({sel.length})</Button>
          </div>
        </div>)}
    </div>
  );
}

const BSTAGES = ["Received", "Sorted", "Cleaned", "Ready for production"] as const;

export function WHSorting() {
  const { s, advanceBatch } = useWastree();
  const open = s.wasteBatches.filter((b) => !b.productionBatchId);
  return (
    <div>
      <PageTitle title="Sorting" sub="Move batches through Received → Sorted → Cleaned → Ready for production." />
      <div className="grid gap-3 lg:grid-cols-4">
        {BSTAGES.map((st) => <div key={st} className="rounded-2xl bg-sand-card/70 p-3"><p className="mb-2 text-xs font-bold uppercase tracking-wider text-forest">{st} ({open.filter((b) => b.status === st).length})</p><div className="space-y-2">{open.filter((b) => b.status === st).map((b) => <div key={b.id} className="rounded-xl border border-forest/10 bg-white p-3 shadow-warm" data-testid={`sort-batch-${b.id}`}><IdLink id={b.id} /><p className="text-xs text-muted-foreground">{fmtDate(b.intakeDate)} • {kg(b.hubKg)}</p><p className="mt-1 text-[11px]">{Object.keys(b.mix).map((k) => WASTE_CAT_MAP[k as WasteCatKey].short).join(" · ")}</p>{st !== "Ready for production" && <Button size="sm" variant="outline" className="mt-2 h-8 w-full rounded-full text-xs" onClick={() => { advanceBatch(b.id); toast.success(`${b.id} moved on`); }} data-testid={`sort-advance-${b.id}`}>Advance <ChevronRight size={12} /></Button>}</div>)}</div></div>)}
      </div>
    </div>
  );
}

export function WHProduction() {
  const { s, createProductionBatch, completeProduction } = useWastree();
  const ready = s.wasteBatches.filter((b) => b.status === "Ready for production" && !b.productionBatchId);
  const [pid, setPid] = useState("W02");
  const [inputs, setInputs] = useState<string[]>([]);
  const [units, setUnits] = useState("20");
  const [qr, setQr] = useState<string | null>(null);
  const start = () => {
    if (!inputs.length || !(Number(units) > 0)) { toast.error("Pick input batches and a unit count"); return; }
    const id = createProductionBatch(pid, inputs, Number(units), "Sanjay Verma");
    toast.success(`${id} started`); setInputs([]);
  };
  const qrBatch = s.productionBatches.find((p) => p.id === qr);
  const qrUnits = qrBatch ? s.units.filter((u) => u.productionBatchId === qrBatch.id).slice(0, 12) : [];
  return (
    <div>
      <PageTitle title="Production" sub="Combine ready waste batches into a product run. Completing a run serialises units with QR codes." />
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm">
          <p className="font-bold text-forest">New production batch</p>
          <Label className="mt-3 block">Product</Label>
          <select className="mt-1 h-10 w-full rounded-lg border border-input bg-white px-2 text-sm" value={pid} onChange={(e) => setPid(e.target.value)} data-testid="production-product-select">{PRODUCTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
          <Label className="mt-3 block">Input waste batches (ready)</Label>
          <div className="mt-1 max-h-48 space-y-1.5 overflow-y-auto">{ready.length === 0 && <p className="text-xs text-muted-foreground">No batches ready, advance some in Sorting.</p>}{ready.map((b) => <label key={b.id} className="flex items-center gap-2 rounded-lg border border-forest/10 p-2 text-xs"><Checkbox checked={inputs.includes(b.id)} onCheckedChange={(v) => setInputs((x) => (v ? [...x, b.id] : x.filter((y) => y !== b.id)))} data-testid={`production-input-${b.id}`} /><span className="font-mono font-bold">{b.id}</span><span className="text-muted-foreground">{kg(b.hubKg)} • {Object.keys(b.mix).map((k) => WASTE_CAT_MAP[k as WasteCatKey].short).join("/")}</span></label>)}</div>
          <Label className="mt-3 block">Output units</Label>
          <Input type="number" className="mt-1" value={units} onChange={(e) => setUnits(e.target.value)} data-testid="production-units-input" />
          <Button className="mt-4 w-full rounded-full bg-forest" onClick={start} data-testid="production-start-button">Start production</Button>
        </div>
        <div className="space-y-2">
          {s.productionBatches.slice(0, 12).map((pb) => <div key={pb.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-forest/10 bg-white p-3.5 shadow-warm" data-testid={`pb-row-${pb.id}`}><Factory size={18} className="text-leaf" /><div className="min-w-0 flex-1"><IdLink id={pb.id} /><p className="text-sm font-semibold text-forest">{pb.units} × {PRODUCT_MAP[pb.productId].name}</p><p className="text-xs text-muted-foreground">Inputs: {pb.inputBatchIds.join(", ") || "-"} • started {fmtDate(pb.startedAt)}</p></div><StatusBadge status={pb.status} />{pb.status === "In production" ? <Button size="sm" className="rounded-full bg-leaf text-forest-deep" onClick={() => { completeProduction(pb.id); toast.success(`${pb.id} completed, units serialised`); setQr(pb.id); }} data-testid={`pb-complete-${pb.id}`}>Complete</Button> : <Button size="sm" variant="outline" className="rounded-full" onClick={() => setQr(pb.id)} data-testid={`pb-qr-${pb.id}`}>QR codes</Button>}</div>)}
        </div>
      </div>
      <Dialog open={Boolean(qrBatch)} onOpenChange={(v) => !v && setQr(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl" data-testid="unit-qr-dialog">
          <DialogHeader><DialogTitle className="font-heading text-xl text-forest">Serialised units, {qrBatch?.id}</DialogTitle><DialogDescription>{qrBatch && PRODUCT_MAP[qrBatch.productId].name}. Each QR links to the public trace of that unit and its source batches.</DialogDescription></DialogHeader>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{qrUnits.map((u) => <div key={u.id} className="rounded-xl border border-forest/10 bg-sand p-2 text-center"><QRCodeSVG value={`https://wastree.com/track?id=${u.id}`} size={88} bgColor="#F4EFE6" fgColor="#1F4D3A" className="mx-auto" /><p className="mt-1"><IdLink id={u.id} className="text-[10px]" /></p></div>)}</div>
          {qrUnits.length === 0 && <p className="text-sm text-muted-foreground">Units are generated when the batch is completed.</p>}
          <DialogFooter><Button className="bg-forest" onClick={() => toast.success("Label sheet sent to printer (mock)")}>Print labels</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function WHInventory() {
  const { s } = useWastree();
  return (
    <div>
      <PageTitle title="Finished goods inventory" sub="Stock split between B2C web store and B2B allocation (70 / 30)." />
      <div className="overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm">
        <table className="w-full text-sm"><thead className="bg-sand-card text-left text-xs uppercase tracking-wider text-forest"><tr><th className="p-3">Product</th><th className="p-3">Type</th><th className="p-3 text-right">In stock</th><th className="p-3 text-right">B2C</th><th className="p-3 text-right">B2B</th><th className="p-3">Status</th></tr></thead>
          <tbody>{PRODUCTS.map((p) => { const n = stockOf(s, p.id); const low = n < (p.serialised ? 10 : 200); return <tr key={p.id} className="border-t border-forest/8" data-testid={`inventory-row-${p.id}`}><td className="p-3 font-semibold text-forest">{p.name}</td><td className="p-3 text-xs">{p.serialised ? "Serialised" : "Bulk (counted)"}</td><td className="p-3 text-right font-bold">{n.toLocaleString("en-IN")}</td><td className="p-3 text-right">{Math.round(n * 0.7).toLocaleString("en-IN")}</td><td className="p-3 text-right">{(n - Math.round(n * 0.7)).toLocaleString("en-IN")}</td><td className="p-3">{low ? <span className="inline-flex items-center gap-1 text-xs font-bold text-terracotta"><AlertTriangle size={12} />Low stock</span> : <StatusBadge status="In stock" />}</td></tr>; })}</tbody>
        </table>
      </div>
    </div>
  );
}

export function WHDispatch() {
  const { s, dispatchOrder, markDelivered } = useWastree();
  const [courier, setCourier] = useState("Delhivery");
  const b2c = s.orders.filter((o) => o.channel === "B2C" && o.status !== "Delivered").sort((a, b) => b.placedAt.localeCompare(a.placedAt)).slice(0, 30);
  const b2b = s.orders.filter((o) => o.channel === "B2B" && o.status !== "Delivered").sort((a, b) => b.placedAt.localeCompare(a.placedAt));
  const Row = ({ o }: { o: (typeof b2c)[number] }) => (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-forest/10 bg-white p-3.5 shadow-warm" data-testid={`dispatch-row-${o.id}`}>
      <Package size={18} className="text-leaf" />
      <div className="min-w-0 flex-1"><IdLink id={o.id} /><p className="truncate text-xs text-muted-foreground">{o.items.map((l) => `${l.qty} × ${PRODUCT_MAP[l.productId].name}`).join(", ")} • {o.city}</p>{o.awb && <p className="text-[11px] font-semibold text-forest">{o.courier} • AWB {o.awb}</p>}</div>
      <StatusBadge status={o.status} />
      {o.status === "Shipped" || o.status === "Dispatched" ? <Button size="sm" variant="outline" className="rounded-full" onClick={() => { markDelivered(o.id); toast.success(`${o.id} marked delivered`); }} data-testid={`dispatch-deliver-${o.id}`}>Mark delivered</Button> : <Button size="sm" className="rounded-full bg-forest" onClick={() => { dispatchOrder(o.id, courier); toast.success(`${o.id} shipped via ${courier}`); }} data-testid={`dispatch-ship-${o.id}`}>Pack & ship</Button>}
    </div>
  );
  return (
    <div>
      <PageTitle title="Dispatch" sub="Pack and ship orders, mock courier booking generates an AWB." right={<select className="h-9 rounded-full border border-forest/20 bg-white px-3 text-sm" value={courier} onChange={(e) => setCourier(e.target.value)} data-testid="dispatch-courier-select">{["Delhivery", "BlueDart", "Ekart", "Gati (B2B freight)"].map((c) => <option key={c}>{c}</option>)}</select>} />
      <Tabs defaultValue="b2c"><TabsList><TabsTrigger value="b2c" data-testid="dispatch-tab-b2c">B2C ({b2c.length})</TabsTrigger><TabsTrigger value="b2b" data-testid="dispatch-tab-b2b">B2B ({b2b.length})</TabsTrigger></TabsList>
        <TabsContent value="b2c" className="mt-3 space-y-2">{b2c.map((o) => <Row key={o.id} o={o} />)}</TabsContent>
        <TabsContent value="b2b" className="mt-3 space-y-2">{b2b.map((o) => <Row key={o.id} o={o} />)}</TabsContent>
      </Tabs>
    </div>
  );
}
