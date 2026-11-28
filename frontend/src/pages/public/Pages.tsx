import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { Building2, CheckCircle2, ClipboardCheck, Factory, HandCoins, Leaf, Lock, Mail, Recycle, ShieldCheck, Sprout, Truck, UploadCloud, Users } from "lucide-react";
import { toast } from "sonner";
import { useWastree } from "@/store/store";
import { metrics, monthly, catRows, CHART } from "@/lib/metrics";
import { inNumber } from "@/lib/format";
import { CITIES, DEMO_USERS, ROLE_HOME, ROLE_LABEL, WASTE_CATS } from "@/data/constants";
import type { Role, WasteCatKey } from "@/data/types";
import { ARTISAN_PHOTOS, TREE_PHOTOS } from "@/data/seed";
import { cn } from "@/lib/utils";
import { StatCard } from "@/components/common/StatCard";
import { EstimatedChip, PageTitle, SectionHeading } from "@/components/common/Bits";
import { VerificationBadge } from "@/components/common/VerificationBadge";
import { Img } from "@/components/common/Img";
import { IdLink } from "@/components/common/IdLink";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function Impact() {
  const { s } = useWastree();
  const m = metrics(s);
  const rows = monthly(s);
  const cats = catRows(m.byCat);
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
      <PageTitle title="Transparent impact" sub="Every number is computed live from the underlying records. Claims without a verified record are marked Estimated." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Waste collected" value={`${inNumber(m.wasteKg)} kg`} estimated icon={Recycle} testid="impact-waste" sub="Partner-weighed at pickup" />
        <StatCard label="Waste diverted via products" value={`${inNumber(m.kgDiverted)} kg`} estimated icon={Factory} sub="Per-product estimate × units sold" />
        <StatCard label="CO₂ avoided" value={`${inNumber(m.co2)} kg`} estimated icon={Leaf} sub="Lifecycle estimate vs virgin material" />
        <StatCard label="Products sold" value={inNumber(m.productsSold)} icon={HandCoins} sub="B2C + B2B units" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4" data-testid="impact-tree-counts">
        <StatCard label="Trees allocated" value={inNumber(m.allocated)} sub="1 per product line sold" tone="default" />
        <StatCard label="Trees planted" value={inNumber(m.planted)} sub="Partner reported or better" tone="leaf" />
        <StatCard label="Trees verified" value={inNumber(m.verified)} sub={`incl. ${m.audited} independently audited`} tone="forest" />
        <StatCard label="Trees surviving" value={inNumber(m.surviving)} sub={`${m.dead} dead — all replaced`} tone="terracotta" />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm">
          <p className="mb-2 flex items-center gap-2 font-bold text-forest">Waste collected per month (kg) <EstimatedChip /></p>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={rows}><CartesianGrid stroke={CHART.grid} vertical={false} /><XAxis dataKey="m" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="waste" name="Waste kg" fill={CHART.forest} radius={[6, 6, 0, 0]} /></BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm">
          <p className="mb-2 font-bold text-forest">Collected by category</p>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart><Pie data={cats} dataKey="kg" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={2}>{cats.map((c) => <Cell key={c.key} fill={c.color} />)}</Pie><Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} /></PieChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="mt-4 rounded-2xl border border-forest/10 bg-white p-4 shadow-warm">
        <p className="mb-2 font-bold text-forest">Trees allocated vs planted per month</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={rows}><CartesianGrid stroke={CHART.grid} vertical={false} /><XAxis dataKey="m" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} /><Bar dataKey="trees" name="Allocated" fill={CHART.sand} radius={[6, 6, 0, 0]} /><Bar dataKey="planted" name="Planted" fill={CHART.leaf} radius={[6, 6, 0, 0]} /></BarChart>
        </ResponsiveContainer>
      </div>
      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-forest/10 bg-white p-6 shadow-warm">
          <SectionHeading overline="Verification process" title="Four levels, every tree" />
          <ol className="space-y-4">
            {([["Allocated", "A sale funds the tree. Species and site are reserved."], ["Partner reported", "The plantation partner uploads a geo-tagged, time-stamped photo from the field."], ["Wastree verified", "Our team checks GPS falls inside an approved site, the date is plausible, and the photo is not a duplicate."], ["Independently audited", "A third-party auditor samples trees on field visits; sampled trees carry an audit ID."]] as const).map(([v, d]) => (
              <li key={v} className="flex gap-3"><VerificationBadge status={v} /><p className="text-sm text-muted-foreground">{d}</p></li>
            ))}
          </ol>
          <p className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-900">Rejected uploads (e.g. "GPS outside approved site", "duplicate photo") are sent back and a replacement tree is allocated — the customer link is kept.</p>
        </div>
        <div className="rounded-2xl border border-forest/10 bg-white p-6 shadow-warm">
          <SectionHeading overline="Methodology" title="How we count" />
          <ul className="space-y-2.5 text-sm leading-relaxed text-muted-foreground">
            <li><b className="text-forest">Waste collected</b> is the sum of partner-reported kg per category at doorstep; hub re-weighing typically shows a ±5% variance.</li>
            <li><b className="text-forest">Waste diverted</b> uses a per-product material estimate (e.g. Tyre Ottoman ≈ 7.5 kg) multiplied by units sold.</li>
            <li><b className="text-forest">CO₂ avoided</b> is an <i>estimate</i> comparing recycled vs virgin material production — not a certified carbon credit.</li>
            <li><b className="text-forest">Surviving trees</b> = planted − declared dead. Every dead tree triggers a free replacement.</li>
          </ul>
          <Img src={TREE_PHOTOS[2]} alt="Established sapling" className="mt-4 h-40 w-full rounded-xl object-cover" />
        </div>
      </section>
    </div>
  );
}

export function RequestPickup() {
  const { s, schedulePickup, me } = useWastree();
  const cust = me?.role === "customer" ? s.customers.find((c) => c.email === me.email) : undefined;
  const [name, setName] = useState(cust?.name ?? "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState(cust?.address ?? "");
  const [city, setCity] = useState(cust?.city ?? "Mumbai");
  const [type, setType] = useState<"Household" | "Office">("Household");
  const [cats, setCats] = useState<WasteCatKey[]>(["PET"]);
  const [slot, setSlot] = useState("10 AM – 12 PM");
  const [created, setCreated] = useState<string | null>(null);
  const toggle = (k: WasteCatKey) => setCats((c) => (c.includes(k) ? c.filter((x) => x !== k) : [...c, k]));
  const submit = () => {
    if (!name.trim() || !address.trim() || !/^\d{10}$/.test(phone.replace(/\D/g, "").slice(-10)) || cats.length === 0) {
      toast.error("Please fill name, a 10-digit phone, address and at least one waste type"); return;
    }
    const p = schedulePickup({ name, phone, address, city, categories: cats, slot, source: type, customerId: cust?.id });
    setCreated(p.id);
    toast.success(`Pickup ${p.id} requested`);
  };
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 md:px-6 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <PageTitle title="Request a pickup" sub="For households and offices across Mumbai, Thane, Pune, Bengaluru and Delhi NCR. Free above 5 kg." />
        <Img src={ARTISAN_PHOTOS[0]} alt="Sorting waste" className="h-64 w-full rounded-3xl object-cover shadow-warm-lg" />
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
          {[[Truck, "Doorstep pickup"], [ClipboardCheck, "Weighed in front of you"], [Sprout, "Reward points"]].map(([I, t]) => { const Icon = I as typeof Truck; return <div key={t as string} className="rounded-xl bg-white p-3 shadow-warm"><Icon size={18} className="mx-auto text-leaf" /><p className="mt-1 font-semibold text-forest">{t as string}</p></div>; })}
        </div>
      </div>
      <div className="rounded-3xl border border-forest/10 bg-white p-6 shadow-warm">
        {created ? (
          <div className="py-8 text-center" data-testid="pickup-request-success">
            <CheckCircle2 size={44} className="mx-auto text-leaf" />
            <p className="mt-3 font-heading text-2xl font-bold text-forest">Pickup requested</p>
            <p className="mt-1 text-sm text-muted-foreground">Request <IdLink id={created} /> is in the system. Wastree will assign a pickup partner and you'll get a call 30 minutes before the slot.</p>
            <Button variant="outline" className="mt-5 rounded-full" onClick={() => setCreated(null)}>Request another</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex gap-2">{(["Household", "Office"] as const).map((t) => <button key={t} onClick={() => setType(t)} className={cn("flex-1 rounded-xl border py-2.5 text-sm font-bold", type === t ? "border-forest bg-forest text-sand" : "border-forest/15 text-forest")} data-testid={`pickup-type-${t.toLowerCase()}`}>{t}</button>)}</div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><Label htmlFor="pn">Name</Label><Input id="pn" className="mt-1" value={name} onChange={(e) => setName(e.target.value)} placeholder={type === "Office" ? "Company / contact name" : "Your name"} data-testid="pickup-name-input" /></div>
              <div><Label htmlFor="pp">Phone</Label><Input id="pp" className="mt-1" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98XXXXXXXX" data-testid="pickup-phone-input" /></div>
            </div>
            <div><Label htmlFor="pa">Address</Label><Textarea id="pa" className="mt-1" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Flat, society, street, area" data-testid="pickup-address-input" /></div>
            <div><Label>City</Label><div className="mt-1 flex flex-wrap gap-2">{CITIES.map((c) => <button key={c.city} onClick={() => setCity(c.city)} className={cn("rounded-full border px-3 py-1 text-xs font-bold", city === c.city ? "border-forest bg-forest text-sand" : "border-forest/20 text-forest")}>{c.city}</button>)}</div></div>
            <div><Label>Waste types</Label><div className="mt-1 flex flex-wrap gap-2" data-testid="pickup-categories">{WASTE_CATS.map((c) => <button key={c.key} onClick={() => toggle(c.key)} data-testid={`pickup-cat-${c.key.toLowerCase()}`} className={cn("rounded-full border px-3 py-1 text-xs font-bold", cats.includes(c.key) ? "border-leaf bg-leaf-soft text-forest" : "border-forest/20 text-muted-foreground")}>{c.short}</button>)}</div></div>
            <div><Label>Preferred slot (tomorrow)</Label><div className="mt-1 grid grid-cols-3 gap-2">{["8 – 10 AM", "10 AM – 12 PM", "12 – 2 PM", "2 – 4 PM", "4 – 6 PM"].map((x) => <button key={x} onClick={() => setSlot(x)} className={cn("rounded-xl border py-2 text-xs font-semibold", slot === x ? "border-forest bg-leaf-soft text-forest" : "border-forest/15")}>{x}</button>)}</div></div>
            <Button className="h-12 w-full rounded-full bg-forest text-base" onClick={submit} data-testid="pickup-submit-button">Request pickup</Button>
          </div>
        )}
      </div>
    </div>
  );
}

export function About() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 md:px-6">
      <p className="overline-label">About Wastree</p>
      <h1 className="mt-2 max-w-3xl font-heading text-4xl font-bold leading-tight tracking-tight text-forest md:text-5xl">India throws away 62 million tonnes a year. We think it's raw material.</h1>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Img src={ARTISAN_PHOTOS[1]} alt="Artisan at work" className="h-80 w-full rounded-3xl object-cover shadow-warm-lg" />
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>Wastree started in 2024 in a Bhiwandi godown with one shredder and a belief: waste becomes valuable the moment it's traceable. We built a network of pickup partners, a sorting and production hub, and partnerships with plantation NGOs.</p>
          <p>Our promise is simple — <b className="text-forest">One Sale, One Tree</b>. But a promise is only as good as its proof, so every tree carries a public verification status and every product a QR back to its waste.</p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            {[[Users, "15 pickup partners", "Earning per-kg, paid weekly over UPI"], [Factory, "1 production hub", "Bhiwandi, Thane district"], [Sprout, "3 planting partners", "6 sites across MH, KA, UK"], [ShieldCheck, "4-level verification", "Including independent audits"]].map(([I, t, d]) => { const Icon = I as typeof Users; return <div key={t as string} className="rounded-xl bg-white p-3 shadow-warm"><Icon size={17} className="text-leaf" /><p className="mt-1 font-bold text-forest">{t as string}</p><p className="text-xs">{d as string}</p></div>; })}
          </div>
        </div>
      </div>
    </div>
  );
}

function EnquiryForm({ kind }: { kind: "b2b" | "partner" }) {
  const [sent, setSent] = useState(false);
  const [org, setOrg] = useState(""); const [email, setEmail] = useState(""); const [msg, setMsg] = useState("");
  if (sent) return <div className="py-10 text-center" data-testid={`${kind}-enquiry-success`}><CheckCircle2 size={40} className="mx-auto text-leaf" /><p className="mt-2 font-heading text-xl font-bold text-forest">Thanks — we'll be in touch within 2 working days.</p></div>;
  return (
    <div className="space-y-3">
      <div><Label>{kind === "b2b" ? "Company name" : "Name / organisation"}</Label><Input className="mt-1" value={org} onChange={(e) => setOrg(e.target.value)} data-testid={`${kind}-enquiry-org`} /></div>
      <div><Label>Email</Label><Input className="mt-1" type="email" value={email} onChange={(e) => setEmail(e.target.value)} data-testid={`${kind}-enquiry-email`} /></div>
      <div><Label>{kind === "b2b" ? "What do you need? (products, quantity, branding)" : "Tell us about you (area, vehicle, or plantation capacity)"}</Label><Textarea className="mt-1" value={msg} onChange={(e) => setMsg(e.target.value)} data-testid={`${kind}-enquiry-message`} /></div>
      <Button className="w-full rounded-full bg-forest" data-testid={`${kind}-enquiry-submit`} onClick={() => { if (!org.trim() || !/\S+@\S+\.\S+/.test(email)) { toast.error("Please add a name and a valid email"); return; } setSent(true); toast.success("Enquiry sent"); }}>Send enquiry</Button>
    </div>
  );
}

export function B2BPage() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 md:px-6 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <p className="overline-label">Wastree for Business</p>
        <h1 className="mt-2 font-heading text-4xl font-bold tracking-tight text-forest">Bulk upcycled goods with a CSR story built in</h1>
        <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
          {["Dealer pricing from 35% below retail with MOQ slabs (e.g. 12% off above 500 units)", "Logo branding, custom colours and packaging", "GST invoices, 30-day credit for approved dealers", "A corporate forest: every unit funds a tree, with a downloadable CSR / ESG report", "Sell us your e-waste: certified data destruction and recycling certificates"].map((x) => <li key={x} className="flex gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-leaf" />{x}</li>)}
        </ul>
        <Link to="/login"><Button variant="outline" className="mt-6 rounded-full border-forest/30 text-forest" data-testid="b2b-dealer-login">Dealer login (demo: GreenNest Décor)</Button></Link>
      </div>
      <div className="rounded-3xl border border-forest/10 bg-white p-6 shadow-warm"><p className="mb-3 flex items-center gap-2 font-heading text-xl font-bold text-forest"><Building2 size={19} /> B2B enquiry</p><EnquiryForm kind="b2b" /></div>
    </div>
  );
}

export function PartnerPage() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 md:px-6 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <p className="overline-label">Partner with us</p>
        <h1 className="mt-2 font-heading text-4xl font-bold tracking-tight text-forest">Collect waste. Plant trees. Get paid fairly.</h1>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-white p-4 shadow-warm"><Truck className="text-leaf" size={20} /><p className="mt-2 font-bold text-forest">Pickup partners</p><p className="mt-1 text-xs text-muted-foreground">PET ₹18/kg • HDPE ₹22/kg • E-waste ₹45/kg • Paper ₹10/kg, plus streak and monthly target bonuses. KYC in one day.</p></div>
          <div className="rounded-2xl bg-white p-4 shadow-warm"><UploadCloud className="text-leaf" size={20} /><p className="mt-2 font-bold text-forest">Plantation partners</p><p className="mt-1 text-xs text-muted-foreground">₹120 per tree at verified planting, ₹30 per verified growth check, with a mobile field app for geo-tagged uploads.</p></div>
        </div>
        <Img src={TREE_PHOTOS[1]} alt="Planting a sapling" className="mt-4 h-52 w-full rounded-3xl object-cover" />
      </div>
      <div className="rounded-3xl border border-forest/10 bg-white p-6 shadow-warm"><p className="mb-3 font-heading text-xl font-bold text-forest">Apply to partner</p><EnquiryForm kind="partner" /></div>
    </div>
  );
}

const ROLE_ICON: Record<Role, typeof Users> = { customer: Leaf, dealer: Building2, pickup: Truck, warehouse: Factory, treepartner: Sprout, admin: ShieldCheck };

export function Login() {
  const { login, loginAs } = useWastree();
  const navigate = useNavigate();
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [err, setErr] = useState("");
  const submit = () => {
    const r = login(email, pw);
    if (!r.ok || !r.role) { setErr("Invalid email or password. All demo accounts use password demo123."); return; }
    toast.success(`Welcome — signed in as ${ROLE_LABEL[r.role]}`);
    navigate(ROLE_HOME[r.role]);
  };
  return (
    <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 md:px-6 lg:grid-cols-[1fr_1.4fr]">
      <div className="rounded-3xl bg-forest p-7 text-sand shadow-warm-lg">
        <Logo dark />
        <h1 className="mt-8 font-heading text-3xl font-bold">Sign in to Wastree</h1>
        <p className="mt-1 text-sm text-sand/70">Demo prototype — every account uses the password <b className="text-leaf">demo123</b>.</p>
        <div className="mt-6 space-y-3">
          <div><Label htmlFor="em" className="text-sand/80">Email</Label><div className="relative mt-1"><Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-forest/50" /><Input id="em" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="customer@wastree.com" className="h-11 bg-white pl-9 text-foreground" data-testid="login-email-input" /></div></div>
          <div><Label htmlFor="pw" className="text-sand/80">Password</Label><div className="relative mt-1"><Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-forest/50" /><Input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="demo123" className="h-11 bg-white pl-9 text-foreground" data-testid="login-password-input" /></div></div>
          {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-800" data-testid="login-error">{err}</p>}
          <Button className="h-11 w-full rounded-full bg-leaf text-forest-deep hover:bg-[#3E8E41] hover:text-white" onClick={submit} data-testid="login-submit-button">Sign in</Button>
        </div>
      </div>
      <div>
        <p className="overline-label">Explore as…</p>
        <h2 className="mt-1 font-heading text-3xl font-bold text-forest">Pick a role — one click, no password</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {DEMO_USERS.map((u) => {
            const Icon = ROLE_ICON[u.role];
            return (
              <button key={u.role} data-testid={`demo-role-${u.role}`} onClick={() => { loginAs(u.role); toast.success(`Exploring as ${u.name}`); navigate(ROLE_HOME[u.role]); }}
                className="group flex items-start gap-3 rounded-2xl border border-forest/12 bg-white p-4 text-left shadow-warm transition-all duration-200 hover:-translate-y-1 hover:border-leaf hover:shadow-warm-lg">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-leaf-soft text-forest transition-colors duration-200 group-hover:bg-forest group-hover:text-leaf"><Icon size={20} /></span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-terracotta">{ROLE_LABEL[u.role]}</span>
                  <span className="block font-heading text-lg font-bold text-forest">{u.name}</span>
                  <span className="block text-xs text-muted-foreground">{u.blurb}</span>
                  <span className="mt-1 block font-mono text-[10px] text-forest/50">{u.email} • {u.city}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
