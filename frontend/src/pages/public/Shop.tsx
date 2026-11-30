import { useMemo, useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Heart, Leaf, Lightbulb, Minus, Plus, ShoppingBag, TreeDeciduous } from "lucide-react";
import { toast } from "sonner";
import { IDEA_BANK, PRODUCTS, PRODUCT_BY_SLUG, PRODUCT_MAP } from "@/data/products";
import { WASTE_CATS } from "@/data/constants";
import type { Product } from "@/data/types";
import { useWastree } from "@/store/store";
import { inr } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ProductCard } from "@/components/common/ProductCard";
import { EmptyState, EstimatedChip, PageTitle } from "@/components/common/Bits";
import { Citation, ClaimBadge } from "@/components/common/Citation";
import { Img } from "@/components/common/Img";
import { TransformationJourney } from "@/components/products/TransformationJourney";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const PRICE_BANDS = [
  { k: "all", label: "Any price", min: 0, max: Infinity },
  { k: "u500", label: "Under ₹500", min: 0, max: 499 },
  { k: "500-1500", label: "₹500 to ₹1,500", min: 500, max: 1500 },
  { k: "1500-5000", label: "₹1,500 to ₹5,000", min: 1501, max: 5000 },
  { k: "5000+", label: "Above ₹5,000", min: 5001, max: Infinity },
];
const SEGMENTS = [{ k: "all", l: "B2C and B2B" }, { k: "b2c", l: "For homes (B2C)" }, { k: "b2b", l: "For business (B2B)" }];
const isB2C = (p: Product) => p.buyable && !p.b2bOnly && /both|b2c/i.test(p.segment);
const isB2B = (p: Product) => !/^b2c$/i.test(p.segment);

const chip = (active: boolean) =>
  cn("rounded-full border px-3 py-1.5 text-xs font-bold transition-colors duration-200",
    active ? "border-forest bg-forest text-sand" : "border-forest/20 bg-white text-forest hover:bg-leaf-soft");

export function Shop() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const cat = params.get("c") ?? "all";
  const waste = params.get("w") ?? "all";
  const price = params.get("p") ?? "all";
  const seg = params.get("s") ?? "all";
  const set = (k: string, v: string) => { const n = new URLSearchParams(params); if (v === "all") n.delete(k); else n.set(k, v); setParams(n, { replace: true }); };
  const categories = Array.from(new Set(PRODUCTS.map((p) => p.category)));
  const streams = WASTE_CATS.filter((c) => PRODUCTS.some((p) => p.wasteStream === c.key));

  const list = useMemo(() => {
    const band = PRICE_BANDS.find((b) => b.k === price) ?? PRICE_BANDS[0];
    return PRODUCTS.filter((p) =>
      (cat === "all" || p.category === cat) &&
      (waste === "all" || p.wasteStream === waste) &&
      (seg === "all" || (seg === "b2c" ? isB2C(p) : isB2B(p))) &&
      p.b2cPrice >= band.min && p.b2cPrice <= band.max &&
      (!q || `${p.name} ${p.wasteInput}`.toLowerCase().includes(q.toLowerCase())));
  }, [cat, waste, price, seg, q]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
      <PageTitle title="Shop upcycled" sub="30 products designed from India's waste streams. Every order plants 1 tree, planted and monitored for three years." />
      <div className="mb-6 space-y-3 rounded-2xl border border-forest/10 bg-white/70 p-4 shadow-warm">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products or waste type" className="h-10 bg-white" data-testid="shop-search-input" />
        <div className="flex flex-wrap gap-2" data-testid="shop-filter-stream">
          <button className={chip(waste === "all")} onClick={() => set("w", "all")} data-testid="filter-waste-all">All waste streams</button>
          {streams.map((w) => <button key={w.key} className={chip(waste === w.key)} onClick={() => set("w", w.key)} data-testid={`filter-waste-${w.key.toLowerCase()}`}>{w.short}</button>)}
        </div>
        <div className="flex flex-wrap gap-2" data-testid="shop-filter-category">
          {["all", ...categories].map((c) => <button key={c} className={chip(cat === c)} onClick={() => set("c", c)} data-testid={`filter-cat-${c.toLowerCase().replace(/[^a-z]/g, "")}`}>{c === "all" ? "All categories" : c}</button>)}
        </div>
        <div className="flex flex-wrap gap-2">
          {SEGMENTS.map((s0) => <button key={s0.k} className={chip(seg === s0.k)} onClick={() => set("s", s0.k)} data-testid={`filter-seg-${s0.k}`}>{s0.l}</button>)}
          <span className="mx-1 w-px bg-forest/15" />
          {PRICE_BANDS.map((b) => <button key={b.k} className={chip(price === b.k)} onClick={() => set("p", b.k)} data-testid={`filter-price-${b.k}`}>{b.label}</button>)}
        </div>
      </div>
      {list.length === 0 ? (
        <EmptyState title="No products match these filters" body="Try a different waste stream or price band." action={<Button variant="outline" onClick={() => { setParams({}); setQ(""); }}>Clear filters</Button>} />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4" data-testid="shop-grid">
          {list.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
      <section className="mt-14 rounded-3xl border border-dashed border-forest/25 bg-sand/40 p-6" data-testid="idea-bank">
        <p className="overline-label flex items-center gap-1.5"><Lightbulb size={13} /> Idea Bank</p>
        <h2 className="mt-1 font-heading text-2xl font-bold text-forest">Coming next</h2>
        <p className="mt-1 text-sm text-muted-foreground">Concepts in design. Not for sale yet.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {IDEA_BANK.map((i) => <span key={i} className="rounded-full border border-forest/15 bg-white px-3 py-1.5 text-xs font-semibold text-forest/80" data-testid="idea-bank-item">{i}</span>)}
        </div>
      </section>
    </div>
  );
}

/** Old /shop/:id URLs: P8 was the discontinued power bank; other ids redirect by slug where possible. */
export function LegacyProductRedirect() {
  const { id } = useParams();
  if (id === "P8" || id === "upcycled-cell-power-bank") return <Discontinued />;
  const p = id ? PRODUCT_MAP[id] ?? PRODUCT_BY_SLUG[id] : undefined;
  return <Navigate to={p ? `/product/${p.slug}` : "/shop"} replace />;
}

export function Discontinued() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16" data-testid="product-discontinued">
      <EmptyState
        title="This product has been discontinued"
        body="The Upcycled Cell Power Bank was dropped: reusing cells needs refurbisher registration under the Battery Waste Management Rules 2022, BIS registration and carries fire risk."
        action={<Link to="/product/keycap-pcb-coaster-frame"><Button data-testid="discontinued-keycap-link">See the Keycap / PCB Frame</Button></Link>}
      />
    </div>
  );
}

export function ProductDetail() {
  const { slug } = useParams();
  const p = slug ? PRODUCT_BY_SLUG[slug] : undefined;
  const { addToCart, s, toggleWishlist } = useWastree();
  const [qty, setQty] = useState(1);
  if (slug === "upcycled-cell-power-bank") return <Discontinued />;
  if (!p) return <div className="mx-auto max-w-3xl px-4 py-16"><EmptyState title="Product not found" action={<Link to="/shop"><Button>Back to shop</Button></Link>} /></div>;
  const wished = s.wishlist.includes(p.id);
  const inStock = p.serialised ? s.units.filter((u) => u.productId === p.id && u.status === "In stock").length : s.bulkStock[p.id] ?? 0;
  const refs = p.marketBenchmark.ref;
  const b2cOk = p.buyable && !p.b2bOnly;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
      <Link to="/shop" className="mb-5 inline-flex items-center gap-1 text-sm font-bold text-forest hover:text-leaf"><ArrowLeft size={15} /> Back to shop</Link>
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative">
          <Img src={p.image} alt={p.name} className="aspect-square w-full rounded-3xl border border-forest/10 object-cover shadow-warm-lg" />
          {p.pilot && <span className="absolute left-4 top-4 rounded-full bg-terracotta px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white" data-testid="pilot-badge">Pilot / coming soon</span>}
        </div>
        <div>
          <p className="overline-label">{p.category} • {p.segment}</p>
          <h1 className="mt-1 font-heading text-4xl font-bold tracking-tight text-forest" data-testid="product-title">{p.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground" data-testid="product-made-from">Made from <b className="text-forest">{p.wasteInput}</b>. {p.differentiation}.</p>
          <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-1">
            <p className="text-3xl font-extrabold tracking-tight text-forest" data-testid="product-price">{b2cOk ? `₹${p.b2cPriceLabel}` : p.pilot ? "Not for sale yet" : "B2B only"}</p>
            <p className="text-sm text-muted-foreground" data-testid="product-b2b-price">B2B ₹{p.b2bPriceLabel} (MOQ {p.moq.toLocaleString("en-IN")})</p>
          </div>
          <p className="mt-2 text-xs text-muted-foreground" data-testid="product-benchmark">
            Market benchmark: {p.marketBenchmark.text}
            {refs === "Estimate" ? <span className="ml-1 inline-block align-middle"><ClaimBadge status="Estimate" /></span> : <Citation ids={refs} />}
          </p>
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-leaf/40 bg-leaf-soft p-3.5" data-testid="plants-tree-badge">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-forest text-leaf"><TreeDeciduous size={19} /></span>
            <div>
              <p className="text-sm font-extrabold text-forest">{p.id === "W14" ? "This order plants 1 tree per kit" : "This order plants 1 tree"}</p>
              <p className="text-xs text-muted-foreground">One tree per order, not per item. Planted and monitored for three years. Tree tier: {p.id === "W14" || !b2cOk ? "₹299 premium B2B" : "₹149 retail"} (partner tier based on {p.treeTier.split(" ")[0]} benchmark).</p>
            </div>
          </div>
          {p.wasteStream === "EWASTE" && (
            <div className="mt-3 flex gap-2 rounded-2xl border border-terracotta/30 bg-terracotta-soft p-3 text-xs text-forest" data-testid="ewaste-note">
              <AlertTriangle size={15} className="shrink-0 text-terracotta" /> Wastree buys de-hazarded parts from registered recyclers, with invoices, and does not dismantle e-waste.
            </div>
          )}
          {p.safetyNote && p.wasteStream !== "EWASTE" && <p className="mt-3 rounded-xl bg-white p-3 text-xs text-forest shadow-warm" data-testid="safety-note"><b>Safety:</b> {p.safetyNote}</p>}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-white p-3 shadow-warm"><p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Waste per unit <EstimatedChip /></p><p className="text-lg font-extrabold text-forest" data-testid="product-waste-per-unit">{p.wastePerUnit}</p></div>
            <div className="rounded-xl bg-white p-3 shadow-warm"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Made</p><p className="text-sm font-extrabold text-forest">{p.inHouseOrPartner}</p></div>
          </div>
          {b2cOk ? (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-full border border-forest/20 bg-white">
                <button aria-label="Decrease quantity" className="p-3 text-forest" onClick={() => setQty((n) => Math.max(1, n - 1))} data-testid="qty-decrease"><Minus size={14} /></button>
                <span className="w-8 text-center font-bold" data-testid="qty-value">{qty}</span>
                <button aria-label="Increase quantity" className="p-3 text-forest" onClick={() => setQty((n) => n + 1)} data-testid="qty-increase"><Plus size={14} /></button>
              </div>
              <Button className="h-12 rounded-full bg-forest px-6 hover:bg-forest-deep" data-testid="product-add-to-cart" onClick={() => { addToCart(p.id, qty); toast.success(`${qty} × ${p.name} added to cart`); }}>
                <ShoppingBag size={16} className="mr-2" /> Add to cart
              </Button>
              <Link to="/cart"><Button variant="outline" className="h-12 rounded-full border-forest/30 px-5 text-forest" data-testid="product-go-to-cart">Go to cart</Button></Link>
              <button aria-label="Wishlist" onClick={() => toggleWishlist(p.id)} className={cn("grid h-12 w-12 place-items-center rounded-full border", wished ? "border-terracotta/40 bg-terracotta-soft text-terracotta" : "border-forest/20 bg-white text-forest")} data-testid="product-wishlist"><Heart size={17} className={wished ? "fill-terracotta" : ""} /></button>
            </div>
          ) : (
            <div className="mt-6 flex flex-wrap gap-3">
              {!p.pilot && <Link to="/b2b"><Button className="h-12 rounded-full bg-forest px-6" data-testid="product-b2b-enquire">Order for business</Button></Link>}
              {p.pilot && <p className="text-sm font-semibold text-terracotta" data-testid="product-not-buyable">Sold only after load testing is complete.</p>}
            </div>
          )}
          {b2cOk && <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground"><Leaf size={12} className="text-leaf" />{inStock > 0 ? `${inStock.toLocaleString("en-IN")} in stock, ships in ${p.leadDays} days` : "Made to order, ships in 7 to 10 days"} • {inr(p.b2cPrice)} {p.b2cPriceLabel.includes("-") ? "starting price" : ""}</p>}
        </div>
      </div>
      <section className="mt-12">
        <p className="overline-label">Transformation journey</p>
        <h2 className="mb-4 mt-1 font-heading text-2xl font-bold text-forest">From waste to {p.name.toLowerCase()}</h2>
        <TransformationJourney product={p} />
        <p className="mt-3 text-xs text-muted-foreground">Process: {p.process}. Machines: {p.machines.join(", ")}.</p>
      </section>
    </div>
  );
}
