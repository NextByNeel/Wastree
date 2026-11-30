import { useMemo, useState } from "react";
import { AlertTriangle, Camera, CheckCircle2, ClipboardList, Crosshair, IndianRupee, MapPin, Sprout, TreeDeciduous } from "lucide-react";
import { toast } from "sonner";
import { useWastree } from "@/store/store";
import type { CheckStage, Tree, TreeHealth } from "@/data/types";
import { TREE_PHOTOS } from "@/data/seed";
import { fmtDate, fmtDateTime, inr } from "@/lib/format";
import { cn } from "@/lib/utils";
import { EmptyState, PageTitle, Progress } from "@/components/common/Bits";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { VerificationBadge } from "@/components/common/VerificationBadge";
import { IdLink } from "@/components/common/IdLink";
import { Img } from "@/components/common/Img";
import { MapViewer } from "@/components/maps/MapViewer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const OFFICERS = ["Kisan Mane", "Sunita Pawar", "Deepak Raut", "Bhavana Joshi"];

function usePartner() {
  const st = useWastree();
  const partner = st.s.treePartners.find((p) => p.email === st.s.session.email) ?? st.s.treePartners[0];
  const trees = st.s.trees.filter((t) => t.partnerId === partner.id);
  const sites = st.s.sites.filter((x) => x.partnerId === partner.id);
  return { ...st, partner, trees, sites };
}

const now = () => Date.now();
const overdue = (t: Tree) => t.checks.filter((c) => !c.doneDate && new Date(c.dueDate).getTime() < now() && t.plantedDate && t.health !== "Dead" && t.verification !== "Rejected");

export function TPDashboard() {
  const { trees, partner } = usePartner();
  const planted = trees.filter((t) => t.plantedDate && t.verification !== "Rejected");
  const dead = trees.filter((t) => t.health === "Dead").length;
  const pending = trees.filter((t) => t.verification === "Allocated").length;
  const od = trees.filter((t) => overdue(t).length > 0).length;
  const survival = planted.length ? ((planted.length - dead) / planted.length) * 100 : 100;
  return (
    <div>
      <PageTitle title={partner.org} sub="Field dashboard, plant, update, get verified, get paid." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <StatCard label="Allocated to you" value={trees.length} icon={TreeDeciduous} />
        <StatCard label="Planted" value={planted.length} tone="leaf" />
        <StatCard label="Awaiting planting" value={pending} tone="terracotta" testid="tp-pending" />
        <StatCard label="Overdue checks" value={od} />
        <StatCard label="Survival rate" value={`${survival.toFixed(1)}%`} tone="forest" sub={`${dead} dead, all replaced`} />
      </div>
      <div className="mt-5 rounded-2xl border border-forest/10 bg-white p-4 shadow-warm">
        <p className="font-bold text-forest">Verification status of your uploads</p>
        {(["Allocated", "Partner reported", "Wastree verified", "Independently audited", "Rejected"] as const).map((v) => { const n = trees.filter((t) => t.verification === v).length; return <div key={v} className="mt-2.5 flex items-center gap-3"><div className="w-44"><VerificationBadge status={v} /></div><Progress value={(n / Math.max(1, trees.length)) * 100} /><span className="w-10 text-right text-sm font-bold">{n}</span></div>; })}
      </div>
    </div>
  );
}

export function TPAssignments() {
  const { trees, s, recordPlanting } = usePartner();
  const list = trees.filter((t) => t.verification === "Allocated").sort((a, b) => b.allocatedAt.localeCompare(a.allocatedAt));
  const [sel, setSel] = useState<Tree | null>(null);
  const [officer, setOfficer] = useState(OFFICERS[0]);
  const [photo, setPhoto] = useState<string | null>(null);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const site = sel ? s.sites.find((x) => x.id === sel.siteId) : undefined;
  const gps = useMemo(() => site ? { lat: +(site.lat + (Math.random() - 0.5) * 0.01).toFixed(5), lng: +(site.lng + (Math.random() - 0.5) * 0.01).toFixed(5), accuracy: 4 } : null, [site]);
  const submit = () => {
    if (!sel || !gps || !photo) { toast.error("Capture a geo-tagged photo first"); return; }
    recordPlanting(sel.id, { photo, officer, gps, date: new Date(date).toISOString() });
    toast.success(`${sel.id} reported as planted, sent to Wastree for verification`);
    setSel(null); setPhoto(null);
  };
  return (
    <div>
      <PageTitle title="Planting assignments" sub={`${list.length} funded trees waiting to be planted. Newest first.`} />
      {list.length === 0 ? <EmptyState icon={Sprout} title="All caught up" body="Every allocated tree has a planting record." /> : (
        <div className="space-y-3">
          {list.map((t) => { const st = s.sites.find((x) => x.id === t.siteId); const due = new Date(t.allocatedAt); due.setDate(due.getDate() + 14); return (
            <div key={t.id} data-testid={`assignment-${t.id}`} className="flex flex-wrap items-center gap-3 rounded-2xl border border-forest/10 bg-white p-4 shadow-warm">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-leaf-soft text-forest"><Sprout size={20} /></span>
              <div className="min-w-0 flex-1"><IdLink id={t.id} /><p className="text-sm font-bold text-forest">{t.species} • {st?.name} • ₹{t.tier} tier</p><p className="text-xs text-muted-foreground">Funded by <IdLink id={t.orderId} /> • due {fmtDate(due)}{t.replacementOf && <> • <b className="text-terracotta">Replacement for {t.replacementOf}</b></>}</p></div>
              <Button className="h-11 rounded-full bg-forest px-5" onClick={() => { setSel(t); setPhoto(null); }} data-testid={`record-planting-${t.id}`}>Record planting</Button>
            </div>); })}
        </div>)}
      <Sheet open={Boolean(sel)} onOpenChange={(v) => !v && setSel(null)}>
        <SheetContent side="bottom" className="max-h-[92vh] overflow-y-auto rounded-t-3xl">
          {sel && site && (<div className="mx-auto w-full max-w-lg p-2">
            <SheetTitle className="font-heading text-2xl text-forest">Record planting</SheetTitle>
            <p className="text-sm text-muted-foreground">{sel.id} • {sel.species}</p>
            <MapViewer height={170} zoom={12} markers={[{ lat: site.lat, lng: site.lng, label: site.name, sub: "Approved site", kind: "site" }]} className="mt-3" />
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div><Label>Field officer</Label><select className="mt-1 h-10 w-full rounded-lg border border-input bg-white px-2 text-sm" value={officer} onChange={(e) => setOfficer(e.target.value)} data-testid="planting-officer-select">{OFFICERS.map((o) => <option key={o}>{o}</option>)}</select></div>
              <div><Label>Planting date</Label><Input type="date" className="mt-1" value={date} onChange={(e) => setDate(e.target.value)} data-testid="planting-date-input" /></div>
            </div>
            <button onClick={() => setPhoto(TREE_PHOTOS[Math.floor(Math.random() * TREE_PHOTOS.length)])} data-testid="planting-capture-photo" className={cn("mt-3 grid w-full place-items-center overflow-hidden rounded-2xl border-2 border-dashed transition-colors duration-200", photo ? "border-leaf" : "border-forest/25 py-8 hover:bg-leaf-soft")}>
              {photo ? <Img src={photo} alt="Captured sapling" className="h-44 w-full object-cover" /> : <span className="flex flex-col items-center gap-1 text-sm font-bold text-forest"><Camera size={26} />Tap to capture geo-tagged photo</span>}
            </button>
            {photo && gps && <div className="mt-2 flex flex-wrap gap-3 rounded-xl bg-forest px-3 py-2 font-mono text-[11px] text-sand" data-testid="planting-gps-stamp"><span><Crosshair size={11} className="mr-1 inline text-leaf" />{gps.lat}, {gps.lng} ±{gps.accuracy}m</span><span>{fmtDateTime(new Date())}</span></div>}
            <Button className="mt-4 h-12 w-full rounded-full bg-forest text-base" onClick={submit} disabled={!photo} data-testid="planting-submit-button">Submit for verification</Button>
          </div>)}
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function TPUpdates() {
  const { trees, recordCheck } = usePartner();
  const due = trees.flatMap((t) => t.plantedDate && t.health !== "Dead" && t.verification !== "Rejected" ? t.checks.filter((c) => !c.doneDate).slice(0, 1).map((c) => ({ t, c })) : [])
    .sort((a, b) => a.c.dueDate.localeCompare(b.c.dueDate)).slice(0, 25);
  const done = trees.flatMap((t) => t.checks.filter((c) => c.doneDate).map((c) => ({ t, c }))).sort((a, b) => (b.c.doneDate ?? "").localeCompare(a.c.doneDate ?? "")).slice(0, 20);
  const [sel, setSel] = useState<{ t: Tree; stage: CheckStage } | null>(null);
  const [height, setHeight] = useState("45"); const [health, setHealth] = useState<TreeHealth>("Healthy"); const [notes, setNotes] = useState("");
  const submit = () => {
    if (!sel) return;
    recordCheck(sel.t.id, sel.stage, { photo: TREE_PHOTOS[2], heightCm: Number(height) || 0, health, notes: notes || "Routine check" });
    toast.success(health === "Dead" ? `Dead tree recorded, replacement task created for ${sel.t.id}` : `${sel.stage} check saved for ${sel.t.id}`);
    setSel(null); setNotes(""); setHealth("Healthy");
  };
  return (
    <div>
      <PageTitle title="Growth updates" sub="Scheduled checks at 3, 6 and 12 months. A dead tree triggers a free replacement with the same customer link." />
      <Tabs defaultValue="due">
        <TabsList><TabsTrigger value="due" data-testid="tp-tab-due">Due & overdue ({due.length})</TabsTrigger><TabsTrigger value="done" data-testid="tp-tab-done">Recent</TabsTrigger></TabsList>
        <TabsContent value="due" className="mt-3 space-y-2">
          {due.map(({ t, c }) => { const od = new Date(c.dueDate).getTime() < now(); return (
            <div key={t.id + c.stage} className="flex flex-wrap items-center gap-3 rounded-2xl border border-forest/10 bg-white p-3.5 shadow-warm">
              <div className="min-w-0 flex-1"><IdLink id={t.id} /><p className="text-sm font-bold text-forest">{t.species}, {c.stage} check</p><p className="text-xs text-muted-foreground">Due {fmtDate(c.dueDate)}</p></div>
              {od && <StatusBadge status="Overdue" />}
              <Button className="rounded-full bg-forest" onClick={() => setSel({ t, stage: c.stage })} data-testid={`growth-update-${t.id}`}>Record check</Button>
            </div>); })}
        </TabsContent>
        <TabsContent value="done" className="mt-3 space-y-2">
          {done.map(({ t, c }) => <div key={t.id + c.stage} className="flex items-center gap-3 rounded-2xl border border-forest/10 bg-white p-3 shadow-warm"><Img src={c.photo} alt="" className="h-12 w-12 rounded-lg object-cover" /><div className="flex-1"><IdLink id={t.id} /><p className="text-xs text-muted-foreground">{c.stage} • {c.heightCm} cm • {fmtDate(c.doneDate)}</p></div><StatusBadge status={c.health ?? "Healthy"} /></div>)}
        </TabsContent>
      </Tabs>
      <Sheet open={Boolean(sel)} onOpenChange={(v) => !v && setSel(null)}>
        <SheetContent side="bottom" className="rounded-t-3xl">
          {sel && <div className="mx-auto w-full max-w-lg p-2">
            <SheetTitle className="font-heading text-xl text-forest">{sel.stage} check • {sel.t.id}</SheetTitle>
            <Img src={TREE_PHOTOS[2]} alt="Check photo" className="mt-3 h-32 w-full rounded-xl object-cover" />
            <div className="mt-3"><Label>Height (cm)</Label><Input type="number" className="mt-1 h-12 text-lg" value={height} onChange={(e) => setHeight(e.target.value)} data-testid="growth-height-input" /></div>
            <Label className="mt-3 block">Health</Label>
            <div className="mt-1 grid grid-cols-3 gap-2">{(["Healthy", "Needs care", "Dead"] as TreeHealth[]).map((h) => <button key={h} onClick={() => setHealth(h)} data-testid={`growth-health-${h.toLowerCase().replace(" ", "-")}`} className={cn("h-12 rounded-xl border text-sm font-bold", health === h ? (h === "Dead" ? "border-red-400 bg-red-50 text-red-800" : "border-forest bg-leaf-soft text-forest") : "border-forest/15")}>{h}</button>)}</div>
            {health === "Dead" && <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-red-700"><AlertTriangle size={13} />A replacement tree will be allocated to the same customer.</p>}
            <div className="mt-3"><Label>Notes</Label><Textarea className="mt-1" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
            <Button className="mt-4 h-12 w-full rounded-full bg-forest" onClick={submit} data-testid="growth-submit-button">Save check</Button>
          </div>}
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function TPSites() {
  const { sites, trees, s } = usePartner();
  const all = s.sites;
  return (
    <div>
      <PageTitle title="Plantation sites" sub="Approved sites with capacity and species mix. GPS outside a site boundary is rejected." />
      <MapViewer height={300} zoom={6} markers={all.map((x) => ({ lat: x.lat, lng: x.lng, label: x.name, sub: `${x.district}, ${x.state}`, kind: "site" }))} />
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {sites.map((x) => { const n = trees.filter((t) => t.siteId === x.id).length; return (
          <div key={x.id} className="overflow-hidden rounded-2xl border border-forest/10 bg-white shadow-warm" data-testid={`site-${x.id}`}>
            <Img src={x.photo} alt={x.name} className="h-36 w-full object-cover" />
            <div className="p-4"><p className="font-heading text-lg font-bold text-forest">{x.name}</p><p className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin size={11} />{x.district}, {x.state}</p><p className="mt-2 text-xs">{n.toLocaleString("en-IN")} / {x.capacity.toLocaleString("en-IN")} trees</p><Progress value={(n / x.capacity) * 100} className="mt-1" /><div className="mt-2 flex flex-wrap gap-1">{x.species.map((sp) => <span key={sp} className="rounded-full bg-leaf-soft px-2 py-0.5 text-[10px] font-bold text-forest">{sp}</span>)}</div></div>
          </div>); })}
      </div>
    </div>
  );
}

export function TPPayouts() {
  const { partner, trees, s } = usePartner();
  const verifiedPlantings = trees.filter((t) => t.verification === "Wastree verified" || t.verification === "Independently audited").length;
  const verifiedChecks = trees.reduce((n, t) => n + t.checks.filter((c) => c.verified).length, 0);
  const earned = verifiedPlantings * partner.feePlanting + verifiedChecks * partner.feeCheck;
  const paid = s.payouts.filter((p) => p.partnerId === partner.id && p.status === "Paid").reduce((n, p) => n + p.amount, 0);
  return (
    <div>
      <PageTitle title="Payouts" sub="Fees are earned only on Wastree-verified records." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Planting fee" value={inr(partner.feePlanting)} sub="per verified tree. Tiers: ₹149 retail, ₹299 premium B2B (3-yr care)" icon={IndianRupee} />
        <StatCard label="Growth check fee" value={inr(partner.feeCheck)} sub="per verified check" />
        <StatCard label="Earned to date" value={inr(earned)} tone="leaf" sub={`${verifiedPlantings} plantings • ${verifiedChecks} checks`} />
        <StatCard label="Outstanding" value={inr(Math.max(0, earned - paid))} tone="terracotta" />
      </div>
      <div className="mt-5 rounded-2xl border border-forest/10 bg-white p-4 shadow-warm">
        <p className="mb-2 flex items-center gap-2 font-bold text-forest"><ClipboardList size={16} />Invoices</p>
        {s.payouts.filter((p) => p.partnerId === partner.id).map((p) => <div key={p.id} className="flex items-center justify-between border-t border-forest/8 py-2.5 text-sm"><div><p className="font-mono text-xs font-bold text-forest">{p.ref}</p><p className="text-xs text-muted-foreground">{fmtDate(p.date)}</p></div><span className="font-bold">{inr(p.amount)}</span><StatusBadge status={p.status} /></div>)}
        <div className="flex items-center justify-between border-t border-forest/8 py-2.5 text-sm"><div><p className="font-mono text-xs font-bold text-forest">INV-{partner.id}-07 (current cycle)</p><p className="text-xs text-muted-foreground">Raised on verification</p></div><span className="font-bold">{inr(Math.max(0, earned - paid))}</span><StatusBadge status="Pending" /></div>
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground"><CheckCircle2 size={12} className="text-leaf" />Payment terms: Net 15 days after invoice approval, via NEFT.</p>
    </div>
  );
}
