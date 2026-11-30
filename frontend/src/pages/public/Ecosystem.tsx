import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Building2, CheckCircle2, ChevronDown, Factory, Handshake, Leaf, Recycle, ShieldCheck, Sprout, Store, Truck, Users, Warehouse } from "lucide-react";
import { toast } from "sonner";
import { useWastree } from "@/store/store";
import SCHEMES from "@/data/schemes.json";
import { RATE_NOTE, RATE_ROWS } from "@/data/ratecard";
import { PRODUCT_MAP } from "@/data/products";
import type { PartnerApplication } from "@/data/types";
import { cn } from "@/lib/utils";
import { Citation, ClaimBadge } from "@/components/common/Citation";
import { PageTitle } from "@/components/common/Bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const wrap = "mx-auto w-full max-w-7xl px-4 py-8 md:px-6";
const card = "rounded-2xl border border-forest/10 bg-white p-5 shadow-warm";
const th = "p-3 text-left text-[11px] font-bold uppercase tracking-wider text-forest";
const td = "p-3 align-top";
const C = (...ids: string[]) => <Citation ids={ids} />;
const NV = () => <span className="ml-1 inline-block align-middle"><ClaimBadge status="Needs verification" /></span>;
const EST = () => <span className="ml-1 inline-block align-middle"><ClaimBadge status="Estimate" /></span>;

/** Mock form: creates a record in Admin > Partner Applications. */
export function ApplicationForm({ type, fields, testid }: { type: PartnerApplication["type"]; fields: string[]; testid: string }) {
  const { submitApplication } = useWastree();
  const [vals, setVals] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string | null>(null);
  if (done) return <div className="py-8 text-center" data-testid={`${testid}-success`}><CheckCircle2 size={38} className="mx-auto text-leaf" /><p className="mt-2 font-heading text-xl font-bold text-forest">Application {done} received</p><p className="text-sm text-muted-foreground">It is now in Admin, Partner Applications.</p></div>;
  return (
    <div className="space-y-3" data-testid={testid}>
      {fields.map((f, i) => (
        <div key={f}><Label>{f}</Label>
          {f.toLowerCase().includes("details") || f.toLowerCase().includes("materials")
            ? <Textarea className="mt-1" value={vals[f] ?? ""} onChange={(e) => setVals({ ...vals, [f]: e.target.value })} data-testid={`${testid}-field-${i}`} />
            : <Input className="mt-1" value={vals[f] ?? ""} onChange={(e) => setVals({ ...vals, [f]: e.target.value })} data-testid={`${testid}-field-${i}`} />}
        </div>
      ))}
      <Button className="w-full rounded-full bg-forest" data-testid={`${testid}-submit`} onClick={() => {
        const name = vals[fields[0]]?.trim(); const area = vals[fields[1]]?.trim();
        if (!name || !area) { toast.error(`Please add ${fields[0].toLowerCase()} and ${fields[1].toLowerCase()}`); return; }
        const details = fields.slice(2).map((f) => `${f}: ${vals[f] ?? "-"}`).join("; ");
        setDone(submitApplication({ type, name, area, details })); toast.success("Application submitted");
      }}>Submit</Button>
    </div>
  );
}

const STAGES: { stage: string; icon: typeof Truck; controls: string; partner: ReactNode; govt: ReactNode; csr: ReactNode; kpi: string }[] = [
  { stage: "Collection", icon: Truck, controls: "Rate card, grade specs, pickup schedule, lot ID", partner: "Waste-picker collectives (e.g. Stree Mukti Sanghatana, Proposed partner), Wastree Kabadi Points, bulk waste generators", govt: <>NAMASTE (ID, PPE, PMJAY, vehicle subsidy up to ₹5 lakh for collectives){C("R40")}; SWM Rules 2026 create paying demand{C("R33")}</>, csr: <>Collector welfare via Wastree Foundation; brand-funded take-back with floor prices (ITC x SWaCH template, Benchmark){C("R37")}</>, kpi: "kg/month by stream; % clean lots; collector income uplift" },
  { stage: "Aggregation and sorting", icon: Warehouse, controls: "Hub sorting, weighment, data", partner: "BMC dry waste centres, Recykal marketplace (Proposed partners)", govt: <>SBM-U 2.0 MRF partnerships<NV />; MIIPS 2025{C("R46")}</>, csr: "-", kpi: "Sort yield %; residue % to recyclers" },
  { stage: "Processing", icon: Factory, controls: "Shredder, sheet press, moulders, CNC, QC", partner: "Registered recyclers: Banyan Nation (rHDPE), Attero / E-Parisaraa / Namo eWaste (e-waste parts), rPET mills, Panipat textile recyclers (Proposed partners)", govt: <>Startup India Seed Fund{C("R42")}; CGTMSE{C("R43")}; MIIPS interest subsidy{C("R46")}</>, csr: <>Plastic EPR certificates (minor){C("R49")}</>, kpi: "kg processed per labour hour; machine uptime" },
  { stage: "Design and manufacturing", icon: Recycle, controls: "All design IP, sample approval, AQL inspection", partner: "Artisan enterprises (EcoKaari-type, Benchmark), women SHGs", govt: <>Maharashtra Startup Policy 2025 patent and quality reimbursements{C("R45")}</>, csr: "Skilling CSR via Foundation", kpi: "GM % by SKU; defect rate" },
  { stage: "Sales", icon: Store, controls: "Brand, pricing, wastree.com, key accounts", partner: "Amazon Karigar, Flipkart Samarth, ONDC, GeM (planned), gifting platforms (Proposed partners)", govt: <>Maharashtra Startup Week pilot work orders up to ₹25 lakh{C("R45")}</>, csr: "CSR vendor orders", kpi: "B2B share; repeat rate; CAC; DSO" },
  { stage: "Logistics", icon: Truck, controls: "Routing, packaging", partner: "EV cargo fleets, couriers", govt: "-", csr: "-", kpi: "Cost per pickup; on-time %" },
  { stage: "Tree planting", icon: Sprout, controls: "Tree-per-order ledger, partner choice", partner: <>SankalpTaru (₹149, geo-tagged){C("R29")}, Grow Billion Trees (₹299, 3 yrs care){C("R30")}, Grow-Trees (₹85, project-level){C("R28")} (Proposed partners)</>, govt: <>Green Credit Programme relevant only to client restoration; credits non-tradable{C("R47")}</>, csr: "CSR plantations with Wastree recycled tree guards", kpi: "Allocated vs planted; survival % at 1, 3, 5 yrs" },
  { stage: "Verification", icon: ShieldCheck, controls: "Public impact ledger, annual third-party audit", partner: "CA firm, independent plantation auditor", govt: "SWM portal reporting", csr: "BRSR/ESG reports for clients", kpi: "Audit findings; traceability coverage %" },
];

export function HowItWorks() {
  return (
    <div className={wrap}>
      <PageTitle title="How it works" sub="Eight stages. Wastree controls quality and data at each one, and plugs into partners and schemes that already exist." />
      <div className="flex flex-col gap-3 lg:flex-row lg:overflow-x-auto lg:pb-3" data-testid="value-chain">
        {STAGES.map((s0, i) => {
          const Icon = s0.icon;
          return (
            <div key={s0.stage} className={cn(card, "relative lg:min-w-[300px]")} data-testid={`stage-${i + 1}`}>
              <p className="flex items-center gap-2 font-heading text-lg font-bold text-forest"><span className="grid h-8 w-8 place-items-center rounded-full bg-forest text-xs text-sand">{i + 1}</span><Icon size={17} className="text-leaf" />{s0.stage}</p>
              <dl className="mt-3 space-y-2 text-xs leading-relaxed">
                <div><dt className="font-bold uppercase tracking-wider text-terracotta">What Wastree controls</dt><dd>{s0.controls}</dd></div>
                <div><dt className="font-bold uppercase tracking-wider text-terracotta">Partner integrated</dt><dd>{s0.partner}</dd></div>
                <div><dt className="font-bold uppercase tracking-wider text-terracotta">Government scheme support</dt><dd>{s0.govt}</dd></div>
                <div><dt className="font-bold uppercase tracking-wider text-terracotta">CSR/EPR support</dt><dd>{s0.csr}</dd></div>
                <div><dt className="font-bold uppercase tracking-wider text-terracotta">KPI</dt><dd>{s0.kpi}</dd></div>
              </dl>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Real organisations are named as Proposed partners or Benchmarks only. No partnership is signed and no endorsement is implied.</p>
    </div>
  );
}

const PARTNER_CARDS = [
  { t: "Kabadiwalas and Kabadi Points", give: "Clean, colour-sorted lots", get: "Posted rates above local kabadi rates, weekly pickup, same-day UPI", ctrl: "Grade spec sheet, QR lot tags, 5% random QC" },
  { t: "Waste-picker collectives", give: "Steady volumes from dry waste centres", get: "Floor prices, NAMASTE enrolment help, Foundation insurance (planned)", ctrl: "Contracts, contamination % on every lot" },
  { t: "Bulk waste generators", give: "Segregated dry waste", get: "SWM Rules 2026 compliant pickup, handover records, reports", ctrl: "Monthly service contract, weighment slips" },
  { t: "Registered recyclers", give: "rHDPE, rPET fabric, de-hazarded e-waste parts", get: "Steady offtake, residue fractions", ctrl: "Invoices required for every e-waste part" },
  { t: "Artisan partners", give: "Hand skills: weaving, patchwork, rugs", get: "Job-work orders at fair rates", ctrl: "Sample approval, AQL inspection" },
  { t: "Tree partners", give: "Planting and three years of monitoring", get: "Per-tree fees", ctrl: "Geo-tagged photos, 6/12/24/36 month checks, annual audit" },
];

export function Partners() {
  return (
    <div className={wrap}>
      <PageTitle title="Partners and ecosystem" sub="We don't compete with the people already doing this work. We plug into them." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {PARTNER_CARDS.map((p) => (
          <div key={p.t} className={card} data-testid="partner-card"><p className="flex items-center gap-2 font-heading text-lg font-bold text-forest"><Handshake size={17} className="text-leaf" />{p.t}</p>
            <p className="mt-2 text-xs"><b>What they give Wastree:</b> {p.give}</p><p className="mt-1 text-xs"><b>What Wastree gives them:</b> {p.get}</p><p className="mt-1 text-xs"><b>How we keep quality in control:</b> {p.ctrl}</p></div>
        ))}
      </div>
      <section className="mt-10">
        <h2 className="font-heading text-2xl font-bold text-forest">Models we learned from (Benchmarks)</h2>
        <ul className="mt-3 space-y-2 text-sm" data-testid="models-learned">
          <li>SWaCH Pune: 3,850+ members, over 70% women, serving 40 lakh+ citizens{C("R35")}; member income reported as ₹6,000 to ₹8,000/month{C("R36")} and ₹16,000 to ₹20,000/month{C("R38")} (different workloads).</li>
          <li>SWaCH x ITC: 4,000+ MT of multi-layer plastic sourced in Pune since 2019 with a brand-funded floor price{C("R37")}.</li>
          <li>Hasiru Dala: 11,300+ occupational ID cards{C("R39")}.</li>
          <li>Mumbai: 46 BMC dry waste centres run by about 30 organisations, 96 vehicles, about 800 informal workers, 52,295 MT received in 2022 (The Circulate Initiative citing BMC){C("R34")}<NV /></li>
          <li>Kabadiwalla Connect Chennai: about 2,000 kabadiwallas on the platform, 500 tons of PET collected 2014 to 2017{C("R34")}<NV /></li>
        </ul>
      </section>
      <section className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Link to="/kabadi-point"><Button className="w-full rounded-full bg-forest" data-testid="cta-kabadi">Become a Kabadi Point</Button></Link>
        {(["Supplier", "Artisan", "Tree partner"] as const).map((t) => <PartnerEnquiry key={t} type={t} />)}
      </section>
    </div>
  );
}

function PartnerEnquiry({ type }: { type: "Supplier" | "Artisan" | "Tree partner" }) {
  const [open, setOpen] = useState(false);
  const label = type === "Supplier" ? "Supply partner enquiry" : type === "Artisan" ? "Artisan partner enquiry" : "Tree partner enquiry";
  return (
    <div>
      <Button variant="outline" className="w-full rounded-full border-forest/30 text-forest" onClick={() => setOpen(!open)} data-testid={`cta-${type.toLowerCase().replace(" ", "-")}`}>{label}<ChevronDown size={14} className="ml-1" /></Button>
      {open && <div className={cn(card, "mt-2")}><ApplicationForm type={type} fields={["Organisation name", "Area", "Details"]} testid={`form-${type.toLowerCase().replace(" ", "-")}`} /></div>}
    </div>
  );
}

export function RateCardTable() {
  return (
    <div className="overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm">
      <table className="w-full text-sm" data-testid="rate-card-table">
        <thead className="bg-sand-card"><tr><th className={th}>Material</th><th className={th}>Mumbai benchmark (₹/kg)</th><th className={th}>Wastree buy rate, clean sorted grade (₹/kg)</th></tr></thead>
        <tbody>{RATE_ROWS.map((r) => (
          <tr key={r.key} className="border-t border-forest/8"><td className={td}>{r.material}</td>
            <td className={td}>{r.benchmark === "Needs verification" ? <ClaimBadge status="Needs verification" /> : r.benchmark}{r.refs.length > 0 && C(...r.refs)}</td>
            <td className={td}>{r.buy}{!r.notBought && !r.adminSet && <EST />}</td></tr>
        ))}</tbody>
      </table>
      <p className="p-3 text-xs text-muted-foreground">{RATE_NOTE}</p>
    </div>
  );
}

export function KabadiPoint() {
  return (
    <div className={wrap}>
      <PageTitle title="Become a Wastree Kabadi Point" sub="A franchise-style programme for existing kabadiwalas and waste-picker SHGs in Bhiwandi, Thane, Kalyan and Mumbai suburbs." />
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-5">
          <div className={card}><h2 className="font-heading text-xl font-bold text-forest">The offer</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              <li>Posted buy rates 10% to 20% above local kabadi rates for clean, colour-sorted grades<EST /></li>
              <li>Weekly guaranteed pickup, digital weighing slips, same-day UPI settlement</li>
              <li>Co-branded signage</li>
              <li>Help enrolling in NAMASTE (ID card, PPE, Ayushman Bharat-PMJAY){C("R40")}</li>
              <li>Group accident insurance via Wastree Foundation (planned)</li>
            </ul></div>
          <div className={card}><h2 className="font-heading text-xl font-bold text-forest">The rules</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              <li>Grade spec sheet; discount or rejection for contamination; random QC on 5% of lots; QR lot IDs</li>
              <li>Code of conduct: no child labour, PPE use; annual audit</li>
              <li>Partners remain free to sell all other materials elsewhere</li>
            </ul>
            <p className="mt-3 text-sm font-semibold text-forest">Targets: 10 Kabadi Points in Year 1, 40 by Year 3<EST /></p></div>
          <RateCardTable />
        </div>
        <div className={cn(card, "h-fit")}><h2 className="mb-3 font-heading text-xl font-bold text-forest">Apply</h2>
          <ApplicationForm type="Kabadi Point" fields={["Name", "Area", "Materials handled", "Monthly kg", "UPI", "ID status (NAMASTE)"]} testid="kabadi-form" /></div>
      </div>
    </div>
  );
}

export function CollectionServices() {
  return (
    <div className={wrap}>
      <PageTitle title="Collection Services for bulk waste generators" sub="Compliant dry-waste pickup, handover records, monthly waste reports and a BRSR-friendly impact summary." />
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-4">
          <div className={card}><h2 className="font-heading text-xl font-bold text-forest">Solid Waste Management Rules 2026{C("R33")}</h2>
            <p className="mt-2 text-sm">Notified 27 Jan 2026, in force 1 April 2026. Bulk waste generators (20,000 sq m+ floor area, or 40,000 L/day+ water use, or 100 kg/day+ waste) must register on the central portal, segregate into four streams, and take responsibility for waste they don't process.</p></div>
          <div className={card}><h2 className="font-heading text-xl font-bold text-forest">What Wastree offers</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm"><li>Compliant dry-waste pickup</li><li>Handover records</li><li>Monthly waste reports</li><li>BRSR-friendly impact summary</li></ul>
            <p className="mt-3 rounded-xl bg-terracotta-soft p-3 text-sm text-forest" data-testid="ebwgr-note">Wastree does <b>not</b> issue EBWGR certificates (only the local body can).</p>
            <p className="mt-3 text-sm font-semibold text-forest">Pricing: ₹3,000 to ₹8,000/month per client<EST /></p>
            <Link to="/product/4-stream-segregation-bin-station" className="mt-2 inline-block text-sm font-bold text-leaf underline">Need bins? See the 4-Stream Segregation Bin Station</Link></div>
        </div>
        <div className={cn(card, "h-fit")}><h2 className="mb-3 font-heading text-xl font-bold text-forest">Enquire</h2>
          <ApplicationForm type="Bulk generator" fields={["Society or campus name", "Area", "Type (society, campus, IT park, hotel, school)", "Estimated kg/day"]} testid="collection-form" /></div>
      </div>
    </div>
  );
}

export function ForBusiness() {
  const lines = [
    { t: "Corporate gift kits", d: "A tracked tree per kit and an impact card. Diwali pre-order from July.", to: "/product/corporate-gift-kit", icon: Leaf },
    { t: "Recycled-plastic infrastructure", d: "Benches, SWM-ready 4-stream bin stations, tree guards, signage, kids' benches.", to: "/shop?c=Infrastructure", icon: Building2 },
    { t: "Collection services", d: "Compliant dry-waste pickup for societies, campuses and hotels.", to: "/collection-services", icon: Truck },
    { t: "CSR packages", d: "Workshops, collection drives and infrastructure mapped to Schedule VII.", to: "/csr", icon: Users },
  ];
  const slabs = ["W14", "W07", "W08", "W09", "W12", "W13"].map((id) => PRODUCT_MAP[id]);
  return (
    <div className={wrap}>
      <PageTitle title="Wastree for Business" sub="Four lines for companies, developers, societies and CSR teams." />
      <div className="grid gap-4 md:grid-cols-2">
        {lines.map((l) => { const I = l.icon; return <Link key={l.t} to={l.to} className={cn(card, "transition-transform duration-200 hover:-translate-y-1")} data-testid="b2b-line"><p className="flex items-center gap-2 font-heading text-xl font-bold text-forest"><I size={18} className="text-leaf" />{l.t}</p><p className="mt-1 text-sm text-muted-foreground">{l.d}</p></Link>; })}
      </div>
      <h2 className="mt-10 font-heading text-2xl font-bold text-forest">B2B price slabs</h2>
      <div className="mt-3 overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm">
        <table className="w-full text-sm" data-testid="b2b-slabs"><thead className="bg-sand-card"><tr><th className={th}>Product</th><th className={th}>B2B price</th><th className={th}>MOQ</th><th className={th}>Slabs</th><th className={th}>Lead time</th><th className={th}>Logo</th></tr></thead>
          <tbody>{slabs.map((p) => <tr key={p.id} className="border-t border-forest/8"><td className={td}><Link to={`/product/${p.slug}`} className="font-semibold text-forest hover:underline">{p.name}</Link></td><td className={td}>₹{p.b2bPriceLabel}</td><td className={td}>{p.moq}</td><td className={td}>{p.slabs.map((s0) => `${s0.minQty}+: ${s0.discount}% off`).join(" • ")}</td><td className={td}>{p.leadDays} days</td><td className={td}>Yes</td></tr>)}</tbody></table>
      </div>
      <p className="mt-3 text-sm font-semibold text-forest">Payment terms 30 to 60 days for approved accounts</p>
      <Link to="/login"><Button variant="outline" className="mt-4 rounded-full border-forest/30 text-forest" data-testid="b2b-dealer-login">B2B portal login (demo: GreenNest Décor)</Button></Link>
    </div>
  );
}

export function CSR() {
  return (
    <div className={wrap}>
      <PageTitle title="CSR and ESG" sub="Products and services for CSR projects, plus a Foundation for welfare and skilling." />
      <div className="grid gap-4 md:grid-cols-4" data-testid="csr-market">
        {[["₹34,908.75 crore", "CSR spend FY 2023-24", ["R18"]], ["₹40,794 crore", "CSR disclosed FY 2024-25", ["R19"]], ["₹2,483.27 crore", "Environmental sustainability CSR FY24", ["R20"]], ["about 17.4%", "Maharashtra share of FY24 CSR (Secondary source)", ["R21"]]].map(([v, l, r]) => (
          <div key={l as string} className={card}><p className="font-heading text-2xl font-bold text-forest">{v as string}{C(...(r as string[]))}</p><p className="text-xs text-muted-foreground">{l as string}</p></div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className={card}><h2 className="font-heading text-xl font-bold text-forest">Wastree Pvt Ltd</h2><p className="mt-1 text-sm">Sells products and services to CSR projects as a vendor (no CSR registration needed).</p></div>
        <div className={card}><h2 className="font-heading text-xl font-bold text-forest">Wastree Foundation (Section 8, planned)</h2><p className="mt-1 text-sm">Runs collector welfare, SHG skilling and community plantations. It needs CSR-1 and 12A/80G, and an independent Section 8 company needs a three-year track record to be a CSR implementing agency{C("R50")}. So in Years 1 to 3 the Foundation works as a sub-partner to established agencies.</p></div>
      </div>
      <h2 className="mt-8 font-heading text-2xl font-bold text-forest">Three CSR packages</h2>
      <div className="mt-3 grid gap-4 md:grid-cols-3">
        {[["Employee upcycling workshops plus gifts", "Skill development, environmental sustainability"], ["Branded society collection drives with a kg-diverted certificate", "Sanitation, environmental sustainability, livelihood"], ["Recycled-plastic benches, bin stations and tree guards for schools, parks and developer projects", "Environmental sustainability, women empowerment (SHG-made parts)"]].map(([t, h], i) => (
          <div key={t} className={card} data-testid={`csr-package-${i + 1}`}><p className="font-heading text-lg font-bold text-forest">({String.fromCharCode(97 + i)}) {t}</p><p className="mt-2 text-xs"><b>Schedule VII heads:</b> {h}</p></div>
        ))}
      </div>
      <Button className="mt-6 rounded-full bg-forest" data-testid="csr-report-download" onClick={() => window.print()}>Download mock CSR Impact Report</Button>
    </div>
  );
}

const STATUS_TONE = (s0: string) => s0.startsWith("Active") || s0.startsWith("In force") ? "Sourced" : "Needs verification";

export function Funding() {
  return (
    <div className={wrap}>
      <PageTitle title="Funding roadmap" sub="Schemes relevant to a Maharashtra Pvt Ltd circular startup. Confirm in official guidelines before applying." />
      <div className="overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm">
        <table className="w-full text-sm" data-testid="schemes-table"><thead className="bg-sand-card"><tr>{["Scheme", "Agency", "Benefit", "Eligibility", "Wastree stage", "Status", "Citation"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>{SCHEMES.verified.map((x) => (
            <tr key={x.id} className="border-t border-forest/8"><td className={cn(td, "font-semibold text-forest")}>{x.scheme}</td><td className={td}>{x.agency}</td><td className={td}>{x.benefit}</td><td className={td}>{x.eligibility}</td><td className={td}>{x.stage}</td>
              <td className={td}><span className="text-xs font-semibold">{x.status}</span><div className="mt-1"><ClaimBadge status={x.refs.length ? STATUS_TONE(x.status) : "Needs verification"} /></div></td>
              <td className={td}>{x.refs.length ? C(...x.refs) : <ClaimBadge status="Needs verification" />}</td></tr>
          ))}</tbody></table>
      </div>
      <h2 className="mt-8 font-heading text-2xl font-bold text-forest">Sequencing</h2>
      <ol className="mt-3 grid gap-3 md:grid-cols-4" data-testid="funding-sequence">{SCHEMES.sequence.map((s0) => <li key={s0.when} className={card}><p className="font-bold text-terracotta">{s0.when}</p><p className="mt-1 text-sm">{s0.what}</p></li>)}</ol>
      <p className="mt-4 rounded-xl bg-leaf-soft p-4 text-sm text-forest" data-testid="stacking-rule"><b>Stacking rule:</b> {SCHEMES.stackingRule}</p>
      <h2 className="mt-8 font-heading text-2xl font-bold text-forest">Schemes to verify before applying</h2>
      <div className="mt-3 flex flex-wrap gap-2" data-testid="schemes-to-verify">{SCHEMES.toVerify.map((t) => <span key={t} className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-white px-3 py-1.5 text-xs">{t}<ClaimBadge status="Needs verification" /></span>)}</div>
    </div>
  );
}

const COMPLIANCE: [string, ReactNode, string][] = [
  ["Company", "Wastree Pvt Ltd (DPIIT needs Pvt Ltd/LLP/partnership)", "Planned"],
  ["Udyam, GST, DPIIT recognition", "Registrations", "Planned"],
  ["MPCB Consent to Establish/Operate", "Before commissioning shredding/heating", "Planned"],
  ["Plastic waste processor registration (CPCB EPR portal via MPCB)", <>PWM Rules and EPR guidelines{C("R48")}</>, "Planned once recycling at scale"],
  ["SWM Rules 2026 central portal", <>Register as dry-waste collector/processor{C("R33")}</>, "Planned"],
  ["E-Waste (Management) Rules 2022", "Only registered entities dismantle; Wastree buys parts with invoices", "Policy"],
  ["Battery Waste Management Rules 2022", <>Refurbisher registration needed for cell reuse{C("R11")}</>, "Not applicable (power bank dropped)"],
  ["Hazardous Waste Rules (tyre EPR)", "Pyrolysis is regulated; furniture earns no EPR credit", "Policy: no pyrolysis"],
  ["BIS registration for electronics", "Use only BIS-registered LED kits", "Policy"],
  ["Wastree Foundation (Section 8), 12A/80G, CSR-1", <>For CSR implementing role{C("R50")}</>, "Planned (Year 1); direct CSR from Year 3-4"],
];

export function Compliance() {
  return (
    <div className={wrap}>
      <PageTitle title="Compliance" sub="Wastree holds no licences yet. Every registration below is planned or a policy we follow." />
      <div className="overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm">
        <table className="w-full text-sm" data-testid="compliance-table"><thead className="bg-sand-card"><tr><th className={th}>Item</th><th className={th}>Requirement</th><th className={th}>Wastree status</th></tr></thead>
          <tbody>{COMPLIANCE.map(([i, r, st]) => <tr key={i} className="border-t border-forest/8"><td className={cn(td, "font-semibold text-forest")}>{i}</td><td className={td}>{r}</td><td className={td}><span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", st.startsWith("Planned") ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-700")} data-testid="compliance-status">{st}</span></td></tr>)}</tbody></table>
      </div>
    </div>
  );
}

const FAQS: [string, ReactNode][] = [
  ["Is every tree planted immediately?", "No. Each order allocates one tree straight away. It is planted in the next suitable planting window (usually the monsoon), then monitored for three years with checks at 6, 12, 24 and 36 months. Track its status with the tree ID."],
  ["Why one tree per order, not per item?", "One tree per order keeps the promise honest and affordable, so we can fund three years of care for each tree instead of planting many that are not looked after. B2B gift kits plant one tree per kit."],
  ["Do you dismantle e-waste?", "No. Only registered entities may dismantle e-waste. Wastree buys de-hazarded parts (keycaps, PCB offcuts) from registered recyclers, with invoices."],
  ["Are your products food-safe?", "Only the glass tumblers are for drinking. HDPE trays are not for direct food contact: use the food-contact liner supplied."],
  ["Are partner names official partners?", "No. Real organisations on this site are Proposed partners or Benchmarks. Nothing is signed and no endorsement is implied. Portal data uses Partner A, B and C."],
  ["How do I verify my tree?", <>Enter your tree ID on the <Link to="/track" className="font-bold text-leaf underline">Track</Link> page to see its status: Allocated, Partner reported, Wastree verified or Independently audited, plus growth checks. Independent studies show survival of 54% to 67%{C("R31", "R32")}, so we publish actual survival yearly.</>],
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 md:px-6">
      <PageTitle title="Frequently asked questions" />
      <div className="space-y-2">{FAQS.map(([q, a], i) => (
        <div key={i} className={card}><button className="flex w-full items-center justify-between text-left font-bold text-forest" onClick={() => setOpen(open === i ? null : i)} data-testid={`faq-q-${i}`}>{q}<ChevronDown size={16} className={cn("transition-transform duration-200", open === i && "rotate-180")} /></button>
          {open === i && <p className="mt-2 text-sm text-muted-foreground" data-testid={`faq-a-${i}`}>{a}</p>}</div>
      ))}</div>
    </div>
  );
}
