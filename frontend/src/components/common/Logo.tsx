import { Leaf } from "lucide-react";
import { Link } from "react-router-dom";

export function Logo({ dark = false, compact = false }: { dark?: boolean; compact?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5" aria-label="Wastree home" data-testid="logo-wastree">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-forest shadow-warm">
        <Leaf size={18} className="text-leaf" />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-sand bg-leaf" />
      </span>
      {!compact && (
        <span className="leading-none">
          <span className={`block font-heading text-xl font-bold tracking-tight ${dark ? "text-sand" : "text-forest"}`}>
            Wastree
          </span>
          <span className={`block text-[9px] font-bold uppercase tracking-[0.22em] ${dark ? "text-leaf" : "text-terracotta"}`}>
            A tree for every order
          </span>
        </span>
      )}
    </Link>
  );
}
