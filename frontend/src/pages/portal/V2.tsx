import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { useWastree } from "@/store/store";
import { WASTE_CAT_MAP } from "@/data/constants";
import { GRADE_SPEC, LOCAL_RATE, catRate, gradeFor } from "@/data/ratecard";
import { PRODUCTS, PRODUCT_MAP } from "@/data/products";
import { REFERENCES } from "@/data/references";
import SCHEMES from "@/data/schemes.json";
import type { SchemeStatus, WasteCatKey } from "@/data/types";
import { fmtDate, inr, inrCompact, kg } from "@/lib/format";
import { metrics } from "@/lib/metrics";
import { cn } from "@/lib/utils";
import { KV, PageTitle } from "@/components/common/Bits";
import { ClaimBadge, STATUS_LABEL } from "@/components/common/Citation";
import { IdLink } from "@/components/common/IdLink";
import { Img } from "@/components/common/Img";
import { StatCard } from "@/components/common/StatCard";
import { RateCardTable } from "@/pages/public/Ecosystem";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const card = "rounded-2xl border border-forest/10 bg-white p-4 shadow-warm";
const th = "p-2.5 text-left text-[11px] font-bold uppercase tracking-wider text-forest";
const td = "p-2.5 align-top";
const chip = (a: boolean) => cn("rounded-full border px-3 py-1.5 text-xs font-bold transition-colors duration-200", a ? "border-forest bg-forest text-sand" : "border-forest/20 bg-white text-forest");
const me = (s: ReturnType<typeof useWastree>["s"]) => s.pickupPartners.find((p) => p.id === "PKP-001") ?? s.pickupPartners[0];

// ── Collection Partner app ──────────────────────────────────────────────
export function PickupLot() {
  const { s, createLot } = useWastree();
  const [cat, setCat] = useState<WasteCatKey>("HDPE");
  const [kgv, setKg] = useState("25");
  const [cont, setCont] = useState("2");
  const [done, setDone] = useState<string | null>(null);
  const lot = s.pickups.find((p) => p.id === done);
  const grade = gradeFor(Number(cont) || 0);
  return (
    <div className="mx-auto max-w-md">
      <PageTitle title="New lot" sub="Weigh a clean, sorted lot at your Kabadi Point. Wastree pays same-day UPI (mock)." />
      {lot ? (
        <div className={cn(card, "text-center")} data-testid="lot-success">
          <p className="font-heading text-xl font-bold text-forest">Lot {lot.lotTag}</p>
          <div className="mx-auto my-3 w-fit rounded-xl bg-white p-2 shadow-warm" data-testid="lot-qr"><QRCodeSVG value={`${window.location.origin}/track?id=${lot.id}`} size={140} /></div>
          <KV k="Grade" v={lot.grade ?? "-"} /><KV k="Weight" v={kg(Object.values(lot.weights ?? {})[0] ?? 0)} /><KV k="Contamination" v={`${lot.contamination}%`} />
          <KV k={lot.paidUpi ? "Paid via UPI (mock)" : "Payout"} v={lot.paidUpi ? inr(lot.earnings ?? 0) : "Not bought (rejected)"} />
          <Button className="mt-4 w-full rounded-full" variant="outline" onClick={() => setDone(null)} data-testid="lot-new">Weigh another lot</Button>
        </div>
      ) : (
        <div className={cn(card, "space-y-3")}>
          <Label>Material</Label>
          <div className="flex flex-wrap gap-2">{(["HDPE", "PET", "PAPER", "MLP", "METAL", "GLASS", "TEXTILES"] as WasteCatKey[]).map((c) => <button key={c} className={chip(cat === c)} onClick={() => setCat(c)} data-testid={`lot-cat-${c.toLowerCase()}`}>{WASTE_CAT_MAP[c].short}</button>)}</div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Weight (kg)</Label><Input className="mt-1 h-12 text-lg" type="number" value={kgv} onChange={(e) => setKg(e.target.value)} data-testid="lot-kg" /></div>
            <div><Label>Contamination %</Label><Input className="mt-1 h-12 text-lg" type="number" value={cont} onChange={(e) => setCont(e.target.value)} data-testid="lot-contamination" /></div>
          </div>
          <p className="text-sm">Grade: <b data-testid="lot-grade" className={grade === "Rejected" ? "text-terracotta" : "text-forest"}>{grade}</b> • Rate ₹{catRate(s.rateCard, cat)}/kg{grade === "Accepted" && " + ₹25 quality bonus"}</p>
          <Button className="h-14 w-full rounded-2xl bg-forest text-base font-bold" data-testid="lot-submit" onClick={() => { const n = Number(kgv); if (!(n > 0)) { toast.error("Enter the weight"); return; } const p = createLot({ cat, kg: n, contamination: Number(cont) || 0 }); setDone(p.id); toast.success(p.grade === "Rejected" ? `${p.lotTag} rejected: contamination above 20%` : `${p.lotTag} accepted, ${inr(p.earnings ?? 0)} paid via UPI`); }}>Create lot + QR tag</Button>
        </div>
      )}
    </div>
  );
}

export function PickupRates() {
  const { s } = useWastree();
  const mine = s.pickups.filter((p) => p.partnerId === me(s).id && p.weights && (p.status === "Completed" || p.status === "Dropped at hub"));
  const wastree = mine.reduce((n, p) => n + (p.earnings ?? 0), 0);
  const local = Math.round(mine.reduce((n, p) => n + Object.entries(p.weights ?? {}).reduce((m, [k, v]) => m + (v ?? 0) * (LOCAL_RATE[k as WasteCatKey] ?? 0), 0), 0));
  return (
    <div>
      <PageTitle title="Rates and grades" sub="Posted Wastree buy rates, the grade spec sheet and what you earn compared with local kabadi rates." />
      <div className={cn(card, "mb-4")} data-testid="earnings-comparison">
        <p className="flex items-center gap-2 font-bold text-forest">Earned with Wastree vs local kabadi rate <ClaimBadge status="Estimate" /></p>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center"><div><p className="text-xl font-extrabold text-forest">{inr(wastree)}</p><p className="text-[11px]">With Wastree</p></div><div><p className="text-xl font-extrabold text-muted-foreground">{inr(local)}</p><p className="text-[11px]">At local kabadi rate</p></div><div><p className="text-xl font-extrabold text-leaf">+{inr(Math.max(0, wastree - local))}</p><p className="text-[11px]">Uplift</p></div></div>
      </div>
      <div className="mb-4 grid gap-3 md:grid-cols-3" data-testid="grade-spec">
        {GRADE_SPEC.map((g) => <div key={g.grade} className={card}><Img src={g.img} alt={g.grade} className="h-28 w-full rounded-xl object-cover" /><p className={cn("mt-2 font-bold", g.grade === "Rejected" ? "text-terracotta" : "text-forest")}>{g.grade}</p><p className="text-xs">{g.rule}</p><p className="mt-1 text-xs font-semibold">{g.effect}</p></div>)}
      </div>
      <RateCardTable />
    </div>
  );
}

export function PickupWelfare() {
  const { s } = useWastree();
  const p = me(s);
  const steps = ["Not started", "Profiled", "ID issued", "PPE received"];
  const at = steps.indexOf(p.namaste);
  return (
    <div className="mx-auto max-w-md">
      <PageTitle title="Welfare" sub={`${p.name} • ${p.type}`} />
      <div className={card} data-testid="namaste-status">
        <p className="font-bold text-forest">NAMASTE enrolment</p>
        <ol className="mt-2 space-y-1.5">{steps.map((st, i) => <li key={st} className={cn("flex items-center gap-2 text-sm", i <= at ? "font-bold text-forest" : "text-muted-foreground")}><span className={cn("h-3 w-3 rounded-full", i <= at ? "bg-leaf" : "bg-forest/15")} />{st}</li>)}</ol>
        <p className="mt-2 text-xs text-muted-foreground">Wastree helps with ID card, PPE and Ayushman Bharat-PMJAY enrolment.</p>
      </div>
      <div className={cn(card, "mt-3")} data-testid="insurance-status"><p className="font-bold text-forest">Group accident insurance</p><p className="text-sm">{p.insurance}</p><p className="text-xs text-muted-foreground">Funded by Wastree Foundation (planned, mock).</p></div>
      <div className={cn(card, "mt-3")}><KV k="Partner type" v={p.type} /><KV k="UPI" v={p.upi} /><KV k="KYC" v={p.kyc} /></div>
    </div>
  );
}

// ── B2B portal ──────────────────────────────────────────────────────────
export function DealerGiftKit() {
  const { createB2BOrder } = useWastree();
  const options = PRODUCTS.filter((p) => p.buyable && !p.b2bOnly && p.b2bPrice < 1000);
  const [sel, setSel] = useState<string[]>(["W01", "W19", "W04"]);
  const [qty, setQty] = useState("25"); const [logo, setLogo] = useState("");
  const perKit = Math.round(sel.reduce((n, id) => n + PRODUCT_MAP[id].b2bPrice, 0) * 1.1 + 299);
  const n = Number(qty) || 0;
  return (
    <div>
      <PageTitle title="Gift-kit builder" sub="Pick 3 to 5 items, add your logo. Each kit plants 1 tracked tree at the ₹299 premium tier." />
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3" data-testid="kit-items">{options.map((p) => { const on = sel.includes(p.id); return <button key={p.id} onClick={() => setSel(on ? sel.filter((x) => x !== p.id) : sel.length < 5 ? [...sel, p.id] : sel)} className={cn(card, "text-left transition-colors duration-200", on && "border-leaf bg-leaf-soft")} data-testid={`kit-item-${p.id}`}><Img src={p.image} alt={p.name} className="h-20 w-full rounded-lg object-cover" /><p className="mt-1 text-xs font-bold text-forest">{p.name}</p><p className="text-[11px]">B2B ₹{p.b2bPriceLabel}</p></button>; })}</div>
        <div className={cn(card, "h-fit space-y-3")} data-testid="kit-quote">
          <p className="font-bold text-forest">{sel.length} items selected {sel.length < 3 && <span className="text-terracotta">(min 3)</span>}</p>
          <div><Label>Kits (MOQ 25)</Label><Input type="number" className="mt-1" value={qty} onChange={(e) => setQty(e.target.value)} data-testid="kit-qty" /></div>
          <div><Label>Logo text / file name</Label><Input className="mt-1" value={logo} onChange={(e) => setLogo(e.target.value)} placeholder="Acme Corp logo.png" data-testid="kit-logo" /></div>
          <KV k="Per kit (incl. box, impact card, ₹299 tree)" v={inr(perKit)} /><KV k="Trees" v={`${n} (1 per kit, ₹299 tier)`} /><KV k="Total" v={inr(perKit * n)} />
          <Button className="w-full rounded-full bg-forest" data-testid="kit-order" onClick={() => { if (sel.length < 3) { toast.error("Pick at least 3 items"); return; } if (n < 25) { toast.error("Minimum 25 kits"); return; } const o = createB2BOrder({ kind: "gift-kit", items: sel.map((productId) => ({ productId, qty: 1 })), kitCount: n, logo: logo || "No logo" }); toast.success(`${o.id} placed: ${o.treeIds.length} trees allocated`); }}>Place gift-kit PO</Button>
        </div>
      </div>
    </div>
  );
}

export function DealerInfra() {
  const { createB2BOrder } = useWastree();
  const infra = PRODUCTS.filter((p) => p.category === "Infrastructure" || p.id === "W13" || p.id === "W10");
  const [pid, setPid] = useState("W07"); const [qty, setQty] = useState("5"); const [site, setSite] = useState(""); const [date, setDate] = useState("");
  const p = PRODUCT_MAP[pid];
  return (
    <div>
      <PageTitle title="Infrastructure order" sub="Benches, SWM-ready bin stations, tree guards, signage. Delivered and installed on site. 1 tree per order." />
      <div className={cn(card, "max-w-xl space-y-3")} data-testid="infra-form">
        <div className="flex flex-wrap gap-2">{infra.map((x) => <button key={x.id} className={chip(pid === x.id)} onClick={() => setPid(x.id)} data-testid={`infra-${x.id}`}>{x.name}</button>)}</div>
        <div className="grid grid-cols-2 gap-3"><div><Label>Quantity (MOQ {p.moq})</Label><Input type="number" className="mt-1" value={qty} onChange={(e) => setQty(e.target.value)} data-testid="infra-qty" /></div><div><Label>Installation date</Label><Input type="date" className="mt-1" value={date} onChange={(e) => setDate(e.target.value)} data-testid="infra-date" /></div></div>
        <div><Label>Delivery site</Label><Input className="mt-1" value={site} onChange={(e) => setSite(e.target.value)} placeholder="Society compound, Thane West" data-testid="infra-site" /></div>
        <KV k="Price" v={`₹${p.b2bPriceLabel} × ${qty} + ₹1,500 installation`} />
        <Button className="w-full rounded-full bg-forest" data-testid="infra-order" onClick={() => { const n = Number(qty) || 0; if (n < p.moq || !site.trim() || !date) { toast.error(`Add site, date and at least ${p.moq} units`); return; } const o = createB2BOrder({ kind: "infra", items: [{ productId: pid, qty: n }], site, installDate: new Date(date).toISOString() }); toast.success(`${o.id} placed, 1 tree allocated`); }}>Place infra PO</Button>
      </div>
    </div>
  );
}

export function DealerServices() {
  const { s, subscribeCollection } = useWastree();
  const dealer = s.dealers.find((d) => d.email === s.session.email) ?? s.dealers[0];
  const clients = s.bulkClients.filter((c) => c.dealerId === dealer.id);
  const [name, setName] = useState(""); const [area, setArea] = useState(""); const [kgd, setKgd] = useState("120");
  const [type, setType] = useState<"Housing society" | "Campus" | "IT park" | "Hotel" | "School">("Housing society");
  return (
    <div>
      <PageTitle title="Collection Services" sub="SWM Rules 2026 compliant dry-waste pickup for your sites. Wastree does not issue EBWGR certificates (only the local body can)." />
      <div className="grid gap-4 lg:grid-cols-[1fr_1.5fr]">
        <div className={cn(card, "h-fit space-y-3")} data-testid="subscribe-form">
          <p className="font-bold text-forest">Subscribe a site</p>
          <div className="flex flex-wrap gap-2">{(["Housing society", "Campus", "IT park", "Hotel", "School"] as const).map((t) => <button key={t} className={chip(type === t)} onClick={() => setType(t)}>{t}</button>)}</div>
          <div><Label>Site name</Label><Input className="mt-1" value={name} onChange={(e) => setName(e.target.value)} placeholder="Green Acres CHS" data-testid="sub-name" /></div>
          <div className="grid grid-cols-2 gap-3"><div><Label>Area</Label><Input className="mt-1" value={area} onChange={(e) => setArea(e.target.value)} placeholder="Thane West" data-testid="sub-area" /></div><div><Label>Est. kg/day</Label><Input type="number" className="mt-1" value={kgd} onChange={(e) => setKgd(e.target.value)} data-testid="sub-kg" /></div></div>
          <p className="text-xs text-muted-foreground">Fee ₹3,000 to ₹8,000/month by volume (Estimate).</p>
          <Button className="w-full rounded-full bg-forest" data-testid="sub-submit" onClick={() => { if (!name.trim() || !area.trim()) { toast.error("Add site name and area"); return; } subscribeCollection({ name, type, area, kgPerDay: Number(kgd) || 100 }); toast.success(`${name} subscribed. First monthly invoice created.`); setName(""); setArea(""); }}>Subscribe</Button>
        </div>
        <div className="space-y-3" data-testid="subscriptions">
          {clients.length === 0 && <p className="text-sm text-muted-foreground">No sites yet.</p>}
          {clients.map((c) => { const inv = s.serviceInvoices.filter((i) => i.clientId === c.id); return (
            <div key={c.id} className={card} data-testid={`sub-${c.id}`}>
              <p className="font-bold text-forest">{c.name} <span className="text-xs font-normal text-muted-foreground">{c.type}, {c.area} • {inr(c.monthlyFee)}/month</span></p>
              <table className="mt-2 w-full text-xs"><thead><tr><th className={th}>Invoice</th><th className={th}>Month</th><th className={th}>Amount</th><th className={th}>Waste report</th><th className={th}>Handover record</th><th className={th}>Status</th></tr></thead>
                <tbody>{inv.map((i) => <tr key={i.id} className="border-t border-forest/8"><td className={td}>{i.id}</td><td className={td}>{i.month}</td><td className={td}>{inr(i.amount)}</td><td className={td}>{kg(i.kgCollected)} dry waste</td><td className={td}><button className="font-bold text-leaf underline" onClick={() => toast.success(`${i.handoverId} SWM handover record downloaded (mock PDF)`)} data-testid={`handover-${i.id}`}>{i.handoverId}</button></td><td className={td}>{i.status}</td></tr>)}</tbody></table>
            </div>); })}
        </div>
      </div>
    </div>
  );
}

export function DealerCSR() {
  const { s } = useWastree();
  const dealer = s.dealers.find((d) => d.email === s.session.email) ?? s.dealers[0];
  const orders = s.orders.filter((o) => o.dealerId === dealer.id);
  const trees = s.trees.filter((t) => t.dealerId === dealer.id);
  const kgDiv = orders.reduce((n, o) => n + o.items.reduce((m, l) => m + l.qty * PRODUCT_MAP[l.productId].kgDiverted, 0), 0);
  const svcKg = s.serviceInvoices.filter((i) => s.bulkClients.find((c) => c.id === i.clientId)?.dealerId === dealer.id).reduce((n, i) => n + i.kgCollected, 0);
  return (
    <div>
      <PageTitle title="CSR / BRSR impact summary" sub={`${dealer.company}. Mock report for CSR and BRSR disclosures. All waste figures are Estimates.`} right={<Button className="rounded-full bg-forest" onClick={() => window.print()} data-testid="csr-print">Download PDF (print)</Button>} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4" data-testid="brsr-summary">
        <StatCard label="Waste in products" value={kg(kgDiv)} estimated /><StatCard label="Dry waste collected" value={kg(svcKg)} estimated />
        <StatCard label="Trees allocated" value={String(trees.length)} /><StatCard label="Trees verified" value={String(trees.filter((t) => t.verification === "Wastree verified" || t.verification === "Independently audited").length)} />
      </div>
      <div className={cn(card, "mt-4 text-sm")}><p className="font-bold text-forest">Suggested Schedule VII mapping</p><p>Environmental sustainability (trees, recycled infrastructure); livelihood and women empowerment (SHG-made items); sanitation (collection drives).</p></div>
    </div>
  );
}

// ── Warehouse ───────────────────────────────────────────────────────────
export function WHSources() {
  const { s, recordRecyclerPurchase } = useWastree();
  const [sup, setSup] = useState("SUP-001"); const [inv, setInv] = useState(""); const [kgv, setKg] = useState("20");
  const supplier = s.suppliers.find((x) => x.id === sup);
  const cat: WasteCatKey = supplier?.material.includes("rPET") ? "PET" : "EWASTE";
  return (
    <div>
      <PageTitle title="Inbound sources and yield" sub="Source type, contamination %, sort yield % and residue sent to recyclers for every waste batch." />
      <div className={cn(card, "mb-4 max-w-2xl space-y-3")} data-testid="recycler-intake">
        <p className="font-bold text-forest">Registered recycler purchase</p>
        <div className="flex flex-wrap gap-2">{s.suppliers.map((x) => <button key={x.id} className={chip(sup === x.id)} onClick={() => setSup(x.id)}>{x.name}</button>)}</div>
        <div className="grid grid-cols-2 gap-3"><div><Label>Recycler invoice number (required)</Label><Input className="mt-1" value={inv} onChange={(e) => setInv(e.target.value)} placeholder="KEC/26/0420" data-testid="recycler-invoice" /></div><div><Label>kg</Label><Input type="number" className="mt-1" value={kgv} onChange={(e) => setKg(e.target.value)} data-testid="recycler-kg" /></div></div>
        <Button className="rounded-full bg-forest" data-testid="recycler-submit" onClick={() => { if (!recordRecyclerPurchase(sup, inv, Number(kgv) || 0, cat)) { toast.error("A recycler invoice number is required for e-waste parts"); return; } toast.success(`Intake recorded against invoice ${inv}`); setInv(""); }}>Record intake</Button>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm">
        <table className="w-full text-sm" data-testid="sources-table"><thead className="bg-sand-card"><tr>{["Batch", "Inbound source", "Hub kg", "Contamination", "Sort yield", "Residue to recyclers", "Scrap resale", "Invoice"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>{s.wasteBatches.slice(0, 40).map((b) => <tr key={b.id} className="border-t border-forest/8"><td className={td}><IdLink id={b.id} /></td><td className={td}>{b.inboundSource}</td><td className={td}>{kg(b.hubKg)}</td><td className={td}>{b.contamination}%</td><td className={td}>{b.sortYield}%</td><td className={td}>{kg(b.residueKg)}</td><td className={td}>{inr(b.residueRevenue)}</td><td className={td}>{b.recyclerInvoice ?? "-"}</td></tr>)}</tbody></table>
      </div>
    </div>
  );
}

export function WHJobWork() {
  const { s, createJobWork, inspectJobWork } = useWastree();
  const [art, setArt] = useState("ART-001"); const [pid, setPid] = useState("W15"); const [qty, setQty] = useState("40");
  const [def, setDef] = useState<Record<string, string>>({});
  return (
    <div>
      <PageTitle title="Partner job-work" sub="Artisan-made items with AQL inspection (sample 13, accept if defects are 15% or less of the sample)." />
      <div className={cn(card, "mb-4 flex flex-wrap items-end gap-3")} data-testid="jobwork-form">
        <div><Label>Artisan partner</Label><div className="mt-1 flex gap-2">{s.artisans.map((a) => <button key={a.id} className={chip(art === a.id)} onClick={() => setArt(a.id)}>{a.name}</button>)}</div></div>
        <div><Label>Product</Label><div className="mt-1 flex gap-2">{["W15", "W24", "W25", "W26"].map((id) => <button key={id} className={chip(pid === id)} onClick={() => setPid(id)}>{PRODUCT_MAP[id].name}</button>)}</div></div>
        <div><Label>Qty</Label><Input type="number" className="mt-1 w-24" value={qty} onChange={(e) => setQty(e.target.value)} /></div>
        <Button className="rounded-full bg-forest" data-testid="jobwork-issue" onClick={() => { createJobWork(art, pid, Number(qty) || 1); toast.success("Job-work order issued"); }}>Issue job-work</Button>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm">
        <table className="w-full text-sm" data-testid="jobwork-table"><thead className="bg-sand-card"><tr>{["Job", "Artisan", "Product", "Qty", "Issued", "Status", "AQL"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>{s.jobWorks.map((j) => <tr key={j.id} className="border-t border-forest/8"><td className={td}>{j.id}</td><td className={td}>{s.artisans.find((a) => a.id === j.artisanId)?.name}</td><td className={td}>{PRODUCT_MAP[j.productId].name}</td><td className={td}>{j.qty}</td><td className={td}>{fmtDate(j.issuedAt)}</td><td className={td}>{j.status}</td>
            <td className={td}>{j.status === "Inspected" ? <span className={cn("font-bold", j.aql === "Pass" ? "text-forest" : "text-terracotta")} data-testid={`aql-${j.id}`}>{j.aql} ({j.defects}/{j.sampled})</span> : <span className="flex items-center gap-1"><Input className="h-8 w-16" placeholder="defects" value={def[j.id] ?? ""} onChange={(e) => setDef({ ...def, [j.id]: e.target.value })} data-testid={`aql-defects-${j.id}`} /><Button size="sm" className="rounded-full" onClick={() => { inspectJobWork(j.id, Number(def[j.id]) || 0, 13); toast.success("AQL inspection recorded"); }} data-testid={`aql-inspect-${j.id}`}>Inspect</Button></span>}</td></tr>)}</tbody></table>
      </div>
    </div>
  );
}

// ── Admin ───────────────────────────────────────────────────────────────
export function AdminApplications() {
  const { s, setApplicationStatus } = useWastree();
  return (
    <div>
      <PageTitle title="Partner Applications" sub="Kabadi Point, supplier, artisan, tree partner and bulk-generator enquiries from the public site." />
      <div className="space-y-2" data-testid="applications">{s.applications.map((a) => (
        <div key={a.id} className={cn(card, "flex flex-wrap items-center gap-3")} data-testid={`app-${a.id}`}>
          <div className="min-w-0 flex-1"><p className="font-bold text-forest">{a.name} <span className="ml-1 rounded-full bg-leaf-soft px-2 py-0.5 text-[10px] font-bold">{a.type}</span></p><p className="text-xs text-muted-foreground">{a.id} • {a.area} • {fmtDate(a.date)}</p><p className="text-xs">{a.details}</p></div>
          {a.status === "New" ? <><Button size="sm" className="rounded-full bg-forest" onClick={() => setApplicationStatus(a.id, "Approved")} data-testid={`app-approve-${a.id}`}>Approve</Button><Button size="sm" variant="outline" className="rounded-full" onClick={() => setApplicationStatus(a.id, "Declined")}>Decline</Button></> : <span className="text-xs font-bold">{a.status}</span>}
        </div>
      ))}</div>
    </div>
  );
}

const STATUSES: SchemeStatus[] = ["Not applied", "Preparing", "Applied", "Sanctioned", "Disbursed"];

export function AdminSchemes() {
  const { s, setScheme } = useWastree();
  const raised = s.schemes.filter((x) => x.status === "Sanctioned" || x.status === "Disbursed").reduce((n, x) => n + x.amountLakh, 0);
  const pipeline = s.schemes.filter((x) => x.status === "Applied" || x.status === "Preparing").reduce((n, x) => n + x.amountLakh, 0);
  return (
    <div>
      <PageTitle title="Scheme Tracker and Funding" sub="Funding need ₹80 lakh over 24 months (Estimate). Statuses are simulated." />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4" data-testid="funding-dashboard">
        <StatCard label="Planned need" value="₹80 lakh" estimated /><StatCard label="Sanctioned / disbursed" value={`₹${raised} lakh`} tone="forest" /><StatCard label="In pipeline" value={`₹${pipeline} lakh`} /><StatCard label="Gap" value={`₹${Math.max(0, 80 - raised)} lakh`} tone="terracotta" />
      </div>
      <div className="overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm">
        <table className="w-full text-sm" data-testid="scheme-tracker"><thead className="bg-sand-card"><tr>{["Scheme", "Status", "Amount (₹ lakh)", "Next action", "Updated"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>{s.schemes.map((x) => { const name = SCHEMES.tracker.find((t) => t.id === x.id)?.name ?? x.id; return <tr key={x.id} className="border-t border-forest/8"><td className={cn(td, "font-semibold")}>{name}</td>
            <td className={td}><div className="flex flex-wrap gap-1">{STATUSES.map((st) => <button key={st} className={cn(chip(x.status === st), "px-2 py-1 text-[10px]")} onClick={() => { setScheme(x.id, st); toast.success(`${name}: ${st}`); }} data-testid={`scheme-${x.id}-${st.toLowerCase().replace(" ", "-")}`}>{st}</button>)}</div></td>
            <td className={td}>{x.amountLakh}</td><td className={td}>{x.nextAction}</td><td className={td}>{fmtDate(x.updatedAt)}</td></tr>; })}</tbody></table>
      </div>
    </div>
  );
}

export function AdminResearch() {
  const { s, editResearch } = useWastree();
  const [q, setQ] = useState("");
  const rows = REFERENCES.filter((r) => !q || `${r.id} ${r.claim} ${r.source}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <PageTitle title="Research Manager" sub="Change a reference's verification status and log when it was last checked. Edits are stored with the demo data." />
      <Input className="mb-3 max-w-sm" placeholder="Search references" value={q} onChange={(e) => setQ(e.target.value)} data-testid="research-search" />
      <div className="overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm">
        <table className="w-full text-sm" data-testid="research-manager"><thead className="bg-sand-card"><tr>{["ID", "Claim", "Status", "Last checked"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>{rows.map((r) => { const e = s.researchEdits[r.id]; const st = e?.status ?? r.status; return <tr key={r.id} className="border-t border-forest/8"><td className={cn(td, "font-mono text-xs")}>{r.id}</td><td className={cn(td, "max-w-md text-xs")}>{r.claim}</td>
            <td className={td}><div className="flex gap-1">{(["S", "SS", "NV"] as const).map((k) => <button key={k} className={cn(chip(st === k), "px-2 py-1 text-[10px]")} onClick={() => { editResearch(r.id, { status: k }); toast.success(`${r.id}: ${STATUS_LABEL[k]}`); }} data-testid={`research-${r.id}-${k}`}>{STATUS_LABEL[k]}</button>)}</div></td>
            <td className={cn(td, "text-xs")}>{e ? fmtDate(e.lastChecked) : "November 2026 (brief)"}</td></tr>; })}</tbody></table>
      </div>
    </div>
  );
}

export function AdminKPI() {
  const { s } = useWastree();
  const m = metrics(s);
  const clean = m.collected.filter((p) => p.grade === "Accepted").length;
  const batches = s.wasteBatches.filter((b) => b.inboundSource !== "Registered recycler purchase");
  const avgYield = Math.round(batches.reduce((n, b) => n + b.sortYield, 0) / Math.max(1, batches.length));
  const residue = batches.reduce((n, b) => n + b.residueKg, 0);
  const inspected = s.jobWorks.filter((j) => j.status === "Inspected");
  const b2bShare = (m.b2b / Math.max(1, m.b2b + m.b2c)) * 100;
  const repeat = s.customers.filter((c) => s.orders.filter((o) => o.customerId === c.id).length > 1).length / Math.max(1, s.customers.length) * 100;
  const shipped = s.orders.filter((o) => o.awb).length;
  const traced = s.units.filter((u) => u.status === "Sold" && u.pickupIds.length > 0).length / Math.max(1, s.units.filter((u) => u.status === "Sold").length) * 100;
  const rows: [string, string, string][] = [
    ["Collection", "kg collected / % clean lots", `${kg(m.wasteKg)} / ${Math.round((clean / Math.max(1, m.collected.length)) * 100)}%`],
    ["Aggregation and sorting", "Avg sort yield / residue to recyclers", `${avgYield}% / ${kg(residue)}`],
    ["Processing", "Production batches completed", `${s.productionBatches.filter((p) => p.status === "Completed").length} of ${s.productionBatches.length}`],
    ["Design and manufacturing", "AQL pass rate (job-work)", `${Math.round((inspected.filter((j) => j.aql === "Pass").length / Math.max(1, inspected.length)) * 100)}% of ${inspected.length} inspected`],
    ["Sales", "B2B share / repeat customers", `${b2bShare.toFixed(1)}% / ${repeat.toFixed(0)}%`],
    ["Logistics", "Orders shipped with AWB", `${shipped} of ${s.orders.length}`],
    ["Tree planting", "Allocated vs planted / surviving", `${m.allocated} vs ${m.planted} / ${m.surviving}`],
    ["Verification", "Verified, audited / traceability coverage", `${m.verified}, ${m.audited} / ${traced.toFixed(0)}%`],
  ];
  return (
    <div>
      <PageTitle title="KPI board" sub="One KPI line per value-chain stage, computed live from the records." />
      <div className="grid gap-3 md:grid-cols-2" data-testid="kpi-board">{rows.map(([st, k, v], i) => <div key={st} className={card} data-testid={`kpi-${i + 1}`}><p className="text-[10px] font-bold uppercase tracking-wider text-terracotta">{i + 1}. {st}</p><p className="text-sm text-muted-foreground">{k}</p><p className="font-heading text-2xl font-bold text-forest">{v}</p></div>)}</div>
      <p className="mt-3 text-xs text-muted-foreground">Revenue to date (simulated): {inrCompact(m.b2b + m.b2c)}.</p>
    </div>
  );
}
