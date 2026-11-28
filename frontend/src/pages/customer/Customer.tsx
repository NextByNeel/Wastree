import { useState } from "react";
import { Link } from "react-router-dom";
import { Award, Bell, Gift, Leaf, MapPin, Package, Recycle, Share2, TreeDeciduous } from "lucide-react";
import { toast } from "sonner";
import { useWastree } from "@/store/store";
import { PRODUCT_MAP, PRODUCTS } from "@/data/products";
import { B2C_STATUSES, WASTE_CATS } from "@/data/constants";
import type { Tree, WasteCatKey } from "@/data/types";
import { fmtDate, inr, kg, timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { EmptyState, EstimatedChip, KV, PageTitle } from "@/components/common/Bits";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { VerificationBadge } from "@/components/common/VerificationBadge";
import { IdLink } from "@/components/common/IdLink";
import { Img } from "@/components/common/Img";
import { ProductCard } from "@/components/common/ProductCard";
import { MapViewer } from "@/components/maps/MapViewer";
import { TreeGrowthTimeline } from "@/components/trees/TreeGrowthTimeline";
import { TreeCertificate } from "@/components/trees/TreeCertificate";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

function useCustomer() {
  const st = useWastree();
  const cust = st.s.customers.find((c) => c.email === st.s.session.email) ?? st.s.customers[0];
  const orders = st.s.orders.filter((o) => o.customerId === cust.id).sort((a, b) => b.placedAt.localeCompare(a.placedAt));
  const trees = st.s.trees.filter((t) => t.customerId === cust.id).sort((a, b) => b.allocatedAt.localeCompare(a.allocatedAt));
  const kgDiv = orders.reduce((n, o) => n + o.items.reduce((m, l) => m + l.qty * PRODUCT_MAP[l.productId].kgDiverted, 0), 0);
  const pickups = st.s.pickups.filter((p) => p.customerId === cust.id);
  return { ...st, cust, orders, trees, kgDiv, pickups };
}

export function CustomerHome() {
  const { cust, orders, trees, kgDiv, s } = useCustomer();
  const verified = trees.filter((t) => t.verification === "Wastree verified" || t.verification === "Independently audited").length;
  const wish = s.wishlist.map((id) => PRODUCT_MAP[id]).filter(Boolean);
  return (
    <div>
      <PageTitle title={`Namaste, ${cust.name.split(" ")[0]}`} sub="Your orders, your forest and your impact in one place." right={<Link to="/shop"><Button className="rounded-full bg-forest" data-testid="customer-shop-button">Shop products</Button></Link>} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Orders" value={orders.length} icon={Package} />
        <StatCard label="Trees funded" value={trees.length} icon={TreeDeciduous} tone="leaf" />
        <StatCard label="Trees verified" value={verified} tone="forest" />
        <StatCard label="Reward points" value={cust.points} icon={Gift} tone="terracotta" sub="1 point = ₹1 at checkout" />
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm">
          <div className="mb-2 flex items-center justify-between"><p className="font-bold text-forest">Recent orders</p><Link to="/customer/orders" className="text-xs font-bold text-terracotta">All orders</Link></div>
          {orders.slice(0, 4).map((o) => <div key={o.id} className="flex items-center justify-between border-t border-forest/8 py-2.5 text-sm"><div><IdLink id={o.id} /><p className="text-xs text-muted-foreground">{o.items.map((l) => PRODUCT_MAP[l.productId].name).join(", ")}</p></div><StatusBadge status={o.status} /></div>)}
        </div>
        <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm">
          <div className="mb-2 flex items-center justify-between"><p className="font-bold text-forest">Latest trees</p><Link to="/customer/forest" className="text-xs font-bold text-terracotta">My Forest</Link></div>
          {trees.slice(0, 4).map((t) => <div key={t.id} className="flex items-center justify-between border-t border-forest/8 py-2.5 text-sm"><div><IdLink id={t.id} /><p className="text-xs text-muted-foreground">{t.species} • allocated {fmtDate(t.allocatedAt)}</p></div><VerificationBadge status={t.verification} /></div>)}
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">{kg(kgDiv)} waste diverted by your purchases <EstimatedChip /></p>
        </div>
      </div>
      {wish.length > 0 && <div className="mt-6"><p className="mb-3 font-heading text-xl font-bold text-forest">Your wishlist</p><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{wish.map((p) => <ProductCard key={p.id} product={p} />)}</div></div>}
    </div>
  );
}

export function CustomerOrders() {
  const { orders, s } = useCustomer();
  const [open, setOpen] = useState<string | null>(null);
  const o = orders.find((x) => x.id === open);
  if (orders.length === 0) return <EmptyState icon={Package} title="No orders yet" action={<Link to="/shop"><Button>Shop now</Button></Link>} />;
  return (
    <div>
      <PageTitle title="My Orders" sub="Tap an order for its tracking timeline and the trees it funded." />
      <div className="space-y-3">
        {orders.map((x) => (
          <button key={x.id} onClick={() => setOpen(x.id)} data-testid={`customer-order-${x.id}`} className="flex w-full flex-wrap items-center gap-3 rounded-2xl border border-forest/10 bg-white p-4 text-left shadow-warm transition-transform duration-200 hover:-translate-y-0.5">
            <Img src={PRODUCT_MAP[x.items[0].productId].image} alt="" className="h-14 w-14 rounded-xl object-cover" />
            <div className="min-w-0 flex-1"><p className="font-mono text-sm font-bold text-forest">{x.id}</p><p className="truncate text-xs text-muted-foreground">{x.items.map((l) => `${l.qty} × ${PRODUCT_MAP[l.productId].name}`).join(", ")}</p><p className="text-xs text-muted-foreground">{fmtDate(x.placedAt)} • {x.treeIds.length} tree{x.treeIds.length > 1 ? "s" : ""}</p></div>
            <p className="font-extrabold text-forest">{inr(x.total)}</p>
            <StatusBadge status={x.status} />
          </button>
        ))}
      </div>
      <Sheet open={Boolean(o)} onOpenChange={(v) => !v && setOpen(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {o && (<div className="p-1">
            <SheetTitle className="font-heading text-2xl text-forest">{o.id}</SheetTitle>
            <p className="text-xs text-muted-foreground">Placed {fmtDate(o.placedAt)} • {o.payment}</p>
            <ol className="mt-5 space-y-3" data-testid="order-tracking-timeline">
              {B2C_STATUSES.map((st, i) => { const reached = B2C_STATUSES.indexOf(o.status) >= i; return <li key={st} className="flex items-center gap-3"><span className={cn("grid h-7 w-7 place-items-center rounded-full text-xs font-bold", reached ? "bg-leaf text-white" : "bg-forest/10 text-forest/40")}>{i + 1}</span><span className={cn("text-sm font-bold", reached ? "text-forest" : "text-forest/40")}>{st}</span>{st === "Shipped" && o.awb && reached && <span className="text-xs text-muted-foreground">{o.courier} • AWB {o.awb}</span>}</li>; })}
            </ol>
            <div className="mt-5 divide-y divide-forest/8 rounded-xl bg-sand p-3">
              {o.items.map((l) => <KV key={l.productId} k={`${l.qty} × ${PRODUCT_MAP[l.productId].name}`} v={inr(l.qty * l.price)} />)}
              {o.discount > 0 && <KV k="Points discount" v={`− ${inr(o.discount)}`} />}
              <KV k="Total" v={inr(o.total)} />
            </div>
            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Trees funded</p>
            {o.treeIds.map((t) => { const tr = s.trees.find((x) => x.id === t); return <div key={t} className="mt-2 flex items-center justify-between"><IdLink id={t} />{tr && <VerificationBadge status={tr.verification} />}</div>; })}
            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Product units</p>
            <div className="mt-1 flex flex-wrap gap-2">{o.unitIds.map((u) => <IdLink key={u} id={u} />)}{o.unitIds.length === 0 && <span className="text-xs text-muted-foreground">Bulk item — batch tracked</span>}</div>
          </div>)}
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function CustomerForest() {
  const { trees, s, cust } = useCustomer();
  const [sel, setSel] = useState<Tree | null>(null);
  const [cert, setCert] = useState<Tree | null>(null);
  const visible = trees;
  const markers = visible.map((t) => { const site = s.sites.find((x) => x.id === t.siteId)!; return { lat: t.gps?.lat ?? site.lat, lng: t.gps?.lng ?? site.lng, label: t.id, sub: `${t.species} • ${t.verification}`, kind: "tree" as const }; });
  const stage = (t: Tree) => t.health === "Dead" ? "Dead — replaced" : !t.plantedDate ? "Allocated" : t.checks.filter((c) => c.doneDate).length === 0 ? "Sapling planted" : `${t.checks.filter((c) => c.doneDate).at(-1)?.stage} check done`;
  return (
    <div>
      <PageTitle title="My Forest" sub={`${trees.length} trees funded by your purchases. Each card shows its live verification level.`} />
      <MapViewer markers={markers} height={260} zoom={8} />
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="forest-grid">
        {visible.map((t) => { const site = s.sites.find((x) => x.id === t.siteId); const partner = s.treePartners.find((x) => x.id === t.partnerId); return (
          <div key={t.id} data-testid={`forest-tree-${t.id}`} className="overflow-hidden rounded-2xl border border-forest/10 bg-white shadow-warm transition-transform duration-200 hover:-translate-y-1">
            <div className="relative"><Img src={t.photo ?? site?.photo} alt={t.species} className={cn("h-40 w-full object-cover", !t.photo && "opacity-60 grayscale")} />{!t.photo && <span className="absolute inset-0 grid place-items-center text-xs font-bold text-forest">Awaiting planting photo</span>}<div className="absolute left-2 top-2"><VerificationBadge status={t.verification} /></div></div>
            <div className="p-3.5">
              <p className="font-heading text-lg font-bold text-forest">{t.species}</p>
              <p className="font-mono text-[11px] font-bold text-forest/60">{t.id}</p>
              <div className="mt-2 space-y-0.5 text-xs text-muted-foreground"><p className="flex items-center gap-1"><MapPin size={11} />{site?.name}, {site?.state}</p><p>{partner?.org} • planted {fmtDate(t.plantedDate)}</p><p>Stage: <b className="text-forest">{stage(t)}</b>{t.heightCm ? ` • ${t.heightCm} cm` : ""}</p></div>
              <div className="mt-3 flex gap-2"><Button size="sm" variant="outline" className="flex-1 rounded-full" onClick={() => setSel(t)} data-testid={`forest-timeline-${t.id}`}>Growth timeline</Button><Button size="sm" className="flex-1 rounded-full bg-forest" onClick={() => setCert(t)} data-testid={`forest-certificate-${t.id}`}>Certificate</Button></div>
            </div>
          </div>); })}
      </div>
      <Sheet open={Boolean(sel)} onOpenChange={(v) => !v && setSel(null)}><SheetContent className="w-full overflow-y-auto sm:max-w-md">{sel && <div className="p-1"><SheetTitle className="font-heading text-xl text-forest">{sel.species} • {sel.id}</SheetTitle><div className="my-3"><VerificationBadge status={sel.verification} /></div><TreeGrowthTimeline tree={sel} /></div>}</SheetContent></Sheet>
      <Dialog open={Boolean(cert)} onOpenChange={(v) => !v && setCert(null)}><DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl"><DialogTitle className="sr-only">Tree certificate</DialogTitle>{cert && <TreeCertificate tree={cert} ownerName={cust.name} site={s.sites.find((x) => x.id === cert.siteId)} partner={s.treePartners.find((x) => x.id === cert.partnerId)} productName={`a ${PRODUCT_MAP[cert.productId].name}`} />}</DialogContent></Dialog>
    </div>
  );
}

export function CustomerImpact() {
  const { cust, trees, kgDiv, orders, pickups } = useCustomer();
  const verified = trees.filter((t) => t.verification === "Wastree verified" || t.verification === "Independently audited").length;
  const co2 = orders.reduce((n, o) => n + o.items.reduce((m, l) => m + l.qty * PRODUCT_MAP[l.productId].co2Kg, 0), 0);
  const given = pickups.reduce((n, p) => n + Object.values(p.weights ?? {}).reduce((a, b) => a + (b ?? 0), 0), 0);
  const share = () => { navigator.clipboard?.writeText(`I've funded ${trees.length} trees and diverted ~${Math.round(kgDiv)} kg of waste with @Wastree — One Sale, One Tree 🌳 wastree.com`).catch(() => undefined); toast.success("Impact card text copied — share it on social media"); };
  return (
    <div>
      <PageTitle title="My Impact" sub="Personal stats from your orders and pickups." />
      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Waste diverted" value={kg(kgDiv)} estimated icon={Recycle} />
          <StatCard label="CO₂ avoided" value={kg(co2)} estimated icon={Leaf} />
          <StatCard label="Trees funded" value={trees.length} icon={TreeDeciduous} tone="leaf" />
          <StatCard label="Trees verified" value={verified} icon={Award} tone="forest" />
          <StatCard label="Waste you gave us" value={kg(given)} sub="Partner-weighed at your door" />
          <StatCard label="Reward points" value={cust.points} tone="terracotta" />
        </div>
        <div>
          <div className="relative overflow-hidden rounded-3xl bg-forest p-7 text-sand shadow-warm-lg" data-testid="impact-share-card">
            <TreeDeciduous size={160} className="absolute -bottom-6 -right-6 text-white/5" />
            <Logo dark />
            <p className="mt-6 text-sm text-sand/70">{cust.name} has</p>
            <p className="font-heading text-5xl font-bold">{trees.length} trees</p>
            <p className="text-sm text-sand/80">funded • <b className="text-leaf">{verified} verified</b></p>
            <p className="mt-3 text-lg font-bold">~{Math.round(kgDiv)} kg waste diverted <span className="rounded bg-white/10 px-1.5 text-[10px] uppercase tracking-wider">Estimated</span></p>
            <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">One Sale, One Tree • wastree.com</p>
          </div>
          <Button className="mt-3 w-full rounded-full bg-terracotta hover:bg-[#B04F2A]" onClick={share} data-testid="impact-share-button"><Share2 size={15} className="mr-2" />Share my impact card</Button>
        </div>
      </div>
    </div>
  );
}

export function CustomerWaste() {
  const { cust, pickups, schedulePickup } = useCustomer();
  const [cats, setCats] = useState<WasteCatKey[]>(["PET"]);
  const [slot, setSlot] = useState("10 AM – 12 PM");
  const toggle = (k: WasteCatKey) => setCats((c) => (c.includes(k) ? c.filter((x) => x !== k) : [...c, k]));
  const book = () => { if (!cats.length) { toast.error("Pick at least one waste type"); return; } const p = schedulePickup({ name: cust.name, phone: cust.phone, address: cust.address, city: cust.city, categories: cats, slot, customerId: cust.id }); toast.success(`Pickup ${p.id} scheduled for tomorrow, ${slot}`); };
  return (
    <div>
      <PageTitle title="Give Your Waste" sub="Schedule a home pickup, earn reward points, redeem them at checkout." />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <div className="rounded-2xl border border-forest/10 bg-white p-5 shadow-warm">
          <p className="font-bold text-forest">Schedule a pickup</p>
          <p className="text-xs text-muted-foreground">{cust.address}</p>
          <Label className="mt-4 block">What are you giving?</Label>
          <div className="mt-1 flex flex-wrap gap-2">{WASTE_CATS.map((c) => <button key={c.key} onClick={() => toggle(c.key)} data-testid={`give-cat-${c.key.toLowerCase()}`} className={cn("rounded-full border px-3 py-1 text-xs font-bold", cats.includes(c.key) ? "border-leaf bg-leaf-soft text-forest" : "border-forest/20 text-muted-foreground")}>{c.short}</button>)}</div>
          <Label className="mt-4 block">Slot (tomorrow)</Label>
          <div className="mt-1 grid grid-cols-3 gap-2">{["8 – 10 AM", "10 AM – 12 PM", "2 – 4 PM"].map((x) => <button key={x} onClick={() => setSlot(x)} className={cn("rounded-xl border py-2 text-xs font-semibold", slot === x ? "border-forest bg-leaf-soft" : "border-forest/15")}>{x}</button>)}</div>
          <Button className="mt-5 w-full rounded-full bg-forest" onClick={book} data-testid="give-schedule-button">Schedule pickup</Button>
          <div className="mt-5 rounded-xl bg-terracotta-soft p-3 text-sm"><p className="font-bold text-terracotta">{cust.points} reward points</p><p className="text-xs text-muted-foreground">Earn ~1 point per ₹5 of waste value + 1 point per ₹100 spent. Redeem up to 30% off at checkout.</p></div>
        </div>
        <div className="rounded-2xl border border-forest/10 bg-white p-5 shadow-warm">
          <p className="mb-2 font-bold text-forest">Your pickups</p>
          {pickups.length === 0 && <p className="text-sm text-muted-foreground">No pickups yet.</p>}
          {pickups.map((p) => <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-forest/8 py-2.5"><div><IdLink id={p.id} /><p className="text-xs text-muted-foreground">{p.categories.join(", ")} • {fmtDate(p.scheduledFor)} • {p.slot}</p></div><div className="flex items-center gap-2">{p.pointsAwarded ? <span className="text-xs font-bold text-leaf">+{p.pointsAwarded} pts</span> : null}<StatusBadge status={p.status} /></div></div>)}
        </div>
      </div>
    </div>
  );
}

export function CustomerProfile() {
  const { cust, s, markNotifsRead } = useCustomer();
  const notifs = s.notifs.filter((n) => n.role === "customer");
  return (
    <div>
      <PageTitle title="Profile" />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-forest/10 bg-white p-5 shadow-warm">
          <div className="grid gap-3 sm:grid-cols-2"><div><Label>Name</Label><Input className="mt-1" defaultValue={cust.name} /></div><div><Label>Phone</Label><Input className="mt-1" defaultValue={`+91 ${cust.phone.slice(0, 5)} ${cust.phone.slice(5)}`} /></div></div>
          <div className="mt-3"><Label>Email</Label><Input className="mt-1" defaultValue={cust.email} /></div>
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Saved addresses</p>
          <div className="mt-2 space-y-2"><div className="rounded-xl border border-leaf/40 bg-leaf-soft p-3 text-sm"><b>Home (default)</b><p className="text-xs text-muted-foreground">{cust.address}</p></div><div className="rounded-xl border border-forest/12 p-3 text-sm"><b>Office</b><p className="text-xs text-muted-foreground">7th floor, One BKC, Bandra Kurla Complex, Mumbai 400051</p></div></div>
          <Button className="mt-4 rounded-full bg-forest" onClick={() => toast.success("Profile saved")} data-testid="profile-save-button">Save changes</Button>
        </div>
        <div className="rounded-2xl border border-forest/10 bg-white p-5 shadow-warm">
          <div className="mb-2 flex items-center justify-between"><p className="flex items-center gap-2 font-bold text-forest"><Bell size={16} />Notifications</p><button className="text-xs font-bold text-terracotta" onClick={() => markNotifsRead("customer")}>Mark all read</button></div>
          {notifs.map((n) => <div key={n.id} className={cn("border-t border-forest/8 py-2.5", !n.read && "bg-leaf-soft/40")}><p className="text-sm font-bold text-forest">{n.title}</p><p className="text-xs text-muted-foreground">{n.body}</p><p className="text-[10px] text-forest/50">{timeAgo(n.date)}</p></div>)}
        </div>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">{PRODUCTS.length} products in catalogue • member since {fmtDate(cust.since)}</p>
    </div>
  );
}
