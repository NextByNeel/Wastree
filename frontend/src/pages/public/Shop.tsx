import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Heart, Leaf, Minus, Plus, ShoppingBag, TreeDeciduous } from "lucide-react";
import { toast } from "sonner";
import { PRODUCTS, PRODUCT_MAP } from "@/data/products";
import { PRODUCT_CATEGORIES, WASTE_CATS } from "@/data/constants";
import { useWastree } from "@/store/store";
import { inr, kg } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ProductCard } from "@/components/common/ProductCard";
import { EmptyState, EstimatedChip, PageTitle } from "@/components/common/Bits";
import { Img } from "@/components/common/Img";
import { TransformationJourney } from "@/components/products/TransformationJourney";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const PRICE_BANDS = [
  { k: "all", label: "Any price", min: 0, max: Infinity },
  { k: "u500", label: "Under ₹500", min: 0, max: 499 },
  { k: "500-1500", label: "₹500 – ₹1,500", min: 500, max: 1500 },
  { k: "1500+", label: "Above ₹1,500", min: 1501, max: Infinity },
];

const chip = (active: boolean) =>
  cn("rounded-full border px-3 py-1.5 text-xs font-bold transition-colors duration-200",
    active ? "border-forest bg-forest text-sand" : "border-forest/20 bg-white text-forest hover:bg-leaf-soft");

export function Shop() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const cat = params.get("c") ?? "all";
  const waste = params.get("w") ?? "all";
  const price = params.get("p") ?? "all";
  const set = (k: string, v: string) => { const n = new URLSearchParams(params); if (v === "all") n.delete(k); else n.set(k, v); setParams(n, { replace: true }); };

  const list = useMemo(() => {
    const band = PRICE_BANDS.find((b) => b.k === price) ?? PRICE_BANDS[0];
    return PRODUCTS.filter((p) =>
      (cat === "all" || p.category === cat) &&
      (waste === "all" || (waste === "PLASTIC" ? p.wasteCats.some((c) => ["PET", "HDPE", "MLP"].includes(c)) : p.wasteCats.includes(waste as never))) &&
      p.b2cPrice >= band.min && p.b2cPrice <= band.max &&
      (!q || `${p.name} ${p.wasteSource}`.toLowerCase().includes(q.toLowerCase())));
  }, [cat, waste, price, q]);

  const wasteOpts = [{ k: "all", l: "All waste" }, { k: "PLASTIC", l: "Plastic" }, ...WASTE_CATS.filter((c) => ["EWASTE", "GLASS", "PAPER", "TYRES"].includes(c.key)).map((c) => ({ k: c.key, l: c.short }))];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
      <PageTitle title="Shop upcycled" sub="10 designer products made from India's waste. Every purchase plants one tracked tree." />
      <div className="mb-6 space-y-3 rounded-2xl border border-forest/10 bg-white/70 p-4 shadow-warm">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products or waste type…" className="h-10 bg-white" data-testid="shop-search-input" />
        <div className="flex flex-wrap gap-2" data-testid="shop-filter-category">
          {["all", ...PRODUCT_CATEGORIES].map((c) => <button key={c} className={chip(cat === c)} onClick={() => set("c", c)} data-testid={`filter-cat-${c.toLowerCase().replace(/[^a-z]/g, "")}`}>{c === "all" ? "All categories" : c}</button>)}
        </div>
        <div className="flex flex-wrap gap-2">
          {wasteOpts.map((w) => <button key={w.k} className={chip(waste === w.k)} onClick={() => set("w", w.k)} data-testid={`filter-waste-${w.k.toLowerCase()}`}>{w.l}</button>)}
          <span className="mx-1 w-px bg-forest/15" />
          {PRICE_BANDS.map((b) => <button key={b.k} className={chip(price === b.k)} onClick={() => set("p", b.k)} data-testid={`filter-price-${b.k}`}>{b.label}</button>)}
        </div>
      </div>
      {list.length === 0 ? (
        <EmptyState title="No products match these filters" body="Try a different waste type or price band." action={<Button variant="outline" onClick={() => { setParams({}); setQ(""); }}>Clear filters</Button>} />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4" data-testid="shop-grid">
          {list.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}

export function ProductDetail() {
  const { id } = useParams();
  const p = id ? PRODUCT_MAP[id] : undefined;
  const { addToCart, s, toggleWishlist } = useWastree();
  const [qty, setQty] = useState(1);
  if (!p) return <div className="mx-auto max-w-3xl px-4 py-16"><EmptyState title="Product not found" action={<Link to="/shop"><Button>Back to shop</Button></Link>} /></div>;
  const wished = s.wishlist.includes(p.id);
  const inStock = p.serialised ? s.units.filter((u) => u.productId === p.id && u.status === "In stock").length : s.bulkStock[p.id] ?? 0;
  const sold = s.orders.reduce((n, o) => n + o.items.filter((l) => l.productId === p.id).reduce((a, l) => a + l.qty, 0), 0);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
      <Link to="/shop" className="mb-5 inline-flex items-center gap-1 text-sm font-bold text-forest hover:text-leaf"><ArrowLeft size={15} /> Back to shop</Link>
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="grid gap-3">
          <Img src={p.image} alt={p.name} className="aspect-square w-full rounded-3xl border border-forest/10 object-cover shadow-warm-lg" />
          <div className="grid grid-cols-3 gap-3">
            {[p.image, p.image, p.image].map((src, i) => <Img key={i} src={src} alt={`${p.name} view ${i + 1}`} className={cn("aspect-square w-full rounded-xl object-cover", i === 1 && "object-[30%_60%] scale-x-[-1]", i === 2 && "saturate-50")} />)}
          </div>
        </div>
        <div>
          <p className="overline-label">{p.category}</p>
          <h1 className="mt-1 font-heading text-4xl font-bold tracking-tight text-forest" data-testid="product-title">{p.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">Made from <b className="text-forest">{p.wasteSource}</b></p>
          <p className="mt-4 text-3xl font-extrabold tracking-tight text-forest" data-testid="product-price">{inr(p.b2cPrice)}{p.id === "P7" && <span className="text-sm font-semibold text-muted-foreground"> per tile</span>}</p>
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-leaf/40 bg-leaf-soft p-3.5" data-testid="plants-tree-badge">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-forest text-leaf"><TreeDeciduous size={19} /></span>
            <div>
              <p className="text-sm font-extrabold text-forest">This purchase plants 1 tree</p>
              <p className="text-xs text-muted-foreground">You'll get a tree ID at checkout and can track it to "verified".</p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-white p-3 shadow-warm"><p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Waste diverted <EstimatedChip /></p><p className="text-lg font-extrabold text-forest">{kg(p.kgDiverted)}</p></div>
            <div className="rounded-xl bg-white p-3 shadow-warm"><p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">CO₂ avoided <EstimatedChip /></p><p className="text-lg font-extrabold text-forest">{kg(p.co2Kg)}</p></div>
            <div className="rounded-xl bg-white p-3 shadow-warm"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Sold so far</p><p className="text-lg font-extrabold text-forest">{sold.toLocaleString("en-IN")}</p></div>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-foreground/85">{p.story}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-forest/20 bg-white">
              <button aria-label="Decrease quantity" className="p-3 text-forest" onClick={() => setQty((n) => Math.max(1, n - 1))} data-testid="qty-decrease"><Minus size={14} /></button>
              <span className="w-8 text-center font-bold" data-testid="qty-value">{qty}</span>
              <button aria-label="Increase quantity" className="p-3 text-forest" onClick={() => setQty((n) => n + 1)} data-testid="qty-increase"><Plus size={14} /></button>
            </div>
            <Button className="h-12 rounded-full bg-forest px-6 hover:bg-forest-deep" data-testid="product-add-to-cart" onClick={() => { addToCart(p.id, qty); toast.success(`${qty} × ${p.name} added to cart`, { action: { label: "View cart", onClick: () => { window.location.href = "/cart"; } } }); }}>
              <ShoppingBag size={16} className="mr-2" /> Add to cart
            </Button>
            <Link to="/cart"><Button variant="outline" className="h-12 rounded-full border-forest/30 px-5 text-forest" data-testid="product-go-to-cart">Go to cart</Button></Link>
            <button aria-label="Wishlist" onClick={() => toggleWishlist(p.id)} className={cn("grid h-12 w-12 place-items-center rounded-full border", wished ? "border-terracotta/40 bg-terracotta-soft text-terracotta" : "border-forest/20 bg-white text-forest")} data-testid="product-wishlist"><Heart size={17} className={wished ? "fill-terracotta" : ""} /></button>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground"><Leaf size={12} className="text-leaf" />{inStock > 0 ? `${inStock.toLocaleString("en-IN")} in stock • ships in ${p.leadDays} days` : "Made to order • ships in 7–10 days"}</p>
        </div>
      </div>
      <section className="mt-12">
        <p className="overline-label">Transformation journey</p>
        <h2 className="mb-4 mt-1 font-heading text-2xl font-bold text-forest">From waste to {p.name.toLowerCase()}</h2>
        <TransformationJourney product={p} />
      </section>
    </div>
  );
}
