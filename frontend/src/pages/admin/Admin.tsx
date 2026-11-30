import { useState } from "react";
import { Link } from "react-router-dom";
import { unitEcon } from "@/lib/economics";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CheckCircle2, Download, Presentation, IndianRupee, Recycle, RotateCcw, ShieldCheck, ShoppingBag, Trees, Truck, Users, XCircle } from "lucide-react";
import { toast } from "sonner";
import { RATE_ROWS } from "@/data/ratecard";
import { useWastree } from "@/store/store";
import { PRODUCTS, PRODUCT_MAP } from "@/data/products";
import { CITIES, WASTE_CATS, WASTE_CAT_MAP } from "@/data/constants";
import type { RFQ, Tree } from "@/data/types";
import { metrics, monthly, catRows, CHART } from "@/lib/metrics";
import { fmtDate, fmtDateTime, inr, inrCompact, inNumber, kg } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PageTitle, Toggle } from "@/components/common/Bits";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { VerificationBadge } from "@/components/common/VerificationBadge";
import { IdLink } from "@/components/common/IdLink";
import { Img } from "@/components/common/Img";
import { MapViewer } from "@/components/maps/MapViewer";
import Track from "@/pages/public/Track";
import { slabPrice } from "@/pages/dealer/Dealer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const card = "rounded-2xl border border-forest/10 bg-white p-4 shadow-warm";

export function AdminOverview() {
  const { s } = useWastree();
  const m = metrics(s);
  const rows = monthly(s);
  const cats = catRows(m.byCat);
  const cost = s.orders.reduce((n, o) => n + o.items.reduce((a, l) => a + l.qty * PRODUCT_MAP[l.productId].b2bPrice * 0.62, 0), 0);
  const margin = ((m.b2c + m.b2b - cost) / Math.max(1, m.b2c + m.b2b)) * 100;
  const cityMarkers = CITIES.map((c) => ({ lat: c.lat, lng: c.lng, label: c.city, sub: `${s.pickups.filter((p) => p.city === c.city).length} pickups • ${s.orders.filter((o) => o.city === c.city).length} orders`, kind: "pickup" as const }));
  return (
    <div>
      <PageTitle title="Control tower" sub="Live KPIs derived from every record in the platform." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Waste collected" value={`${inNumber(m.wasteKg)} kg`} estimated icon={Recycle} />
        <StatCard label="Active collection partners" value={s.pickupPartners.filter((p) => p.kyc === "Verified").length} icon={Truck} />
        <StatCard label="Products produced" value={inNumber(s.productionBatches.filter((p) => p.status === "Completed").reduce((n, p) => n + p.units, 0))} />
        <StatCard label="Gross margin (est.)" value={`${margin.toFixed(1)}%`} estimated tone="leaf" />
        <StatCard label="B2C revenue" value={inrCompact(m.b2c)} icon={ShoppingBag} tone="forest" testid="admin-b2c-revenue" />
        <StatCard label="B2B revenue" value={inrCompact(m.b2b)} icon={IndianRupee} tone="terracotta" />
        <StatCard label="Trees allocated / planted" value={`${m.allocated} / ${m.planted}`} icon={Trees} />
        <StatCard label="Verified / surviving" value={`${m.verified} / ${m.surviving}`} tone="leaf" testid="admin-trees-verified" />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className={card}><p className="mb-2 font-bold text-forest">Revenue by month, B2C vs B2B</p><ResponsiveContainer width="100%" height={230}><AreaChart data={rows}><CartesianGrid stroke={CHART.grid} vertical={false} /><XAxis dataKey="m" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => inrCompact(v)} /><Tooltip formatter={(v: number) => inr(v)} /><Legend wrapperStyle={{ fontSize: 11 }} /><Area dataKey="b2c" name="B2C" stackId="1" stroke={CHART.forest} fill={CHART.forest} fillOpacity={0.7} /><Area dataKey="b2b" name="B2B" stackId="1" stroke={CHART.terracotta} fill={CHART.terracotta} fillOpacity={0.6} /></AreaChart></ResponsiveContainer></div>
        <div className={card}><p className="mb-2 font-bold text-forest">Waste collected by category (kg)</p><ResponsiveContainer width="100%" height={230}><BarChart data={cats}><CartesianGrid stroke={CHART.grid} vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="kg" fill={CHART.leaf} radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
      </div>
      <div className="mt-4"><p className="mb-2 font-bold text-forest">City-wise activity</p><MapViewer height={280} zoom={5} markers={cityMarkers} /></div>
    </div>
  );
}

export function AdminTrace() { return <Track embedded />; }

export function AdminPickups() {
  const { s, assignPickup } = useWastree();
  const [tab, setTab] = useState("open");
  const list = s.pickups.filter((p) => tab === "open" ? !["Completed", "Dropped at hub"].includes(p.status) : ["Completed", "Dropped at hub"].includes(p.status)).slice(0, 60);
  const sla = (p: (typeof list)[number]) => p.status === "Requested" && Date.now() - new Date(p.createdAt).getTime() > 86400000 ? "Overdue" : "On track";
  return (
    <div>
      <PageTitle title="Pickups" sub={`${s.pickups.length} requests in total.`} />
      <Tabs value={tab} onValueChange={setTab}><TabsList><TabsTrigger value="open" data-testid="admin-pickups-open">Open</TabsTrigger><TabsTrigger value="done" data-testid="admin-pickups-done">Completed</TabsTrigger></TabsList>
        <TabsContent value={tab} className="mt-3 overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm"><table className="w-full text-sm"><thead className="bg-sand-card text-left text-xs uppercase text-forest"><tr><th className="p-3">ID</th><th className="p-3">Customer</th><th className="p-3">Waste</th><th className="p-3">Slot</th><th className="p-3">Partner</th><th className="p-3">Status</th><th className="p-3">SLA</th></tr></thead><tbody>{list.map((p) => <tr key={p.id} className="border-t border-forest/8"><td className="p-3"><IdLink id={p.id} /></td><td className="p-3"><p className="font-semibold">{p.name}</p><p className="text-xs text-muted-foreground">{p.city} • {p.source}</p></td><td className="p-3 text-xs">{p.categories.map((c) => WASTE_CAT_MAP[c].short).join(", ")}</td><td className="p-3 text-xs">{fmtDate(p.scheduledFor)}<br />{p.slot}</td><td className="p-3">{p.status === "Requested" ? <select className="h-8 rounded-lg border border-input bg-white px-1 text-xs" defaultValue="" onChange={(e) => { assignPickup(p.id, e.target.value); toast.success(`${p.id} assigned`); }} data-testid={`assign-${p.id}`}><option value="" disabled>Assign…</option>{s.pickupPartners.filter((x) => x.kyc === "Verified").map((x) => <option key={x.id} value={x.id}>{x.name} ({x.city})</option>)}</select> : <span className="text-xs">{s.pickupPartners.find((x) => x.id === p.partnerId)?.name ?? "-"}</span>}</td><td className="p-3"><StatusBadge status={p.status} /></td><td className="p-3"><span className={cn("text-xs font-bold", sla(p) === "Overdue" ? "text-terracotta" : "text-leaf")}>{sla(p)}</span></td></tr>)}</tbody></table></TabsContent>
      </Tabs>
    </div>
  );
}

export function AdminOrders() {
  const { s, sendQuote } = useWastree();
  const [q, setQ] = useState<RFQ | null>(null);
  const [total, setTotal] = useState(""); const [lead, setLead] = useState("14"); const [note, setNote] = useState("");
  const openQuote = (r: RFQ) => { const t = r.items.reduce((n, it) => n + slabPrice(it.productId, it.qty).unit * it.qty, 0); setTotal(String(Math.round(t))); setNote(`Slab pricing applied; GST extra.${r.items.some((i) => i.productId === "P7") ? " Site delivery included." : ""}`); setQ(r); };
  const dealerName = (id?: string) => s.dealers.find((d) => d.id === id)?.company ?? "-";
  const custName = (id?: string) => s.customers.find((c) => c.id === id)?.name ?? "-";
  return (
    <div>
      <PageTitle title="Orders & RFQs" />
      <Tabs defaultValue="rfq">
        <TabsList><TabsTrigger value="rfq" data-testid="admin-tab-rfq">RFQs ({s.rfqs.filter((r) => r.status === "Submitted" || r.status === "Negotiation").length} need action)</TabsTrigger><TabsTrigger value="b2c" data-testid="admin-tab-b2c">B2C orders</TabsTrigger><TabsTrigger value="b2b" data-testid="admin-tab-b2b">B2B orders</TabsTrigger></TabsList>
        <TabsContent value="rfq" className="mt-3 space-y-2">{s.rfqs.map((r) => <div key={r.id} className={card} data-testid={`admin-rfq-${r.id}`}><div className="flex flex-wrap items-center gap-2"><span className="font-mono text-sm font-bold">{r.id}</span><StatusBadge status={r.status} /><span className="text-sm">{dealerName(r.dealerId)}</span><span className="ml-auto text-xs text-muted-foreground">{fmtDate(r.createdAt)}</span></div><p className="mt-1 text-sm">{r.items.map((it) => `${it.qty.toLocaleString("en-IN")} × ${PRODUCT_MAP[it.productId].name}`).join(", ")} • {r.branding} • {r.deliveryCity}</p>{r.quote && <p className="text-xs text-muted-foreground">Quoted {inr(r.quote.total)} • {r.quote.leadDays} days, {r.quote.note}</p>}{(r.status === "Submitted" || r.status === "Negotiation") && <Button size="sm" className="mt-2 rounded-full bg-forest" onClick={() => openQuote(r)} data-testid={`admin-quote-${r.id}`}>{r.status === "Negotiation" ? "Revise quote" : "Send quote"}</Button>}</div>)}</TabsContent>
        {(["B2C", "B2B"] as const).map((ch) => <TabsContent key={ch} value={ch.toLowerCase()} className="mt-3 overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm"><table className="w-full text-sm"><thead className="bg-sand-card text-left text-xs uppercase text-forest"><tr><th className="p-3">Order</th><th className="p-3">{ch === "B2C" ? "Customer" : "Dealer"}</th><th className="p-3">Items</th><th className="p-3 text-right">Total</th><th className="p-3">Status</th><th className="p-3">Trees</th></tr></thead><tbody>{s.orders.filter((o) => o.channel === ch).sort((a, b) => b.placedAt.localeCompare(a.placedAt)).slice(0, 50).map((o) => <tr key={o.id} className="border-t border-forest/8"><td className="p-3"><IdLink id={o.id} /><p className="text-[11px] text-muted-foreground">{fmtDate(o.placedAt)}</p></td><td className="p-3 text-xs">{ch === "B2C" ? custName(o.customerId) : dealerName(o.dealerId)}</td><td className="p-3 text-xs">{o.items.map((l) => `${l.qty} × ${PRODUCT_MAP[l.productId].name}`).join(", ")}</td><td className="p-3 text-right font-bold">{inr(o.total)}</td><td className="p-3"><StatusBadge status={o.status} /></td><td className="p-3">{o.treeIds.map((t) => <IdLink key={t} id={t} className="block" />)}</td></tr>)}</tbody></table></TabsContent>)}
      </Tabs>
      <Dialog open={Boolean(q)} onOpenChange={(v) => !v && setQ(null)}><DialogContent data-testid="admin-quote-dialog"><DialogHeader><DialogTitle>Quote {q?.id}</DialogTitle><DialogDescription>{dealerName(q?.dealerId)}, {q?.items.map((it) => `${it.qty} × ${PRODUCT_MAP[it.productId].name}`).join(", ")}</DialogDescription></DialogHeader><div className="grid grid-cols-2 gap-3"><div><Label>Total (₹, excl. GST)</Label><Input type="number" className="mt-1" value={total} onChange={(e) => setTotal(e.target.value)} data-testid="admin-quote-total" /></div><div><Label>Lead time (days)</Label><Input type="number" className="mt-1" value={lead} onChange={(e) => setLead(e.target.value)} data-testid="admin-quote-lead" /></div></div><div><Label>Note</Label><Input className="mt-1" value={note} onChange={(e) => setNote(e.target.value)} /></div><DialogFooter><Button className="bg-forest" data-testid="admin-quote-send" onClick={() => { if (q) { sendQuote(q.id, Number(total) || 0, Number(lead) || 14, note); toast.success(`Quote sent to ${dealerName(q.dealerId)}`); } setQ(null); }}>Send quote</Button></DialogFooter></DialogContent></Dialog>
    </div>
  );
}

export function AdminCatalogue() {
  const { updateProduct } = useWastree();
  const [, force] = useState(0);
  return (
    <div>
      <PageTitle title="Catalogue & pricing" sub="Edit B2C price, B2B price and MOQ. Slabs apply on top of the B2B base." />
      <div className="overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm"><table className="w-full text-sm"><thead className="bg-sand-card text-left text-xs uppercase text-forest"><tr><th className="p-3">Product</th><th className="p-3">B2C ₹</th><th className="p-3">B2B ₹</th><th className="p-3">MOQ</th><th className="p-3">Slabs</th><th className="p-3">Feasibility</th><th className="p-3">Est. GM</th></tr></thead><tbody>{PRODUCTS.map((p) => <tr key={p.id} className="border-t border-forest/8"><td className="p-3"><div className="flex items-center gap-2"><Img src={p.image} alt="" className="h-10 w-10 rounded-lg object-cover" /><span className="font-semibold text-forest">{p.name}</span></div></td>{(["b2cPrice", "b2bPrice", "moq"] as const).map((f) => <td key={f} className="p-3"><Input type="number" className="h-9 w-24" defaultValue={p[f]} onBlur={(e) => { const v = Number(e.target.value); if (v > 0 && v !== p[f]) { updateProduct(p.id, { [f]: v }); force((x) => x + 1); toast.success(`${p.name} updated`); } }} data-testid={`catalogue-${f}-${p.id}`} /></td>)}<td className="p-3 text-xs">{p.slabs.map((s) => `${s.minQty}+: ${s.discount}%`).join(" • ")}</td><td className="p-3 text-xs font-bold" data-testid={`feasibility-${p.id}`}>{p.feasibility}</td><td className="p-3 text-xs">{p.estGrossMargin}</td></tr>)}</tbody></table></div>
    </div>
  );
}

export function AdminIncentives() {
  const { s, updateRate } = useWastree();
  return (
    <div>
      <PageTitle title="Rate Card editor" sub="Wastree buy rate for clean, sorted grades (₹/kg, Estimate). Used for every new lot's earnings." />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={card} data-testid="rate-card-editor">{RATE_ROWS.map((r) => <div key={r.key} className="flex items-center justify-between gap-2 border-t border-forest/8 py-2 first:border-0"><span className="text-sm"><b>{r.material}</b><span className="block text-[11px] text-muted-foreground">Benchmark {r.benchmark} • brief range {r.buy}</span></span>{r.notBought ? <span className="text-xs font-semibold text-terracotta">Not bought</span> : <div className="flex items-center gap-1">₹<Input type="number" className="h-9 w-20" defaultValue={s.rateCard[r.key]} onBlur={(e) => { const v = Number(e.target.value); if (v >= 0 && v !== s.rateCard[r.key]) { updateRate(r.key, v); toast.success(`${r.material} rate set to ₹${v}/kg`); } }} data-testid={`rate-${r.key}`} />/kg</div>}</div>)}</div>
        <div className={card}><p className="mb-2 font-bold text-forest">Bonus rules</p>{[["Quality bonus per Accepted lot (contamination under 5%)", "₹25"], ["Discounted lot (5% to 20%)", "Rate minus contamination %"], ["Rejected lot (above 20%)", "Not bought"], ["Random QC sample", "5% of lots"]].map(([k, v]) => <div key={k} className="flex items-center justify-between border-t border-forest/8 py-2.5 text-sm"><span>{k}</span><Input className="h-9 w-40" defaultValue={v} onBlur={() => toast.success("Bonus rule saved")} /></div>)}</div>
      </div>
    </div>
  );
}

export function AdminTrees() {
  const { s, verifyTree, rejectTree, auditTree } = useWastree();
  const queue = s.trees.filter((t) => t.verification === "Partner reported");
  const rejected = s.trees.filter((t) => t.verification === "Rejected");
  const [rej, setRej] = useState<Tree | null>(null);
  const [reason, setReason] = useState("GPS outside approved site boundary");
  const perf = s.treePartners.map((p) => { const ts = s.trees.filter((t) => t.partnerId === p.id); const planted = ts.filter((t) => t.plantedDate && t.verification !== "Rejected").length; const dead = ts.filter((t) => t.health === "Dead").length; return { p, n: ts.length, planted, verified: ts.filter((t) => t.verification === "Wastree verified" || t.verification === "Independently audited").length, survival: planted ? ((planted - dead) / planted) * 100 : 100, rejected: ts.filter((t) => t.verification === "Rejected").length }; });
  const audits = s.trees.filter((t) => t.auditId).sort((a, b) => (b.auditDate ?? "").localeCompare(a.auditDate ?? "")).slice(0, 12);
  return (
    <div>
      <PageTitle title="Tree programme" sub="Verification queue, partner performance, survival and audits." />
      <Tabs defaultValue="queue">
        <TabsList><TabsTrigger value="queue" data-testid="admin-tab-queue">Verification queue ({queue.length})</TabsTrigger><TabsTrigger value="rejected" data-testid="admin-tab-rejected">Rejected ({rejected.length})</TabsTrigger><TabsTrigger value="perf" data-testid="admin-tab-perf">Partners & sites</TabsTrigger><TabsTrigger value="audit" data-testid="admin-tab-audit">Audits</TabsTrigger></TabsList>
        <TabsContent value="queue" className="mt-3 grid gap-3 md:grid-cols-2">
          {queue.length === 0 && <p className="text-sm text-muted-foreground">Queue is clear.</p>}
          {queue.map((t) => { const site = s.sites.find((x) => x.id === t.siteId); return (
            <div key={t.id} className={cn(card, "flex gap-3")} data-testid={`queue-item-${t.id}`}>
              <Img src={t.photo} alt="Planting upload" className="h-28 w-28 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1 text-xs"><IdLink id={t.id} /><p className="mt-0.5 text-sm font-bold text-forest">{t.species} • {site?.name}</p><p className="text-muted-foreground">{s.treePartners.find((p) => p.id === t.partnerId)?.org} • {t.officer}</p><p className="font-mono">GPS {t.gps?.lat.toFixed(4)}, {t.gps?.lng.toFixed(4)} ±{t.gps?.accuracy}m</p><p className="text-muted-foreground">Planted {fmtDate(t.plantedDate)} • funded by <IdLink id={t.orderId} /></p>
                <div className="mt-2 flex gap-2"><Button size="sm" className="h-8 rounded-full bg-forest" onClick={() => { verifyTree(t.id); toast.success(`${t.id} verified`); }} data-testid={`verify-approve-${t.id}`}><CheckCircle2 size={13} className="mr-1" />Approve</Button><Button size="sm" variant="outline" className="h-8 rounded-full border-red-200 text-red-700" onClick={() => setRej(t)} data-testid={`verify-reject-${t.id}`}><XCircle size={13} className="mr-1" />Reject</Button></div></div>
            </div>); })}
        </TabsContent>
        <TabsContent value="rejected" className="mt-3 space-y-2">{rejected.map((t) => <div key={t.id} className={cn(card, "flex flex-wrap items-center gap-3")}><IdLink id={t.id} /><VerificationBadge status="Rejected" /><span className="text-sm text-red-800">{t.rejectedReason}</span><span className="ml-auto text-xs">Replacement: {s.trees.filter((x) => x.replacementOf === t.id).map((x) => <IdLink key={x.id} id={x.id} />)}</span></div>)}</TabsContent>
        <TabsContent value="perf" className="mt-3 space-y-4">
          <div className="overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm"><table className="w-full text-sm"><thead className="bg-sand-card text-left text-xs uppercase text-forest"><tr><th className="p-3">Partner</th><th className="p-3 text-right">Allocated</th><th className="p-3 text-right">Planted</th><th className="p-3 text-right">Verified</th><th className="p-3 text-right">Rejected</th><th className="p-3 text-right">Survival</th></tr></thead><tbody>{perf.map((r) => <tr key={r.p.id} className="border-t border-forest/8"><td className="p-3 font-semibold">{r.p.org}</td><td className="p-3 text-right">{r.n}</td><td className="p-3 text-right">{r.planted}</td><td className="p-3 text-right">{r.verified}</td><td className="p-3 text-right">{r.rejected}</td><td className="p-3 text-right font-bold text-forest">{r.survival.toFixed(1)}%</td></tr>)}</tbody></table></div>
          <div className="grid gap-3 md:grid-cols-3">{s.sites.map((x) => { const ts = s.trees.filter((t) => t.siteId === x.id); const pl = ts.filter((t) => t.plantedDate).length; const d = ts.filter((t) => t.health === "Dead").length; return <div key={x.id} className={card}><p className="font-bold text-forest">{x.name}</p><p className="text-xs text-muted-foreground">{x.district}, {x.state}</p><p className="mt-1 text-sm">{ts.length} trees • survival <b>{pl ? (((pl - d) / pl) * 100).toFixed(1) : "100.0"}%</b></p></div>; })}</div>
        </TabsContent>
        <TabsContent value="audit" className="mt-3">
          <div className="mb-3 flex flex-wrap gap-2">{s.trees.filter((t) => t.verification === "Wastree verified").slice(0, 3).map((t) => <Button key={t.id} size="sm" variant="outline" className="rounded-full" onClick={() => { auditTree(t.id); toast.success(`${t.id} marked independently audited`); }} data-testid={`audit-${t.id}`}><ShieldCheck size={13} className="mr-1" />Record audit for {t.id}</Button>)}</div>
          <div className="space-y-2">{audits.map((t) => <div key={t.id} className={cn(card, "flex flex-wrap items-center gap-3")}><span className="font-mono text-xs font-bold">{t.auditId}</span><IdLink id={t.id} /><VerificationBadge status={t.verification} /><span className="ml-auto text-xs text-muted-foreground">Field visit {fmtDate(t.auditDate)} • Terra Audit Services LLP</span></div>)}</div>
        </TabsContent>
      </Tabs>
      <Dialog open={Boolean(rej)} onOpenChange={(v) => !v && setRej(null)}><DialogContent><DialogHeader><DialogTitle>Reject {rej?.id}?</DialogTitle><DialogDescription>The upload is rejected and a replacement tree is allocated, keeping the same customer link.</DialogDescription></DialogHeader><div className="grid gap-2">{["GPS outside approved site boundary", "Duplicate photo, image hash matches an earlier upload", "Photo timestamp inconsistent with planting date", "Sapling not visible / photo unclear"].map((r) => <button key={r} onClick={() => setReason(r)} className={cn("rounded-xl border px-3 py-2 text-left text-sm", reason === r ? "border-red-300 bg-red-50 text-red-900" : "border-forest/15")}>{r}</button>)}</div><DialogFooter><Button variant="outline" onClick={() => setRej(null)}>Cancel</Button><Button className="bg-red-700 hover:bg-red-800" data-testid="verify-reject-confirm" onClick={() => { if (rej) { rejectTree(rej.id, reason); toast.success(`${rej.id} rejected, replacement allocated`); } setRej(null); }}>Reject upload</Button></DialogFooter></DialogContent></Dialog>
    </div>
  );
}

export function AdminUsers() {
  const { s } = useWastree();
  const [apps, setApps] = useState([{ n: "EcoServe Collectives", t: "Pickup partner", c: "Navi Mumbai" }, { n: "Sahyadri Vanrai Trust", t: "Plantation partner", c: "Satara, MH" }]);
  return (
    <div>
      <PageTitle title="Users & partners" />
      {apps.length > 0 && <div className={cn(card, "mb-4 border-terracotta/30")}><p className="mb-2 font-bold text-terracotta">Pending partner applications</p>{apps.map((a) => <div key={a.n} className="flex flex-wrap items-center gap-3 border-t border-forest/8 py-2"><div className="flex-1"><p className="font-semibold">{a.n}</p><p className="text-xs text-muted-foreground">{a.t} • {a.c}</p></div><Button size="sm" className="rounded-full bg-forest" onClick={() => { setApps((x) => x.filter((y) => y.n !== a.n)); toast.success(`${a.n} approved`); }} data-testid={`approve-app-${a.n.split(" ")[0].toLowerCase()}`}>Approve</Button><Button size="sm" variant="outline" className="rounded-full" onClick={() => { setApps((x) => x.filter((y) => y.n !== a.n)); toast("Application declined"); }}>Decline</Button></div>)}</div>}
      <Tabs defaultValue="customers"><TabsList><TabsTrigger value="customers">Customers ({s.customers.length})</TabsTrigger><TabsTrigger value="dealers">Dealers ({s.dealers.length})</TabsTrigger><TabsTrigger value="pickup">Pickup partners ({s.pickupPartners.length})</TabsTrigger><TabsTrigger value="tree">Plantation partners ({s.treePartners.length})</TabsTrigger></TabsList>
        <TabsContent value="customers" className="mt-3 overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm"><table className="w-full text-sm"><tbody>{s.customers.map((c) => <tr key={c.id} className="border-t border-forest/8"><td className="p-3 font-mono text-xs">{c.id}</td><td className="p-3 font-semibold">{c.name}</td><td className="p-3 text-xs">{c.city}</td><td className="p-3 text-xs">+91 {c.phone.slice(0, 2)}XXX XXXXX</td><td className="p-3 text-right text-xs">{s.orders.filter((o) => o.customerId === c.id).length} orders • {c.points} pts</td></tr>)}</tbody></table></TabsContent>
        <TabsContent value="dealers" className="mt-3 overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm"><table className="w-full text-sm"><tbody>{s.dealers.map((d) => <tr key={d.id} className="border-t border-forest/8"><td className="p-3 font-semibold">{d.company}</td><td className="p-3 text-xs">{d.type}</td><td className="p-3 text-xs">{d.city}</td><td className="p-3 font-mono text-xs">{d.gstin}</td><td className="p-3 text-right text-xs">{inrCompact(d.creditUsed)} / {inrCompact(d.creditLimit)}</td></tr>)}</tbody></table></TabsContent>
        <TabsContent value="pickup" className="mt-3 overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm"><table className="w-full text-sm"><tbody>{s.pickupPartners.map((p) => <tr key={p.id} className="border-t border-forest/8"><td className="p-3 font-semibold">{p.name}</td><td className="p-3 text-xs">{p.area}, {p.city}</td><td className="p-3 text-xs">{p.vehicle}</td><td className="p-3"><StatusBadge status={p.kyc} /></td><td className="p-3 text-right text-xs">{kg(s.pickups.filter((x) => x.partnerId === p.id).reduce((n, x) => n + Object.values(x.weights ?? {}).reduce((a, b) => a + (b ?? 0), 0), 0))}</td></tr>)}</tbody></table></TabsContent>
        <TabsContent value="tree" className="mt-3 overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm"><table className="w-full text-sm"><tbody>{s.treePartners.map((p) => <tr key={p.id} className="border-t border-forest/8"><td className="p-3 font-semibold">{p.org}</td><td className="p-3 text-xs">{p.contactPerson}</td><td className="p-3 text-xs">{p.email}</td><td className="p-3 text-right text-xs">₹{p.feePlanting} planting • ₹{p.feeCheck} check</td></tr>)}</tbody></table></TabsContent>
      </Tabs>
    </div>
  );
}

export function AdminReports() {
  const { s } = useWastree();
  const m = metrics(s);
  const exp = (n: string) => toast.success(`${n} exported (mock), CSV ready`);
  return (
    <div>
      <PageTitle title="Reports" right={<div className="flex flex-wrap gap-2"><Link to="/business-model"><Button className="rounded-full bg-forest" data-testid="open-business-model-slide"><Presentation size={14} className="mr-1" />Business model slide</Button></Link><Button variant="outline" className="rounded-full" onClick={() => exp("Revenue report")} data-testid="export-revenue"><Download size={14} className="mr-1" />Revenue</Button><Button variant="outline" className="rounded-full" onClick={() => exp("Impact report")} data-testid="export-impact"><Download size={14} className="mr-1" />Impact</Button></div>} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4"><StatCard label="Total revenue" value={inrCompact(m.b2c + m.b2b)} tone="forest" /><StatCard label="B2B share" value={`${((m.b2b / Math.max(1, m.b2b + m.b2c)) * 100).toFixed(1)}%`} /><StatCard label="Waste diverted" value={kg(m.kgDiverted)} estimated /><StatCard label="Trees allocated" value={String(m.allocated)} /></div>
      <div className={cn(card, "mt-4 overflow-x-auto p-0")}><div className="flex items-center justify-between p-4"><p className="font-bold text-forest">Unit economics per product (B2C, estimated)</p><Button size="sm" variant="outline" className="rounded-full" onClick={() => exp("Unit economics")} data-testid="export-unit-economics"><Download size={13} className="mr-1" />Export</Button></div>
        <table className="w-full text-sm"><thead className="bg-sand-card text-left text-xs uppercase text-forest"><tr><th className="p-3">Product</th><th className="p-3 text-right">Waste</th><th className="p-3 text-right">Processing</th><th className="p-3 text-right">Packaging</th><th className="p-3 text-right">Tree</th><th className="p-3 text-right">Logistics</th><th className="p-3 text-right">Price</th><th className="p-3 text-right">Margin</th></tr></thead>
          <tbody>{PRODUCTS.map((p) => { const e = unitEcon(p); return <tr key={p.id} className="border-t border-forest/8"><td className="p-3 font-semibold">{p.name}</td><td className="p-3 text-right">{inr(e.waste)}</td><td className="p-3 text-right">{inr(e.processing)}</td><td className="p-3 text-right">{inr(e.packaging)}</td><td className="p-3 text-right">{inr(e.tree)}</td><td className="p-3 text-right">{inr(e.logistics)}</td><td className="p-3 text-right font-bold">{inr(e.price)}</td><td className={cn("p-3 text-right font-bold", e.margin < 0 ? "text-terracotta" : "text-forest")}>{inr(e.margin)} ({e.marginPct.toFixed(0)}%)</td></tr>; })}</tbody></table>
        <p className="p-4 text-xs text-muted-foreground">Tree cost = ₹120 planting + 3 × ₹30 checks − ₹60 partner subsidy ≈ ₹150. Paver tiles fund one tree per order line (≈ ₹3 per tile at MOQ).</p>
      </div>
    </div>
  );
}

export function AdminSettings() {
  const { s, resetDemo, toggleRoleSwitcher } = useWastree();
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="max-w-2xl">
      <PageTitle title="Settings" />
      <div className={cn(card, "flex items-center justify-between")}><div><p className="font-bold text-forest">Demo role switcher</p><p className="text-xs text-muted-foreground">Show the role switcher pill in the top bar.</p></div><Toggle checked={s.settings.roleSwitcher} onCheckedChange={() => toggleRoleSwitcher()} testid="settings-role-switcher-toggle" ariaLabel="Role switcher" /></div>
      <div className={cn(card, "mt-3 flex items-center justify-between")}><div><p className="font-bold text-forest">Reset demo data</p><p className="text-xs text-muted-foreground">Restores all seed data, orders, trees, pickups and edits made during the demo.</p></div><Button variant="outline" className="rounded-full border-terracotta/40 text-terracotta" onClick={() => setConfirm(true)} data-testid="settings-reset-demo"><RotateCcw size={14} className="mr-1.5" />Reset</Button></div>
      <div className={cn(card, "mt-3 text-xs text-muted-foreground")}><Users size={14} className="mb-1 text-leaf" />Data is stored in this browser (localStorage). Last activity: {fmtDateTime(s.notifs[0]?.date ?? new Date())}. Records: {s.pickups.length} pickups, {s.wasteBatches.length} waste batches, {s.productionBatches.length} production batches, {s.units.length} product units, {s.orders.length} orders, {s.trees.length} trees.</div>
      <Dialog open={confirm} onOpenChange={setConfirm}><DialogContent><DialogHeader><DialogTitle>Reset all demo data?</DialogTitle><DialogDescription>Everything created during this demo will be erased and the original seed restored. You'll stay signed in as Admin.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={() => setConfirm(false)}>Cancel</Button><Button className="bg-terracotta hover:bg-[#B04F2A]" data-testid="settings-reset-confirm" onClick={() => { resetDemo(); setConfirm(false); toast.success("Demo data reset"); }}>Reset demo data</Button></DialogFooter></DialogContent></Dialog>
    </div>
  );
}
