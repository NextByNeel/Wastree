import { Link } from "react-router-dom";
import { ArrowRight, Factory, Leaf, Recycle, ShieldCheck, ShoppingBag, Sprout, Truck, Building2 } from "lucide-react";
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
  const featured = ["P4", "P1", "P3", "P6"].map((id) => PRODUCTS.find((p) => p.id === id)!);

  const counters = [
    { label: "Waste collected", value: Math.round(m.wasteKg), suffix: " kg", est: true, testid: "counter-waste" },
    { label: "Products sold", value: m.productsSold, suffix: "", est: false, testid: "counter-products" },
    { label: "Trees planted", value: m.planted, suffix: "", est: false, testid: "counter-planted" },
    { label: "Trees verified", value: m.verified, suffix: "", est: false, testid: "counter-verified" },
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
              <Link to="/track"><Button variant="outline" className="h-12 rounded-full border-forest/30 bg-white px-6 text-base text-forest hover:bg-leaf-soft" data-testid="hero-track-cta">Track a tree <ArrowRight size={16} className="ml-1.5" /></Button></Link>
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
                <p className="font-heading text-2xl font-bold">{m.verified.toLocaleString("en-IN")} trees verified across 6 sites</p>
              </div>
            </div>
            <div className="animate-float absolute -left-4 top-8 w-52 rounded-2xl border border-forest/10 bg-white p-3 shadow-warm-lg max-sm:hidden">
              <Img src={PRODUCTS[3].image} alt="Tyre Ottoman Seat" className="h-28 w-full rounded-xl object-cover" />
              <p className="mt-2 text-xs font-bold text-forest">Tyre Ottoman Seat</p>
              <p className="text-[11px] text-muted-foreground">1 truck tyre → 1 seat → 1 tree</p>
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

      {/* How it works */}
      <section className="mx-auto w-full max-w-7xl px-4 py-12 md:px-6">
        <SectionHeading overline="How it works" title="From your bin to a verified forest" sub="One unbroken, traceable chain — every ID in it is public." />
        <div className="grid gap-4 md:grid-cols-4">
          {[
            { icon: Truck, t: "We collect", d: "Pickup partners collect sorted waste from homes, offices and corporates — weighed and logged at the doorstep." },
            { icon: Factory, t: "We upcycle", d: "At our Bhiwandi hub, waste is batched, cleaned and crafted into serialised designer products." },
            { icon: ShoppingBag, t: "You buy", d: "Each product carries a QR code that traces back to the exact waste batches and pickups it came from." },
            { icon: Sprout, t: "We plant & verify", d: "A partner plants your tree with a geo-tagged photo; Wastree verifies it and you watch it grow." },
          ].map((x, i) => (
            <div key={x.t} className="relative rounded-2xl border border-forest/10 bg-white p-5 shadow-warm">
              <span className="absolute right-4 top-4 font-heading text-4xl font-bold text-forest/10">0{i + 1}</span>
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-forest text-leaf"><x.icon size={20} /></span>
              <p className="mt-4 font-heading text-xl font-bold text-forest">{x.t}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{x.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto w-full max-w-7xl px-4 py-10 md:px-6">
        <SectionHeading overline="Featured" title="Designer goods with a past" right={<Link to="/shop" className="text-sm font-bold text-forest underline decoration-leaf underline-offset-4">View all 10 products</Link>} />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* CTAs */}
      <section className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-10 md:grid-cols-2 md:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-forest p-8 text-sand shadow-warm-lg">
          <Recycle className="absolute -right-6 -top-6 text-white/5" size={180} />
          <p className="overline-label !text-leaf">Earn with Wastree</p>
          <h3 className="mt-2 font-heading text-3xl font-bold">Become a Pickup Partner</h3>
          <p className="mt-2 max-w-sm text-sm text-sand/75">Transparent per-kg rates (e-waste ₹45/kg), weekly UPI payouts, streak bonuses and a simple phone app.</p>
          <Link to="/partner"><Button className="mt-5 rounded-full bg-leaf text-forest-deep hover:bg-[#3E8E41] hover:text-white" data-testid="cta-become-pickup-partner">Apply as partner</Button></Link>
        </div>
        <div className="relative overflow-hidden rounded-3xl bg-terracotta p-8 text-white shadow-warm-lg">
          <Building2 className="absolute -right-6 -top-6 text-white/10" size={180} />
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/80">For business</p>
          <h3 className="mt-2 font-heading text-3xl font-bold">Become a Dealer</h3>
          <p className="mt-2 max-w-sm text-sm text-white/85">Bulk pricing, MOQ slabs, logo branding, GST invoicing — and a corporate forest with a CSR / ESG report.</p>
          <Link to="/b2b"><Button className="mt-5 rounded-full bg-white text-terracotta hover:bg-sand" data-testid="cta-become-dealer">Explore B2B</Button></Link>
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
              Allocated → Partner reported → Wastree verified → Independently audited. Impact numbers are labelled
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
