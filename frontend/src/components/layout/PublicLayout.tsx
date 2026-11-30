import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { Leaf, Menu, ShoppingCart, TreeDeciduous } from "lucide-react";
import { Logo } from "@/components/common/Logo";
import { LoginButton, RoleSwitcher } from "@/components/layout/RoleSwitcher";
import { useWastree } from "@/store/store";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";

const LINKS = [
  { to: "/shop", label: "Shop" },
  { to: "/b2b", label: "For Business" },
  { to: "/how-it-works", label: "How it Works" },
  { to: "/partners", label: "Partners" },
  { to: "/impact", label: "Impact" },
  { to: "/research", label: "Research" },
];

const PARTNER_LOGOS = ["SankalpTaru (Proposed partner)", "Grow Billion Trees (Proposed partner)", "Grow-Trees (Proposed partner)", "SWaCH (Benchmark)", "Phool (Benchmark)"];

export function PublicLayout() {
  const { s, me } = useWastree();
  const cartCount = s.cart.reduce((n, c) => n + c.qty, 0);
  const [open, setOpen] = useState(false);
  const [bannerHidden, setBannerHidden] = useState(() => { try { return localStorage.getItem("wastree_banner_hidden") === "1"; } catch { return false; } });
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <div className="flex min-h-svh flex-col bg-sand">
      {!bannerHidden && (
        <div className="bg-forest-deep px-4 py-1.5 text-center text-[11px] text-sand/90" data-testid="capstone-banner">
          Wastree is an MBA capstone business plan and working prototype. Partner names indicate proposed or potential partners, not signed agreements. All transactions are simulated.
          <button className="ml-3 font-bold text-leaf hover:underline" onClick={() => { setBannerHidden(true); try { localStorage.setItem("wastree_banner_hidden", "1"); } catch { /* ignore */ } }} data-testid="capstone-banner-dismiss">Dismiss</button>
        </div>
      )}
      <header className="glass-header sticky top-0 z-40">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 md:px-6">
          <Logo />
          <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                data-testid={`public-nav-${l.to.slice(1).replace("/", "-") || "home"}`}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors duration-200 ${
                    isActive ? "bg-forest text-sand" : "text-forest hover:bg-forest/10"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link
              to="/cart"
              data-testid="public-cart-button"
              className="relative grid h-9 w-9 place-items-center rounded-full border border-forest/20 bg-white text-forest transition-colors duration-200 hover:bg-leaf-soft"
              aria-label={`Cart, ${cartCount} items`}
            >
              <ShoppingCart size={16} />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-terracotta px-1 text-[10px] font-extrabold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
            <Link to="/request-pickup" className="hidden md:block">
              <Button size="sm" className="h-9 rounded-full bg-leaf text-forest-deep hover:bg-[#3E8E41] hover:text-white" data-testid="public-request-pickup-cta">
                <Leaf size={15} className="mr-1" /> Request Pickup
              </Button>
            </Link>
            {me ? <RoleSwitcher /> : <LoginButton />}
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger
                data-testid="public-mobile-menu"
                className="grid h-9 w-9 place-items-center rounded-full border border-forest/20 bg-white text-forest lg:hidden"
                aria-label="Open menu"
              >
                <Menu size={17} />
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <div className="mt-6 flex flex-col gap-1">
                  {LINKS.map((l) => (
                    <Link key={l.to} to={l.to} className="rounded-xl px-3 py-2.5 font-semibold text-forest hover:bg-leaf-soft">
                      {l.label}
                    </Link>
                  ))}
                  <Link to="/request-pickup" className="rounded-xl px-3 py-2.5 font-semibold text-terracotta hover:bg-terracotta-soft">
                    Request a Pickup
                  </Link>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-16 bg-forest text-sand">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-6">
          <div>
            <Logo dark />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-sand/70">
              Wastree integrates kabadiwalas, collectives and registered recyclers, designs products from India's waste,
              and funds one tree planted and monitored for three years for every order.
            </p>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-leaf">wastree.com • A tree for every order</p>
          </div>
          {[
            { h: "Shop", items: [["All products", "/shop"], ["Cart", "/cart"], ["For Business", "/b2b"], ["Collection Services", "/collection-services"], ["CSR and ESG", "/csr"]] },
            { h: "Platform", items: [["How it Works", "/how-it-works"], ["Partners", "/partners"], ["Become a Kabadi Point", "/kabadi-point"], ["Track a tree / product", "/track"], ["Impact", "/impact"], ["Request a pickup", "/request-pickup"]] },
            { h: "Company", items: [["About Wastree", "/about"], ["Research and References", "/research"], ["Funding Roadmap", "/funding"], ["Business Model", "/business-model"], ["Business model slide", "/business-model/slide"], ["Compliance", "/compliance"], ["FAQ", "/faq"], ["Login / demo roles", "/login"]] },
          ].map((col) => (
            <div key={col.h}>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-leaf">{col.h}</p>
              <ul className="mt-3 space-y-2">
                {col.items.map(([label, to]) => (
                  <li key={label}>
                    <Link to={to} className="text-sm text-sand/80 transition-colors duration-200 hover:text-sand">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-3 px-4 py-4 md:px-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-sand/60">Proposed partners and benchmarks (text only, not signed)</span>
            {PARTNER_LOGOS.map((p) => (
              <span key={p} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-sand/75">
                <TreeDeciduous size={11} className="text-leaf" /> {p}
              </span>
            ))}
            <span className="ml-auto text-[11px] text-sand/50">© {new Date().getFullYear()} Wastree (demo prototype)</span>
          </div>
          <p className="mx-auto mt-4 w-full max-w-7xl border-t border-white/10 px-4 pb-24 pt-4 text-xs leading-relaxed text-sand/75 md:px-6 md:pb-6" data-testid="footer-researcher-credit">
            MBA capstone research by <b className="text-sand">Anil Prajapati</b>, MBA (Marketing), Symbiosis International University • Project Guide: Dr. Chaitanya Shinkhede
          </p>
        </div>
      </footer>
    </div>
  );
}
