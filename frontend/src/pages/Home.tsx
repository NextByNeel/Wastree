import { Link } from "react-router-dom";
import { Store, Users, ArrowRight, Factory, Leaf, Recycle, ShieldCheck, ShoppingBag, Sprout, Truck, Building2 } from "lucide-react";
import { useWastree } from "@/store/store";
import { metrics } from "@/lib/metrics";
import { PRODUCTS } from "@/data/products";
import { TREE_PHOTOS, ARTISAN_PHOTOS } from "@/data/seed";
import { Counter } from "@/components/common/Counter";
import { ProductCard } from "@/components/common/ProductCard";
import { EstimatedChip, SectionHeading } from "@/components/common/Bits";
import { Img } from "@/components/common/Img";
import { Citation } from "@/components/common/Citation";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { s } = useWastree();
  const m = metrics(s);
  const featured = ["W22", "W01", "W02", "W18", "W17", "W29"].map((id) => PRODUCTS.find((p) => p.id === id)!);

  const counters = [
    { label: "Waste collected", value: Math.round(m.wasteKg), suffix: " kg", est: true, testid: "counter-waste" },
    { label: "Products sold", value: m.productsSold, suffix: "", est: true, testid: "counter-products" },
    { label: "Trees planted", value: m.planted, suffix: "", est: true, testid: "counter-planted" },
    { label: "Trees verified", value: m.verified, suffix: "", est: true, testid: "counter-verified" },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 pb-14 pt-10 md:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
          <div className="animate-fade-up">
            <p className="overline-label inline-flex items-center gap-1.5"><Sprout size={13} className="text-leaf" /> Upcycled in India • Tracked to the tree</p>
            <h1 className="mt-4 font-heading text-5xl font-bold leading-[1.02] tracking-tight text-forest md:text-[68px]">
              Waste in. Design out.<br /><span className="italic text-leaf">A tree for every order.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">
              We collect waste through kabadiwalas, waste-picker collectives and bulk generators, upcycle it at our Bhiwandi hub,
              and fund one tree planted and monitored for three years for every order.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/shop"><Button className="h-12 rounded-full bg-forest px-6 text-base hover:bg-forest-deep" data-testid="hero-shop-cta"><ShoppingBag size={17} className="mr-2" />Shop upcycled</Button></Link>
              <Link to="/b2b"><Button variant="outline" className="h-12 rounded-full border-forest/30 bg-white px-6 text-base text-forest hover:bg-leaf-soft" data-testid="hero-b2b-cta">For Business <ArrowRight size={16} className="ml-1.5" /></Button></Link>
              <Link to="/kabadi-point"><Button variant="outline" className="h-12 rounded-full border-terracotta/40 bg-white px-6 text-base text-terracotta hover:bg-terracotta-soft" data-testid="hero-kabadi-cta">Become a Kabadi Point</Button></Link>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4" data-testid="live-counters">
              {counters.map((c) => (
                <div key={c.label} data-testid={c.testid} className="rounded-2xl border border-forest/10 bg-white/80 p-3.5 shadow-warm">
                  <p className="text-2xl font-extrabold tracking-tight text-forest"><Counter value={c.value} />{c.suffix}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">{c.label}{c.est && <EstimatedChip />}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative min-h-[420px]">
            <div className="absolute inset-0 overflow-hidden rounded-[2rem] shadow-warm-lg">
              <Img src={TREE_PHOTOS[0]} alt="Community plantation team planting saplings" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/80 via-forest-deep/10 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-sand">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-leaf">Live from the field</p>
                <p className="font-heading text-2xl font-bold">{m.verified.toLocaleString("en-IN")} trees verified across 6 sites (simulated)</p>
              </div>
            </div>
            <div className="animate-float absolute -left-4 top-8 w-52 rounded-2xl border border-forest/10 bg-white p-3 shadow-warm-lg max-sm:hidden">
              <Img src={featured[0].image} alt="Upcycled Tyre Ottoman" className="h-28 w-full rounded-xl object-cover" />
              <p className="mt-2 text-xs font-bold text-forest">Upcycled Tyre Ottoman</p>
              <p className="text-[11px] text-muted-foreground">1 car tyre, 1 seat, 1 tree per order</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why this matters: cited national stats */}
      <section className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6" data-testid="why-this-matters">
        <SectionHeading overline="Why this matters" title="India's waste, by the numbers" sub="Every figure links to its source on our Research page." right={<Link to="/research" className="text-sm font-bold text-forest underline decoration-leaf underline-offset-4" data-testid="home-read-research">Read our research</Link>} />
        <div className="grid gap-3 md:grid-cols-4">
          {[
            { v: "41,36,188 TPA", l: "Plastic waste generated, 2022-23", ids: ["R1"] },
            { v: "13.98 lakh MT to ~6.19 MMT", l: "E-waste: CPCB FY25 vs NITI Aayog 2024 (range)", ids: ["R4", "R5"] },
            { v: "7,073 kTPA", l: "Textile waste generated", ids: ["R7"] },
            { v: "1.5 to 2 MT a year", l: "Waste tyres", ids: ["R10"] },
          ].map((x) => <div key={x.l} className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm"><p className="text-xl font-extrabold text-forest">{x.v}<Citation ids={x.ids} /></p><p className="mt-1 text-xs text-muted-foreground">{x.l}</p></div>)}
        </div>
      </section>

      {/* Integrate, don't compete */}
      <section className="mx-auto w-full max-w-7xl px-4 py-12 md:px-6" data-testid="integrate-section">
        <SectionHeading overline="Integrate, don't compete" title="We plug into the people already doing this work" />
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: Store, t: "Kabadiwalas", d: "Already buy scrap in every ward.", w: "Wastree adds posted rates for clean grades, weekly pickup and same-day UPI." },
            { icon: Users, t: "Waste-picker collectives", d: "Run dry waste centres and door-to-door collection.", w: "Wastree adds floor prices and NAMASTE enrolment help." },
            { icon: Building2, t: "Bulk waste generators", d: "Societies, campuses and hotels with new SWM 2026 duties.", w: "Wastree adds compliant pickup, handover records and reports." },
            { icon: Factory, t: "Registered recyclers", d: "Process plastics, PET and e-waste legally.", w: "Wastree buys their output (rHDPE, rPET, de-hazarded parts) with invoices." },
            { icon: Recycle, t: "Artisan partners", d: "Weave, stitch and patch by hand.", w: "Wastree adds design, job-work orders and AQL inspection." },
            { icon: Sprout, t: "Tree partners", d: "Plant and care for saplings.", w: "Wastree adds a tree-per-order ledger and public verification." },
          ].map((x) => (
            <div key={x.t} className="rounded-2xl border border-forest/10 bg-white p-5 shadow-warm">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest text-leaf"><x.icon size={18} /></span>
              <p className="mt-3 font-heading text-lg font-bold text-forest">{x.t}</p>
              <p className="mt-1 text-sm text-muted-foreground">{x.d}</p>
              <p className="mt-1 text-sm font-semibold text-forest">{x.w}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works: 8 stages */}
      <section className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
        <SectionHeading overline="How it works" title="Eight stages, one traceable chain" right={<Link to="/how-it-works" className="text-sm font-bold text-forest underline decoration-leaf underline-offset-4" data-testid="home-how-it-works">See every stage</Link>} />
        <ol className="grid grid-cols-2 gap-3 md:grid-cols-4" data-testid="home-stages">
          {["Collection", "Aggregation and sorting", "Processing", "Design and manufacturing", "Sales", "Logistics", "Tree planting", "Verification"].map((t, i) => (
            <li key={t}><Link to="/how-it-works" className="flex items-center gap-3 rounded-2xl border border-forest/10 bg-white p-4 shadow-warm transition-transform duration-200 hover:-translate-y-0.5"><span className="font-heading text-3xl font-bold text-forest/20">0{i + 1}</span><span className="font-bold text-forest">{t}</span></Link></li>
          ))}
        </ol>
      </section>

      {/* Featured */}
      <section className="mx-auto w-full max-w-7xl px-4 py-10 md:px-6">
        <SectionHeading overline="Featured" title="Designer goods with a past" right={<Link to="/shop" className="text-sm font-bold text-forest underline decoration-leaf underline-offset-4">View all 30 products</Link>} />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* B2B strip */}
      <section className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-terracotta p-8 text-white shadow-warm-lg" data-testid="home-b2b-strip">
          <Building2 className="absolute -right-6 -top-6 text-white/10" size={180} />
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/80">For business</p>
          <h3 className="mt-2 font-heading text-3xl font-bold">Gift kits, benches, SWM-ready bin stations and tree guards</h3>
          <p className="mt-2 max-w-xl text-sm text-white/85">A tracked tree per gift kit, recycled-plastic infrastructure for societies and campuses, and Collection Services for bulk waste generators.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/b2b"><Button className="rounded-full bg-white text-terracotta hover:bg-sand" data-testid="cta-explore-b2b">Explore For Business</Button></Link>
            <Link to="/collection-services"><Button variant="outline" className="rounded-full border-white/50 bg-transparent text-white hover:bg-white/10" data-testid="cta-collection-services">Collection Services</Button></Link>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="mx-auto w-full max-w-7xl px-4 py-10 md:px-6">
        <div className="grid items-center gap-8 rounded-3xl border border-forest/10 bg-white p-6 shadow-warm md:grid-cols-[1fr_1.2fr] md:p-10">
          <Img src={ARTISAN_PHOTOS[2]} alt="Craft lead inspecting upcycled products" className="h-64 w-full rounded-2xl object-cover" />
          <div>
            <p className="overline-label"><ShieldCheck size={13} className="mr-1 inline text-leaf" />Verification, not vibes</p>
            <h3 className="mt-2 font-heading text-3xl font-bold text-forest">Every tree has a status you can check</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Allocated, Partner reported, Wastree verified, Independently audited. Impact numbers are labelled
              "Estimated" unless backed by a verified field record.
            </p>
            <Link to="/impact" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-forest underline decoration-leaf underline-offset-4">
              See our methodology <ArrowRight size={14} />
            </Link>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground"><Leaf size={12} className="text-leaf" />{m.audited} trees independently audited so far</p>
          </div>
        </div>
      </section>
    </div>
  );
}
