import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BadgeCheck, Camera, CheckCircle2, Flame, MapPin, Medal, Navigation, Phone, Scale, Trophy, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useWastree } from "@/store/store";
import { HUB, WASTE_CAT_MAP, WASTE_CATS } from "@/data/constants";
import { catRate, gradeFor, RATE_ROWS } from "@/data/ratecard";
import type { PickupRequest, WasteCatKey } from "@/data/types";
import { ARTISAN_PHOTOS } from "@/data/seed";
import { fmtDate, fmtDateTime, inr, kg } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CHART } from "@/lib/metrics";
import { EmptyState, KV, PageTitle, Progress, Toggle } from "@/components/common/Bits";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { IdLink } from "@/components/common/IdLink";
import { Img } from "@/components/common/Img";
import { MapViewer } from "@/components/maps/MapViewer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const sameDay = (a: string) => new Date(a).toDateString() === new Date().toDateString();
const kgOf = (p: PickupRequest) => Object.values(p.weights ?? {}).reduce((a, b) => a + (b ?? 0), 0);

function usePickupPartner() {
  const st = useWastree();
  const me = st.s.pickupPartners[0];
  const mine = st.s.pickups.filter((p) => p.partnerId === me.id);
  return { ...st, partner: me, mine };
}

const STEPS = ["Accept", "Navigate", "Arrived", "Weigh", "Photo", "OTP", "Done"];
const stepIdx = (p: PickupRequest) => ({ Assigned: 0, Accepted: 1, "En route": 2, Arrived: 3, Weighed: 4 } as Record<string, number>)[p.status] ?? 6;

function PickupFlow({ p, onClose }: { p: PickupRequest; onClose: () => void }) {
  const { pickupStep, weighPickup, completePickup, s } = useWastree();
  const [w, setW] = useState<Partial<Record<WasteCatKey, string>>>(() => Object.fromEntries(p.categories.map((c) => [c, ""])));
  const [photo, setPhoto] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [cont, setCont] = useState("2");
  const idx = photo && p.status === "Weighed" ? 5 : stepIdx(p);
  const est = Object.entries(w).reduce((n, [k, v]) => n + (Number(v) || 0) * catRate(s.rateCard, k as WasteCatKey), 0);
  const big = "h-14 w-full rounded-2xl text-base font-bold";
  return (
    <div className="mx-auto w-full max-w-md p-2">
      <SheetTitle className="font-heading text-2xl text-forest">{p.name}</SheetTitle>
      <p className="text-sm text-muted-foreground"><MapPin size={12} className="mr-1 inline" />{p.address}</p>
      <p className="text-xs text-muted-foreground">{p.id} • Slot {p.slot} • Expected: {p.categories.map((c) => WASTE_CAT_MAP[c].short).join(", ")}</p>
      <div className="my-4 flex gap-1" data-testid="pickup-flow-steps">{STEPS.map((x, i) => <div key={x} className="flex-1"><div className={cn("h-1.5 rounded-full", i <= idx ? "bg-leaf" : "bg-forest/10")} /><p className={cn("mt-1 text-center text-[9px] font-bold uppercase", i === idx ? "text-forest" : "text-muted-foreground")}>{x}</p></div>)}</div>
      {p.status === "Assigned" && <Button className={cn(big, "bg-forest")} onClick={() => { pickupStep(p.id, "Accepted"); toast.success("Pickup accepted"); }} data-testid="flow-accept">Accept pickup</Button>}
      {p.status === "Accepted" && <div className="space-y-3"><MapViewer height={200} zoom={13} markers={[{ lat: p.lat, lng: p.lng, label: p.name, kind: "pickup" }, { lat: p.lat + 0.012, lng: p.lng - 0.01, label: "You", kind: "hub" }]} /><Button className={cn(big, "bg-forest")} onClick={() => pickupStep(p.id, "En route")} data-testid="flow-navigate"><Navigation className="mr-2" size={18} />Start navigation</Button></div>}
      {p.status === "En route" && <div className="space-y-3"><div className="rounded-2xl bg-leaf-soft p-4 text-sm"><b className="text-forest">ETA 12 min</b> • 3.4 km via Link Road<p className="mt-1 text-xs text-muted-foreground"><Phone size={11} className="mr-1 inline" />Call customer: +91 98XXX XXXXX</p></div><Button className={cn(big, "bg-forest")} onClick={() => pickupStep(p.id, "Arrived")} data-testid="flow-arrived">I've arrived</Button></div>}
      {p.status === "Arrived" && <div className="space-y-3">
        <p className="flex items-center gap-2 font-bold text-forest"><Scale size={17} />Weigh & categorise (kg)</p>
        {[...p.categories, ...WASTE_CATS.map((c) => c.key).filter((k) => k !== "EWASTE" && k !== "FLOWERS" && !p.categories.includes(k)).slice(0, 2)].map((k) => <div key={k} className="flex items-center gap-3"><span className="w-28 text-sm font-semibold">{WASTE_CAT_MAP[k].short}<span className="block text-[10px] text-muted-foreground">₹{catRate(s.rateCard, k)}/kg</span></span><Input inputMode="decimal" type="number" className="h-12 text-lg" value={w[k] ?? ""} onChange={(e) => setW((x) => ({ ...x, [k]: e.target.value }))} placeholder="0.0" data-testid={`flow-weight-${k.toLowerCase()}`} /></div>)}
        <div className="flex items-center gap-3"><span className="w-28 text-sm font-semibold">Contamination %</span><Input inputMode="decimal" type="number" className="h-12 text-lg" value={cont} onChange={(e) => setCont(e.target.value)} data-testid="flow-contamination" /></div>
        <p className="text-sm">Grade: <b className="text-forest" data-testid="flow-grade">{gradeFor(Number(cont) || 0)}</b> • Estimated earnings: <b className="text-forest">{inr(gradeFor(Number(cont) || 0) === "Rejected" ? 0 : est * (gradeFor(Number(cont) || 0) === "Discounted" ? 1 - (Number(cont) || 0) / 100 : 1) + (gradeFor(Number(cont) || 0) === "Accepted" ? 25 : 0))}</b> <span className="text-xs text-muted-foreground">(incl. ₹25 quality bonus for clean lots)</span></p>
        <Button className={cn(big, "bg-forest")} onClick={() => { const weights: Partial<Record<WasteCatKey, number>> = {}; for (const [k, v] of Object.entries(w)) if (Number(v) > 0) weights[k as WasteCatKey] = Number(v); if (!Object.keys(weights).length) { toast.error("Enter at least one weight"); return; } weighPickup(p.id, weights, Number(cont) || 0); }} data-testid="flow-save-weights">Save weights</Button>
      </div>}
      {p.status === "Weighed" && <div className="space-y-3">
        <div className="rounded-xl bg-sand p-3 text-sm">{Object.entries(p.weights ?? {}).map(([k, v]) => <KV key={k} k={WASTE_CAT_MAP[k as WasteCatKey].short} v={kg(v ?? 0)} />)}<KV k="Contamination" v={`${p.contamination ?? 0}% (${p.grade ?? "Accepted"})`} /><KV k="QR lot tag" v={p.lotTag ?? "-"} /><KV k="Earnings" v={inr(p.earnings ?? 0)} /></div>
        <button onClick={() => setPhoto(ARTISAN_PHOTOS[0])} data-testid="flow-photo" className={cn("grid w-full place-items-center overflow-hidden rounded-2xl border-2 border-dashed", photo ? "border-leaf" : "border-forest/25 py-7")}>{photo ? <Img src={photo} alt="Waste photo" className="h-36 w-full object-cover" /> : <span className="flex flex-col items-center text-sm font-bold text-forest"><Camera size={24} />Upload photo of the waste</span>}</button>
        {photo && <><p className="text-sm font-bold text-forest">Customer OTP (any 4 digits, mock)</p><Input inputMode="numeric" maxLength={4} className="h-14 text-center text-2xl tracking-[0.6em]" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} data-testid="flow-otp-input" />
          <Button className={cn(big, "bg-leaf text-forest-deep hover:bg-[#3E8E41] hover:text-white")} data-testid="flow-complete" onClick={() => { if (!completePickup(p.id, otp, photo)) { toast.error("Enter a 4-digit OTP"); return; } toast.success(`${p.id} completed, ${inr(p.earnings ?? 0)} added to wallet`); onClose(); }}>Confirm & complete</Button></>}
      </div>}
      {(p.status === "Completed" || p.status === "Dropped at hub") && <div className="rounded-2xl bg-leaf-soft p-5 text-center"><CheckCircle2 className="mx-auto text-leaf" size={36} /><p className="mt-2 font-bold text-forest">{p.status === "Completed" ? "Completed, drop it at the hub" : "Handed over at hub"}</p><p className="text-sm">{kg(kgOf(p))} • {inr(p.earnings ?? 0)}</p></div>}
    </div>
  );
}

export function PickupToday() {
  const { mine, partner } = usePickupPartner();
  const [online, setOnline] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);
  const today = mine.filter((p) => ["Assigned", "Accepted", "En route", "Arrived", "Weighed"].includes(p.status) || (p.status === "Completed" && sameDay(p.scheduledFor)));
  const earnedToday = mine.filter((p) => (p.status === "Completed" || p.status === "Dropped at hub") && sameDay(p.scheduledFor)).reduce((n, p) => n + (p.earnings ?? 0), 0);
  const kgMonth = mine.filter((p) => p.weights && new Date(p.scheduledFor).getMonth() === new Date().getMonth()).reduce((n, p) => n + kgOf(p), 0);
  const open = mine.find((p) => p.id === openId);
  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between rounded-3xl bg-forest p-5 text-sand shadow-warm-lg">
        <div><p className="text-xs text-sand/70">Hi {partner.name.split(" ")[0]} 👋</p><p className="font-heading text-2xl font-bold">{online ? "You're online" : "You're offline"}</p><p className="text-xs text-sand/70">{partner.area}, {partner.city}</p></div>
        <Toggle checked={online} onCheckedChange={(v) => { setOnline(v); toast(v ? "You're online, new pickups will be assigned" : "You're offline"); }} testid="pickup-online-toggle" ariaLabel="Online status" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <StatCard label="Earned today" value={inr(earnedToday)} icon={Wallet} tone="leaf" />
        <StatCard label="Monthly target" value={`${Math.round(kgMonth)} / 500 kg`} right={<Progress value={(kgMonth / 500) * 100} className="mt-2" />} />
      </div>
      <p className="mb-2 mt-5 font-heading text-xl font-bold text-forest">Today's pickups ({today.length})</p>
      {!online ? <EmptyState title="You're offline" body="Go online to see and accept today's pickups." /> : <>
        <MapViewer height={200} zoom={12} markers={today.map((p) => ({ lat: p.lat, lng: p.lng, label: p.name, sub: p.slot, kind: "pickup" }))} />
        <div className="mt-3 space-y-3">
          {today.map((p) => <button key={p.id} onClick={() => setOpenId(p.id)} data-testid={`pickup-card-${p.id}`} className="flex w-full items-center gap-3 rounded-2xl border border-forest/10 bg-white p-4 text-left shadow-warm active:scale-[0.99]">
            <div className="min-w-0 flex-1"><p className="font-bold text-forest">{p.name}</p><p className="truncate text-xs text-muted-foreground">{p.address}</p><p className="mt-1 text-xs"><b>{p.slot}</b> • {p.categories.map((c) => WASTE_CAT_MAP[c].short).join(", ")}</p></div>
            <StatusBadge status={p.status} />
          </button>)}
        </div></>}
      <Sheet open={Boolean(open)} onOpenChange={(v) => !v && setOpenId(null)}><SheetContent side="bottom" className="max-h-[94vh] overflow-y-auto rounded-t-3xl">{open && <PickupFlow p={open} onClose={() => setOpenId(null)} />}</SheetContent></Sheet>
    </div>
  );
}

export function PickupDropoff() {
  const { mine, dropAtWarehouse, partner } = usePickupPartner();
  const ready = mine.filter((p) => p.status === "Completed");
  const [sel, setSel] = useState<string[]>([]);
  const [slip, setSlip] = useState<{ id: string; ids: string[]; kg: number } | null>(null);
  const hand = () => {
    const chosen = ready.filter((p) => sel.includes(p.id));
    const n = dropAtWarehouse(sel);
    if (n) { setSlip({ id: `HO-${Date.now().toString().slice(-6)}`, ids: chosen.map((p) => p.id), kg: chosen.reduce((a, p) => a + kgOf(p), 0) }); setSel([]); }
  };
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="Drop at Warehouse" sub={`${HUB.name} • select completed pickups to hand over.`} />
      {ready.length === 0 ? <EmptyState title="Nothing to hand over" body="Complete a pickup first, it will appear here." /> : <>
        <div className="space-y-2">{ready.map((p) => <label key={p.id} className="flex items-center gap-3 rounded-2xl border border-forest/10 bg-white p-4 shadow-warm"><Checkbox checked={sel.includes(p.id)} onCheckedChange={(v) => setSel((x) => (v ? [...x, p.id] : x.filter((y) => y !== p.id)))} data-testid={`dropoff-select-${p.id}`} /><div className="flex-1"><p className="font-mono text-sm font-bold text-forest">{p.id}</p><p className="text-xs text-muted-foreground">{p.name} • {kg(kgOf(p))}</p></div></label>)}</div>
        <Button className="mt-4 h-14 w-full rounded-2xl bg-forest text-base" disabled={!sel.length} onClick={hand} data-testid="dropoff-handover-button">Hand over {sel.length} pickup(s)</Button></>}
      <Dialog open={Boolean(slip)} onOpenChange={(v) => !v && setSlip(null)}>
        <DialogContent data-testid="handover-slip">
          <DialogHeader><DialogTitle className="font-heading text-2xl text-forest">Handover slip {slip?.id}</DialogTitle><DialogDescription>{HUB.name} • {fmtDateTime(new Date())}</DialogDescription></DialogHeader>
          <div className="rounded-xl bg-sand p-3"><KV k="Partner" v={`${partner.name} (${partner.id})`} />{slip?.ids.map((i) => <KV key={i} k="Pickup" v={i} />)}<KV k="Partner-reported weight" v={kg(slip?.kg ?? 0)} /></div>
          <p className="text-xs text-muted-foreground">The hub will re-weigh and create a waste batch. Variance beyond ±5% is flagged.</p>
          <DialogFooter><Button className="bg-forest" onClick={() => setSlip(null)}>Done</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function PickupEarnings() {
  const { mine, s, partner } = usePickupPartner();
  const weeks = Array.from({ length: 8 }, (_, i) => { const end = Date.now() - (7 - i) * 7 * 86400000; const start = end - 7 * 86400000; return { w: `W${i + 1}`, amt: mine.filter((p) => p.earnings && new Date(p.scheduledFor).getTime() > start && new Date(p.scheduledFor).getTime() <= end).reduce((n, p) => n + (p.earnings ?? 0), 0) + 400 + ((i * 137) % 500) }; });
  const pays = s.payouts.filter((p) => p.partnerId === partner.id);
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="Earnings & Wallet" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <StatCard label="Wallet balance" value={inr(partner.wallet + mine.filter((p) => p.status === "Completed").reduce((n, p) => n + (p.earnings ?? 0), 0))} tone="forest" icon={Wallet} />
        <StatCard label="This week" value={inr(weeks[7].amt)} tone="leaf" />
        <StatCard label="Streak" value="6 days" icon={Flame} sub="1 more day → ₹250 bonus" tone="terracotta" />
      </div>
      <div className="mt-4 rounded-2xl border border-forest/10 bg-white p-4 shadow-warm"><p className="mb-2 font-bold text-forest">Weekly earnings</p><ResponsiveContainer width="100%" height={200}><BarChart data={weeks}><CartesianGrid stroke={CHART.grid} vertical={false} /><XAxis dataKey="w" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip formatter={(v: number) => inr(v)} /><Bar dataKey="amt" name="Earnings" fill={CHART.leaf} radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm"><p className="mb-1 font-bold text-forest">Rate card (₹/kg, Estimate)</p>{RATE_ROWS.map((r) => <KV key={r.key} k={r.material} v={r.notBought ? "Not bought" : `₹${s.rateCard[r.key]}`} />)}<p className="mt-2 text-xs text-muted-foreground">₹25 quality bonus per clean lot. Full rate card and grade spec sheet in the Rates tab.</p></div>
        <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm"><p className="mb-1 font-bold text-forest">UPI payout history</p>{pays.map((p) => <div key={p.id} className="flex items-center justify-between border-t border-forest/8 py-2 text-sm"><div><p className="font-semibold">{p.type}</p><p className="text-[11px] text-muted-foreground">{p.ref} • {fmtDate(p.date)}</p></div><span className="font-bold">{inr(p.amount)}</span><StatusBadge status={p.status} /></div>)}</div>
      </div>
    </div>
  );
}

export function PickupLeaderboard() {
  const { s } = useWastree();
  const rows = s.pickupPartners.map((pp) => ({ pp, kg: s.pickups.filter((p) => p.partnerId === pp.id).reduce((n, p) => n + kgOf(p), 0) })).sort((a, b) => b.kg - a.kg);
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="Leaderboard" sub="Top collectors this season, all areas." />
      <div className="mb-4 flex flex-wrap gap-2">{[["Green Streak", Flame], ["E-waste Hero", BadgeCheck], ["Century Club", Medal]].map(([t, I]) => { const Icon = I as typeof Flame; return <span key={t as string} className="inline-flex items-center gap-1.5 rounded-full bg-terracotta-soft px-3 py-1 text-xs font-bold text-terracotta"><Icon size={13} />{t as string}</span>; })}</div>
      <div className="space-y-2">{rows.map((r, i) => <div key={r.pp.id} className={cn("flex items-center gap-3 rounded-2xl border bg-white p-3 shadow-warm", r.pp.id === "PKP-001" ? "border-leaf" : "border-forest/10")} data-testid={`leader-${r.pp.id}`}><span className={cn("grid h-9 w-9 place-items-center rounded-full font-extrabold", i < 3 ? "bg-forest text-leaf" : "bg-sand-card text-forest")}>{i < 3 ? <Trophy size={15} /> : i + 1}</span><div className="flex-1"><p className="font-bold text-forest">{r.pp.name}{r.pp.id === "PKP-001" && " (you)"}</p><p className="text-xs text-muted-foreground">{r.pp.area}, {r.pp.city}</p></div><span className="font-extrabold text-forest">{kg(r.kg)}</span></div>)}</div>
    </div>
  );
}

export function PickupProfile() {
  const { partner } = usePickupPartner();
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-forest/10 bg-white p-5 shadow-warm">
      <p className="font-heading text-2xl font-bold text-forest">{partner.name}</p>
      <p className="text-sm text-muted-foreground">{partner.id} • since {fmtDate(partner.joinedAt)}</p>
      <div className="mt-4 divide-y divide-forest/8"><KV k="KYC" v={<StatusBadge status={partner.kyc} />} /><KV k="Aadhaar" v="XXXX XXXX 4821 (verified)" /><KV k="Vehicle" v={`${partner.vehicle} • MH-02-EV-4471`} /><KV k="Service area" v={`${partner.area}, ${partner.city}`} /><KV k="UPI" v="ramesh.yadav@okaxis" /><KV k="Rating" v={`${partner.rating.toFixed(1)} ★`} /></div>
    </div>
  );
}
