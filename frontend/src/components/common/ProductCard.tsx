import { Link } from "react-router-dom";
import { Heart, Leaf, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/data/types";
import { kg } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useWastree } from "@/store/store";
import { Img } from "./Img";
import { EstimatedChip } from "./Bits";

/** B2C catalogue card, used on Home and Shop. */
export function ProductCard({ product, className = "" }: { product: Product; className?: string }) {
  const { addToCart, s, toggleWishlist } = useWastree();
  const wished = s.wishlist.includes(product.id);

  return (
    <div
      data-testid={`product-card-${product.id}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-forest/12 bg-white shadow-warm transition-all duration-200 hover:-translate-y-1 hover:shadow-warm-lg",
        className,
      )}
    >
      <Link to={`/product/${product.slug}`} className="relative block" aria-label={product.name}>
        <Img src={product.image} alt={product.name} className="aspect-square w-full object-cover" />
        <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-forest/90 px-2 py-0.5 text-[10px] font-bold text-sand">
          <Leaf size={10} className="text-leaf" /> {product.pilot ? "Pilot / coming soon" : "1 tree per order"}
        </span>
      </Link>
      <button
        aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
        data-testid={`wishlist-${product.id}`}
        onClick={() => { toggleWishlist(product.id); toast(wished ? "Removed from wishlist" : "Saved to wishlist"); }}
        className={cn(
          "absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full border shadow transition-colors duration-200",
          wished ? "border-terracotta/40 bg-terracotta-soft text-terracotta" : "border-forest/10 bg-white/90 text-forest/50 hover:text-terracotta",
        )}
      >
        <Heart size={14} className={wished ? "fill-terracotta" : ""} />
      </button>
      <div className="flex flex-1 flex-col p-3.5">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">{product.category}</p>
        <Link to={`/product/${product.slug}`} className="mt-0.5 font-heading text-[17px] font-bold leading-tight tracking-tight text-forest hover:text-leaf">
          {product.name}
        </Link>
        <p className="mt-1 text-xs text-muted-foreground">Made from {product.wasteSource.toLowerCase()}</p>
        <div className="mt-2 flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-forest">{product.wastePerUnit.length < 16 ? product.wastePerUnit : kg(product.kgDiverted)} waste per unit</span>
          <EstimatedChip />
        </div>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-forest/10 pt-3">
          <span className="text-base font-extrabold tracking-tight text-forest">{product.buyable && !product.b2bOnly ? `₹${product.b2cPriceLabel}` : product.pilot ? "Coming soon" : `B2B ₹${product.b2bPriceLabel}`}</span>
          {product.buyable && !product.b2bOnly ? <button
            data-testid={`add-to-cart-${product.id}`}
            onClick={() => { addToCart(product.id); toast.success(`${product.name} added to cart`); }}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-forest px-3.5 text-xs font-bold text-sand transition-colors duration-200 hover:bg-forest-deep"
          >
            <ShoppingBag size={13} /> Add
          </button> : <Link to={product.pilot ? `/product/${product.slug}` : "/b2b"} className="text-xs font-bold text-forest underline" data-testid={`card-b2b-${product.id}`}>{product.pilot ? "Details" : "For business"}</Link>}
        </div>
      </div>
    </div>
  );
}
