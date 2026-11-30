import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CreditCard, Download, FileText, HardDrive, Plus, Recycle, ShieldCheck, TreeDeciduous, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { useWastree } from "@/store/store";
import { PRODUCTS, PRODUCT_MAP } from "@/data/products";
import { B2B_STATUSES } from "@/data/constants";
import type { Order, RFQ } from "@/data/types";
import { fmtDate, fmtMonth, inr, inrCompact, kg } from "@/lib/format";
import { CHART } from "@/lib/metrics";
import { cn } from "@/lib/utils";
import { EmptyState, EstimatedChip, KV, PageTitle, Progress } from "@/components/common/Bits";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { VerificationBadge } from "@/components/common/VerificationBadge";
import { IdLink } from "@/components/common/IdLink";
import { Img } from "@/components/common/Img";
import { Logo } from "@/components/common/Logo";
import { MapViewer } from "@/components/maps/MapViewer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

function useDealer() {
  const st = useWastree();
  const dealer = st.s.dealers.find((d) => d.email === st.s.session.email) ?? st.s.dealers[0];
  const orders = st.s.orders.filter((o) => o.dealerId === dealer.id).sort((a, b) => b.placedAt.localeCompare(a.placedAt));
  const rfqs = st.s.rfqs.filter((r) => r.dealerId === dealer.id);
  const trees = st.s.trees.filter((t) => t.dealerId === dealer.id);
  return { ...st, dealer, orders, rfqs, trees };
}

export const slabPrice = (pid: string, qty: number) => {
  const p = PRODUCT_MAP[pid];
  const slab = [...p.slabs].reverse().find((x) => qty >= x.minQty);
  return { unit: Math.round(p.b2bPrice * (1 - (slab?.discount ?? 0) / 100) * 100) / 100, discount: slab?.discount ?? 0 };
};

export function DealerDashboard() {
  const { dealer, orders, rfqs, trees } = useDealer();
  const open = orders.filter((o) => o.status !== "Delivered");
  const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setMonth(d.getMonth() - (5 - i), 1); return { m: fmtMonth(d), spend: orders.filter((o) => { const x = new Date(o.placedAt); return x.getMonth() === d.getMonth() && x.getFullYear() === d.getFullYear(); }).reduce((n, o) => n + o.total, 0) }; });
  return (
    <div>
      <PageTitle title={dealer.company} sub={`${dealer.type} • ${dealer.city} • GSTIN ${dealer.gstin}`} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Open orders" value={open.length} icon={FileText} />
        <StatCard label="Quotes awaiting you" value={rfqs.filter((r) => r.status === "Quoted").length} tone="terracotta" testid="dealer-quotes-awaiting" />
        <StatCard label="Credit used" value={inrCompact(dealer.creditUsed)} sub={`of ${inrCompact(dealer.creditLimit)} limit`} icon={CreditCard} right={<Progress value={(dealer.creditUsed / dealer.creditLimit) * 100} className="mt-2" barClass="bg-terracotta" />} />
        <StatCard label="Trees funded" value={trees.length} icon={TreeDeciduous} tone="forest" />
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm"><p className="mb-2 font-bold text-forest">Monthly spend</p><ResponsiveContainer width="100%" height={220}><BarChart data={months}><CartesianGrid stroke={CHART.grid} vertical={false} /><XAxis dataKey="m" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => inrCompact(v)} /><Tooltip formatter={(v: number) => inr(v)} /><Bar dataKey="spend" name="Spend" fill={CHART.terracotta} radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
        <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm"><p className="mb-2 font-bold text-forest">RFQ pipeline</p>{rfqs.length === 0 && <p className="text-sm text-muted-foreground">No RFQs yet.</p>}{rfqs.map((r) => <div key={r.id} className="flex items-center justify-between border-t border-forest/8 py-2 text-sm"><span className="font-mono text-xs font-bold">{r.id}</span><StatusBadge status={r.status} /></div>)}</div>
      </div>
    </div>
  );
}

export function DealerCatalogue() {
  return (
    <div>
      <PageTitle title="B2B catalogue" sub="Dealer pricing, MOQ, tiered slabs, lead times and customisation. Prices exclusive of 18% GST." />
      <div className="grid gap-4 md:grid-cols-2">
        {PRODUCTS.filter((p) => !p.pilot).map((p) => (
          <div key={p.id} className="flex gap-4 rounded-2xl border border-forest/10 bg-white p-4 shadow-warm" data-testid={`b2b-product-${p.id}`}>
            <Img src={p.image} alt={p.name} className="h-28 w-28 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="font-heading text-lg font-bold text-forest">{p.name}</p>
              <p className="text-xs text-muted-foreground">MRP {inr(p.b2cPrice)} • Lead time {p.leadDays + 5} days</p>
              <p className="mt-1 text-xl font-extrabold text-forest">{inr(p.b2bPrice)}<span className="text-xs font-semibold text-muted-foreground"> /unit • MOQ {p.moq}</span></p>
              <div className="mt-2 flex flex-wrap gap-1.5">{p.slabs.map((sl) => <span key={sl.minQty} className="rounded-full border border-forest/15 bg-sand px-2 py-0.5 text-[11px] font-bold">{sl.minQty}+ : {sl.discount ? `${sl.discount}% off → ${inr(slabPrice(p.id, sl.minQty).unit)}` : "base"}</span>)}</div>
              <p className="mt-2 text-[11px] text-muted-foreground"><b className="text-forest">Customise:</b> {p.customisation.join(" • ")}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DealerRFQ() {
  const { rfqs, createRFQ, acceptRFQ, rfqNegotiate, dealer } = useDealer();
  const [items, setItems] = useState<{ productId: string; qty: number }[]>([{ productId: "W07", qty: 10 }]);
  const [branding, setBranding] = useState("No branding");
  const [city, setCity] = useState(dealer.city);
  const [note, setNote] = useState("");
  const [confirm, setConfirm] = useState<RFQ | null>(null);
  const est = items.reduce((n, it) => n + slabPrice(it.productId, it.qty).unit * it.qty, 0);
  const submit = () => {
    const bad = items.find((it) => it.qty < PRODUCT_MAP[it.productId].moq);
    if (bad) { toast.error(`${PRODUCT_MAP[bad.productId].name}: MOQ is ${PRODUCT_MAP[bad.productId].moq}`); return; }
    const r = createRFQ(items, branding, city, note);
    toast.success(`${r.id} submitted, Wastree will quote within 24 hours`);
    setNote("");
  };
  return (
    <div>
      <PageTitle title="Request for Quote" sub="Submitted → Quoted → Negotiation → Accepted → Converted to PO" />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
        <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm">
          <p className="font-bold text-forest">New RFQ</p>
          {items.map((it, i) => <div key={i} className="mt-3 flex gap-2"><select className="h-10 min-w-0 flex-1 rounded-lg border border-input bg-white px-2 text-sm" value={it.productId} onChange={(e) => setItems((x) => x.map((y, j) => (j === i ? { ...y, productId: e.target.value } : y)))} data-testid={`rfq-product-${i}`}>{PRODUCTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select><Input type="number" className="w-24" value={it.qty} onChange={(e) => setItems((x) => x.map((y, j) => (j === i ? { ...y, qty: Number(e.target.value) } : y)))} data-testid={`rfq-qty-${i}`} />{items.length > 1 && <button aria-label="Remove line" onClick={() => setItems((x) => x.filter((_, j) => j !== i))} className="px-1 text-terracotta"><Trash2 size={15} /></button>}</div>)}
          <Button variant="outline" size="sm" className="mt-2 rounded-full" onClick={() => setItems((x) => [...x, { productId: "W14", qty: 25 }])} data-testid="rfq-add-line"><Plus size={13} className="mr-1" />Add product</Button>
          <Label className="mt-3 block">Branding / customisation</Label><Input className="mt-1" value={branding} onChange={(e) => setBranding(e.target.value)} data-testid="rfq-branding-input" />
          <Label className="mt-3 block">Delivery city</Label><Input className="mt-1" value={city} onChange={(e) => setCity(e.target.value)} data-testid="rfq-city-input" />
          <Label className="mt-3 block">Notes</Label><Textarea className="mt-1" value={note} onChange={(e) => setNote(e.target.value)} />
          <p className="mt-3 text-sm">Indicative value (slab pricing): <b className="text-forest">{inr(est)}</b> + GST</p>
          <Button className="mt-3 w-full rounded-full bg-forest" onClick={submit} data-testid="rfq-submit-button">Submit RFQ</Button>
        </div>
        <div className="space-y-3">
          {rfqs.length === 0 && <EmptyState title="No RFQs yet" />}
          {rfqs.map((r) => (
            <div key={r.id} className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm" data-testid={`rfq-card-${r.id}`}>
              <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-sm font-bold text-forest">{r.id}</span><StatusBadge status={r.status} /><span className="ml-auto text-xs text-muted-foreground">{fmtDate(r.createdAt)}</span></div>
              <p className="mt-1 text-sm">{r.items.map((it) => `${it.qty.toLocaleString("en-IN")} × ${PRODUCT_MAP[it.productId].name}`).join(", ")}</p>
              <p className="text-xs text-muted-foreground">{r.branding} • deliver to {r.deliveryCity}</p>
              {r.quote && <div className="mt-2 rounded-xl bg-leaf-soft p-3 text-sm"><p><b className="text-forest">Quote: {inr(r.quote.total)}</b> + GST • lead time {r.quote.leadDays} days</p><p className="text-xs text-muted-foreground">{r.quote.note}</p></div>}
              {(r.status === "Quoted" || r.status === "Negotiation") && r.quote && <div className="mt-3 flex gap-2"><Button size="sm" className="rounded-full bg-forest" onClick={() => setConfirm(r)} data-testid={`rfq-accept-${r.id}`}>Accept quote</Button>{r.status === "Quoted" && <Button size="sm" variant="outline" className="rounded-full" onClick={() => { rfqNegotiate(r.id, "Requesting 5% better price for repeat volume"); toast("Negotiation request sent"); }} data-testid={`rfq-negotiate-${r.id}`}>Negotiate</Button>}</div>}
              {r.orderId && <p className="mt-2 text-xs">PO: <IdLink id={r.orderId} /></p>}
            </div>
          ))}
        </div>
      </div>
      <Dialog open={Boolean(confirm)} onOpenChange={(v) => !v && setConfirm(null)}>
        <DialogContent><DialogHeader><DialogTitle>Accept quote and raise PO?</DialogTitle><DialogDescription>{confirm?.id} for {inr(confirm?.quote?.total ?? 0)} + GST on {dealer.paymentTerms} terms. This converts the RFQ into a purchase order and funds trees for your corporate forest.</DialogDescription></DialogHeader>
          <DialogFooter><Button variant="outline" onClick={() => setConfirm(null)}>Cancel</Button><Button className="bg-forest" data-testid="rfq-confirm-accept" onClick={() => { if (confirm) { acceptRFQ(confirm.id); toast.success(`${confirm.id} accepted, PO created`); } setConfirm(null); }}>Accept & create PO</Button></DialogFooter></DialogContent>
      </Dialog>
    </div>
  );
}

function GstInvoice({ o, onClose }: { o: Order; onClose: () => void }) {
  const { dealer } = useDealer();
  const intra = dealer.state === "Maharashtra";
  const gst = Math.round(o.subtotal * 0.18);
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl" data-testid="gst-invoice">
        <DialogTitle className="sr-only">GST invoice</DialogTitle>
        <div className="print-area bg-white p-2">
          <div className="flex items-start justify-between"><Logo /><div className="text-right text-xs"><p className="font-heading text-xl font-bold text-forest">TAX INVOICE</p><p>{o.gstInvoiceNo ?? `PROFORMA-${o.id}`}</p><p>{fmtDate(o.placedAt)}</p></div></div>
          <div className="mt-4 grid grid-cols-2 gap-4 text-xs"><div><p className="font-bold text-forest">Wastree Upcycling Pvt Ltd</p><p>Bhiwandi Hub, Thane, Maharashtra 421302</p><p>GSTIN 27AACCW4821K1ZQ</p></div><div><p className="font-bold text-forest">Bill to: {dealer.company}</p><p>{dealer.city}, {dealer.state}</p><p>GSTIN {dealer.gstin}</p></div></div>
          <table className="mt-4 w-full text-xs"><thead className="bg-sand-card"><tr><th className="p-2 text-left">Item (HSN)</th><th className="p-2 text-right">Qty</th><th className="p-2 text-right">Rate</th><th className="p-2 text-right">Amount</th></tr></thead><tbody>{o.items.map((l) => <tr key={l.productId} className="border-b border-forest/8"><td className="p-2">{PRODUCT_MAP[l.productId].name} (9403)</td><td className="p-2 text-right">{l.qty}</td><td className="p-2 text-right">{inr(l.price)}</td><td className="p-2 text-right">{inr(l.qty * l.price)}</td></tr>)}</tbody></table>
          <div className="ml-auto mt-3 w-64 text-xs"><KV k="Taxable value" v={inr(o.subtotal)} />{intra ? <><KV k="CGST 9%" v={inr(gst / 2)} /><KV k="SGST 9%" v={inr(gst / 2)} /></> : <KV k="IGST 18%" v={inr(gst)} />}{o.delivery > 0 && <KV k="Freight" v={inr(o.delivery)} />}<KV k="Grand total" v={inr(o.subtotal + gst + o.delivery)} /></div>
          <p className="mt-4 text-[10px] text-muted-foreground">Payment terms: {o.payment}. This order funds {o.treeIds.length} tree(s): {o.treeIds.join(", ")}. Mock invoice for demo purposes.</p>
        </div>
        <DialogFooter className="no-print"><Button className="bg-forest" onClick={() => window.print()}><Download size={14} className="mr-1" />Print / PDF</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DealerOrders() {
  const { orders } = useDealer();
  const [inv, setInv] = useState<Order | null>(null);
  return (
    <div>
      <PageTitle title="Orders & purchase orders" />
      <div className="space-y-3">
        {orders.map((o) => <div key={o.id} className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm" data-testid={`dealer-order-${o.id}`}>
          <div className="flex flex-wrap items-center gap-2"><IdLink id={o.id} /><StatusBadge status={o.status} /><span className="text-xs text-muted-foreground">{fmtDate(o.placedAt)} • {o.payment}</span><span className="ml-auto font-extrabold text-forest">{inr(o.total)}</span></div>
          <p className="mt-1 text-sm">{o.items.map((l) => `${l.qty.toLocaleString("en-IN")} × ${PRODUCT_MAP[l.productId].name}`).join(", ")}</p>
          <div className="mt-2 flex items-center gap-1">{B2B_STATUSES.map((st, i) => <div key={st} className="flex-1"><div className={cn("h-1.5 rounded-full", B2B_STATUSES.indexOf(o.status) >= i ? "bg-leaf" : "bg-forest/10")} /><p className="mt-0.5 text-[9px] font-bold uppercase text-muted-foreground">{st}</p></div>)}</div>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">{o.awb && <span>{o.courier} • AWB {o.awb}</span>}<button className="font-bold text-terracotta hover:underline" onClick={() => setInv(o)} data-testid={`dealer-invoice-${o.id}`}>View GST invoice</button></div>
        </div>)}
      </div>
      {inv && <GstInvoice o={inv} onClose={() => setInv(null)} />}
    </div>
  );
}

export function DealerForest() {
  const { trees, s, dealer, orders } = useDealer();
  const [csr, setCsr] = useState(false);
  const verified = trees.filter((t) => t.verification === "Wastree verified" || t.verification === "Independently audited").length;
  const kgDiv = orders.reduce((n, o) => n + o.items.reduce((m, l) => m + l.qty * PRODUCT_MAP[l.productId].kgDiverted, 0), 0);
  const corpWaste = s.pickups.filter((p) => p.dealerId === dealer.id).reduce((n, p) => n + Object.values(p.weights ?? {}).reduce((a, b) => a + (b ?? 0), 0), 0);
  return (
    <div>
      <PageTitle title="Corporate Forest" sub="Every PO line funds a tree. Track verification and download your CSR / ESG summary." right={<Button className="rounded-full bg-forest" onClick={() => setCsr(true)} data-testid="csr-report-button"><Download size={14} className="mr-1.5" />CSR / ESG report</Button>} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4"><StatCard label="Trees funded" value={trees.length} tone="leaf" /><StatCard label="Verified" value={verified} tone="forest" /><StatCard label="Waste diverted" value={kg(kgDiv)} estimated /><StatCard label="E-waste supplied" value={kg(corpWaste)} /></div>
      <MapViewer className="mt-4" height={240} zoom={7} markers={trees.map((t) => { const site = s.sites.find((x) => x.id === t.siteId)!; return { lat: t.gps?.lat ?? site.lat, lng: t.gps?.lng ?? site.lng, label: t.id, sub: t.verification, kind: "tree" as const }; })} />
      <div className="mt-4 overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm"><table className="w-full text-sm"><thead className="bg-sand-card text-left text-xs uppercase text-forest"><tr><th className="p-3">Tree</th><th className="p-3">Species</th><th className="p-3">Site</th><th className="p-3">Order</th><th className="p-3">Status</th></tr></thead><tbody>{trees.map((t) => <tr key={t.id} className="border-t border-forest/8"><td className="p-3"><IdLink id={t.id} /></td><td className="p-3">{t.species}</td><td className="p-3 text-xs">{s.sites.find((x) => x.id === t.siteId)?.name}</td><td className="p-3"><IdLink id={t.orderId} /></td><td className="p-3"><VerificationBadge status={t.verification} /></td></tr>)}</tbody></table>{trees.length === 0 && <p className="p-4 text-sm text-muted-foreground">No trees yet, accept an RFQ to fund your first.</p>}</div>
      <Dialog open={csr} onOpenChange={setCsr}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl" data-testid="csr-report"><DialogTitle className="sr-only">CSR report</DialogTitle><div className="print-area bg-white p-2"><Logo /><h2 className="mt-4 font-heading text-2xl font-bold text-forest">CSR / ESG Impact Summary, FY {new Date().getFullYear()}</h2><p className="text-sm text-muted-foreground">{dealer.company} • {dealer.city} • GSTIN {dealer.gstin}</p><div className="mt-4 grid grid-cols-2 gap-3 text-sm">{[["Trees funded", trees.length], ["Trees verified (Wastree / audited)", verified], ["Estimated waste diverted", kg(kgDiv)], ["Waste supplied for recycling", kg(corpWaste)], ["Upcycled units procured", orders.reduce((n, o) => n + o.items.reduce((a, l) => a + l.qty, 0), 0).toLocaleString("en-IN")], ["Spend with Wastree", inr(orders.reduce((n, o) => n + o.total, 0))]].map(([k, v]) => <div key={k as string} className="rounded-xl bg-sand p-3"><p className="text-xs text-muted-foreground">{k}</p><p className="text-lg font-extrabold text-forest">{v}</p></div>)}</div><p className="mt-4 flex items-center gap-1 text-xs text-muted-foreground"><EstimatedChip /> Waste-diverted and CO₂ figures are estimates. Tree counts are backed by geo-tagged records; only Wastree-verified and audited trees should be cited as verified in BRSR disclosures.</p></div><DialogFooter className="no-print"><Button className="bg-forest" onClick={() => window.print()}>Print / PDF</Button></DialogFooter></DialogContent></Dialog>
    </div>
  );
}

export function DealerWaste() {
  const { dealer, s, schedulePickup } = useDealer();
  const [cert, setCert] = useState<"data" | "recycle" | null>(null);
  const mine = s.pickups.filter((p) => p.dealerId === dealer.id);
  const ASSETS = [["Laptops (Dell Latitude 5400)", 24], ["Desktop CPUs", 12], ["Monitors (22\")", 18], ["Keyboards & mice", 60], ["Cables & chargers (kg)", 35], ["Server HDDs", 40]];
  return (
    <div>
      <PageTitle title="Sell Your Business Waste" sub="Corporate IT-asset and office-waste pickups with certified data destruction." right={<Button className="rounded-full bg-forest" onClick={() => { const p = schedulePickup({ name: `${dealer.company}, bulk IT pickup`, phone: dealer.phone, address: `${dealer.company}, ${dealer.city}`, city: dealer.city, categories: ["EWASTE", "PAPER"], slot: "10 AM – 12 PM", dealerId: dealer.id, source: "Corporate" }); toast.success(`Bulk pickup ${p.id} raised`); }} data-testid="dealer-bulk-pickup-button"><Recycle size={14} className="mr-1.5" />Raise bulk pickup</Button>} />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm"><p className="mb-2 flex items-center gap-2 font-bold text-forest"><HardDrive size={16} />Declared item list (latest)</p>{ASSETS.map(([k, v]) => <KV key={k as string} k={k as string} v={v as number} />)}<div className="mt-3 flex flex-wrap gap-2"><Button size="sm" variant="outline" className="rounded-full" onClick={() => setCert("data")} data-testid="cert-data-destruction"><ShieldCheck size={13} className="mr-1" />Certificate of Data Destruction</Button><Button size="sm" variant="outline" className="rounded-full" onClick={() => setCert("recycle")} data-testid="cert-recycling"><Recycle size={13} className="mr-1" />Recycling Certificate</Button></div></div>
        <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm"><p className="mb-2 font-bold text-forest">Pickup history</p>{mine.length === 0 && <p className="text-sm text-muted-foreground">No pickups yet.</p>}{mine.map((p) => <div key={p.id} className="flex items-center justify-between border-t border-forest/8 py-2 text-sm"><div><IdLink id={p.id} /><p className="text-xs text-muted-foreground">{fmtDate(p.scheduledFor)} • {kg(Object.values(p.weights ?? {}).reduce((a, b) => a + (b ?? 0), 0))}</p></div><StatusBadge status={p.status} /></div>)}</div>
      </div>
      <Dialog open={Boolean(cert)} onOpenChange={(v) => !v && setCert(null)}><DialogContent className="sm:max-w-xl" data-testid="corporate-certificate"><DialogTitle className="sr-only">Certificate</DialogTitle><div className="print-area rounded-2xl border-2 border-forest p-6 text-center"><Logo /><h2 className="mt-4 font-heading text-2xl font-bold text-forest">{cert === "data" ? "Certificate of Data Destruction" : "Certificate of Recycling"}</h2><p className="mt-2 text-sm">Issued to <b>{dealer.company}</b></p><p className="mt-3 text-sm text-muted-foreground">{cert === "data" ? "40 storage devices (HDD/SSD) were degaussed and physically shredded per NIST 800-88 guidelines. Serial numbers logged under pickup PK-2026-0111." : "100 kg of e-waste was received and channelled to a CPCB-authorised recycler under E-Waste (Management) Rules, 2022."}</p><p className="mt-4 font-mono text-xs">Cert no. WST/{cert === "data" ? "DD" : "RC"}/{new Date().getFullYear()}/0{dealer.id.slice(-2)}7 • {fmtDate(new Date())}</p></div><DialogFooter className="no-print"><Button className="bg-forest" onClick={() => window.print()}>Print / PDF</Button></DialogFooter></DialogContent></Dialog>
    </div>
  );
}

export function DealerTools() {
  const [pid, setPid] = useState("W02"); const [qty, setQty] = useState(250); const [sell, setSell] = useState(PRODUCT_MAP["W02"].b2cPrice);
  const { unit, discount } = slabPrice(pid, qty);
  const margin = sell - unit; const pct = (margin / sell) * 100;
  return (
    <div>
      <PageTitle title="Dealer tools" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm lg:col-span-1"><p className="font-bold text-forest">Resale margin calculator</p><Label className="mt-3 block">Product</Label><select className="mt-1 h-10 w-full rounded-lg border border-input bg-white px-2 text-sm" value={pid} onChange={(e) => { setPid(e.target.value); setSell(PRODUCT_MAP[e.target.value].b2cPrice); }} data-testid="margin-product-select">{PRODUCTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select><Label className="mt-3 block">Quantity</Label><Input type="number" className="mt-1" value={qty} onChange={(e) => setQty(Number(e.target.value))} data-testid="margin-qty-input" /><Label className="mt-3 block">Your selling price (₹)</Label><Input type="number" className="mt-1" value={sell} onChange={(e) => setSell(Number(e.target.value))} data-testid="margin-sell-input" /><div className="mt-4 rounded-xl bg-leaf-soft p-3"><KV k="Your cost / unit" v={`${inr(unit)}${discount ? ` (${discount}% slab)` : ""}`} /><KV k="Margin / unit" v={inr(margin)} /><KV k="Margin %" v={<span data-testid="margin-pct">{pct.toFixed(1)}%</span>} /><KV k="Total margin" v={inr(margin * qty)} /></div></div>
        <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm"><p className="mb-2 font-bold text-forest">Marketing kit</p>{["Product photo pack (hi-res, 48 images)", "Shelf talkers, 'One Sale, One Tree'", "Instagram story templates", "In-store QR tracking standee"].map((x) => <button key={x} onClick={() => toast.success(`${x}, download started (mock)`)} className="flex w-full items-center justify-between border-t border-forest/8 py-2.5 text-left text-sm hover:text-leaf"><span>{x}</span><Download size={14} /></button>)}</div>
        <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm"><p className="mb-2 flex items-center gap-2 font-bold text-forest"><Users size={16} />Team users</p>{[["Rajiv Desai", "Owner • approves POs"], ["Meghna Joshi", "Purchase manager"], ["Faisal Khan", "Store ops • view only"]].map(([n, r]) => <div key={n} className="flex items-center gap-2 border-t border-forest/8 py-2.5"><span className="grid h-8 w-8 place-items-center rounded-full bg-forest text-xs font-bold text-leaf">{n[0]}</span><div><p className="text-sm font-semibold">{n}</p><p className="text-xs text-muted-foreground">{r}</p></div></div>)}<Button size="sm" variant="outline" className="mt-2 rounded-full" onClick={() => toast.success("Invite sent (mock)")}>Invite teammate</Button></div>
      </div>
    </div>
  );
}
