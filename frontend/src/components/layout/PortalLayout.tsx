import { useMemo, useState } from "react";
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Bell, Calculator, ClipboardList, Factory, FileText, Filter, Home as HomeIcon, IndianRupee,
  LayoutDashboard, LogOut, MapPin, Menu, Package, Recycle, Search, Send, Settings, ShoppingBag,
  Trees, TrendingUp, Trophy, Truck, User, Users, Warehouse,
} from "lucide-react";
import type { Role } from "@/data/types";
import { ROLE_HOME } from "@/data/constants";
import { useWastree } from "@/store/store";
import { cn } from "@/lib/utils";
import { timeAgo } from "@/lib/format";
import { Logo } from "@/components/common/Logo";
import { RoleSwitcher } from "@/components/layout/RoleSwitcher";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

type IconType = typeof HomeIcon;
interface NavItem { to: string; label: string; icon: IconType; }

const NAV: Record<Role, NavItem[]> = {
  customer: [
    { to: "/customer", label: "Home", icon: HomeIcon },
    { to: "/customer/orders", label: "My Orders", icon: Package },
    { to: "/customer/forest", label: "My Forest", icon: Trees },
    { to: "/customer/impact", label: "My Impact", icon: TrendingUp },
    { to: "/customer/waste", label: "Give Your Waste", icon: Recycle },
    { to: "/customer/profile", label: "Profile", icon: User },
  ],
  dealer: [
    { to: "/dealer", label: "Dashboard", icon: LayoutDashboard },
    { to: "/dealer/catalogue", label: "B2B Catalogue", icon: Package },
    { to: "/dealer/rfq", label: "RFQs", icon: FileText },
    { to: "/dealer/orders", label: "Orders & POs", icon: ShoppingBag },
    { to: "/dealer/forest", label: "Corporate Forest", icon: Trees },
    { to: "/dealer/giftkit", label: "Gift-kit Builder", icon: Package },
    { to: "/dealer/infra", label: "Infra Orders", icon: Package },
    { to: "/dealer/services", label: "Collection Services", icon: Recycle },
    { to: "/dealer/csr", label: "CSR / BRSR", icon: FileText },
    { to: "/dealer/tools", label: "Dealer Tools", icon: Calculator },
  ],
  pickup: [
    { to: "/pickup", label: "Today", icon: ClipboardList },
    { to: "/pickup/lot", label: "New Lot", icon: Package },
    { to: "/pickup/dropoff", label: "Drop at Hub", icon: Warehouse },
    { to: "/pickup/rates", label: "Rates", icon: FileText },
    { to: "/pickup/welfare", label: "Welfare", icon: User },
    { to: "/pickup/earnings", label: "Earnings", icon: IndianRupee },
    { to: "/pickup/profile", label: "Profile", icon: User },
  ],
  warehouse: [
    { to: "/warehouse", label: "Overview", icon: LayoutDashboard },
    { to: "/warehouse/inbound", label: "Inbound", icon: Truck },
    { to: "/warehouse/sorting", label: "Sorting", icon: Filter },
    { to: "/warehouse/sources", label: "Sources & Yield", icon: Filter },
    { to: "/warehouse/production", label: "Production", icon: Factory },
    { to: "/warehouse/jobwork", label: "Job-work", icon: Users },
    { to: "/warehouse/inventory", label: "Inventory", icon: Package },
    { to: "/warehouse/dispatch", label: "Dispatch", icon: Send },
  ],
  treepartner: [
    { to: "/treepartner", label: "Dashboard", icon: LayoutDashboard },
    { to: "/treepartner/assignments", label: "Assignments", icon: ClipboardList },
    { to: "/treepartner/updates", label: "Growth Updates", icon: TrendingUp },
    { to: "/treepartner/sites", label: "Sites", icon: MapPin },
    { to: "/treepartner/payouts", label: "Payouts", icon: IndianRupee },
  ],
  admin: [
    { to: "/admin", label: "Overview", icon: LayoutDashboard },
    { to: "/admin/trace", label: "Trace Explorer", icon: Search },
    { to: "/admin/pickups", label: "Pickups", icon: Truck },
    { to: "/admin/orders", label: "Orders & RFQs", icon: ShoppingBag },
    { to: "/admin/catalogue", label: "Catalogue", icon: Package },
    { to: "/admin/incentives", label: "Rate Card", icon: IndianRupee },
    { to: "/admin/applications", label: "Partner Applications", icon: Users },
    { to: "/admin/schemes", label: "Schemes & Funding", icon: TrendingUp },
    { to: "/admin/research", label: "Research Manager", icon: Search },
    { to: "/admin/kpi", label: "KPI Board", icon: LayoutDashboard },
    { to: "/admin/trees", label: "Tree Programme", icon: Trees },
    { to: "/admin/users", label: "Users & Partners", icon: Users },
    { to: "/admin/reports", label: "Reports", icon: FileText },
    { to: "/admin/settings", label: "Settings", icon: Settings },
  ],
};

/** Shared portal shell: forest sidebar on desktop, top bar + bottom tabs on mobile. */
export function PortalLayout({ role }: { role: Role }) {
  const { s, me, markNotifsRead, logout } = useWastree();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const notifs = useMemo(() => s.notifs.filter((n) => n.role === role), [s.notifs, role]);
  const unread = notifs.filter((n) => !n.read).length;
  const items = NAV[role];
  void location;

  if (!me) return <Navigate to="/login" replace />;
  if (me.role !== role) return <Navigate to={ROLE_HOME[me.role]} replace />;

  const navCls = ({ isActive }: { isActive: boolean }) =>
    cn(
      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors duration-200",
      isActive ? "bg-white/15 text-sand" : "text-sand/70 hover:bg-white/8 hover:text-sand",
    );

  const NavList = ({ compact = false }: { compact?: boolean }) => (
    <nav className="flex flex-col gap-1" aria-label={`${role} navigation`}>
      {(compact ? items.slice(0, 5) : items).map((it) => (
        <NavLink
          key={it.to}
          to={it.to}
          data-testid={`nav-${it.to.slice(1).replace("/", "-")}`}
          className={navCls}
          onClick={() => setMobileOpen(false)}
        >
          <it.icon size={17} />
          {it.label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-svh bg-sand">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col bg-forest px-4 py-5 lg:flex">
        <Logo dark />
        <div className="mt-7 flex-1 overflow-y-auto"><NavList /></div>
        <div className="border-t border-white/10 pt-3">
          <div className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-leaf/90 text-[11px] font-extrabold text-forest-deep">
              {me.name.slice(0, 1)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-sand">{me.name}</p>
              <p className="truncate text-[10px] text-sand/60">{me.city}</p>
            </div>
            <button
              aria-label="Logout"
              data-testid="portal-logout"
              onClick={() => { logout(); navigate("/"); }}
              className="ml-auto rounded-lg p-1.5 text-sand/60 hover:bg-white/10 hover:text-sand"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* Top bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center gap-2 glass-header pl-4 pr-3 lg:pl-64">
        <button
          className="grid h-9 w-9 place-items-center rounded-full border border-forest/20 bg-white text-forest lg:hidden"
          aria-label="Open navigation"
          data-testid="portal-mobile-menu"
          onClick={() => setMobileOpen(true)}
        >
          <Menu size={17} />
        </button>
        <div className="lg:hidden"><Logo compact /></div>
        <p className="ml-1 hidden text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground lg:block">
          {role === "admin" ? "Wastree Control Tower" : NAV[role][0].label !== "Dashboard" ? role + " portal" : `${role} portal`}
        </p>
        <div className="ml-auto flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              data-testid="notif-bell"
              className="relative grid h-9 w-9 place-items-center rounded-full border border-forest/20 bg-white text-forest transition-colors duration-200 hover:bg-leaf-soft"
              aria-label={`Notifications, ${unread} unread`}
            >
              <Bell size={16} />
              {unread > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-terracotta px-1 text-[10px] font-extrabold text-white">
                  {unread}
                </span>
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuGroup>
              <DropdownMenuLabel className="flex items-center justify-between">
                <span>Notifications</span>
                {unread > 0 && (
                  <button className="text-[11px] font-bold text-terracotta hover:underline" onClick={() => markNotifsRead(role)} data-testid="notif-mark-read">
                    Mark all read
                  </button>
                )}
              </DropdownMenuLabel>
              {notifs.length === 0 && <p className="px-3 py-6 text-center text-sm text-muted-foreground">All caught up.</p>}
              {notifs.slice(0, 5).map((n) => (
                <DropdownMenuItem key={n.id} className="flex-col items-start gap-0.5">
                  <span className="text-sm font-bold text-forest">{n.title}</span>
                  <span className="text-xs leading-snug text-muted-foreground">{n.body}</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-sand/60 text-forest/50">{timeAgo(n.date)}</span>
                </DropdownMenuItem>
              ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <RoleSwitcher />
        </div>
      </div>

      {/* Mobile drawer nav */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-forest-deep/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-64 flex-col bg-forest px-4 py-5">
            <Logo dark />
            <div className="mt-6 flex-1 overflow-y-auto"><NavList /></div>
            <Button
              variant="secondary"
              className="mt-3 w-full rounded-xl bg-white/10 text-sand hover:bg-white/20"
              onClick={() => { logout(); setMobileOpen(false); }}
            >
              <LogOut size={15} className="mr-2" /> Exit demo
            </Button>
          </div>
        </div>
      )}

      {/* Content */}
      <main className="px-4 pb-24 pt-5 md:px-8 lg:pb-10 lg:pl-68" data-testid={`portal-content-${role}`}>
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>

      {/* Mobile bottom tab bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-forest/10 bg-white/95 backdrop-blur lg:hidden"
        aria-label="Bottom navigation"
      >
        {(items.length > 5 ? items.slice(0, 5) : items).map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            className={({ isActive }) =>
              cn("flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-bold", isActive ? "text-forest" : "text-muted-foreground")
            }
          >
            <it.icon size={19} />
            {it.label.split(" ")[0]}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
