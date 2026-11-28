import { ChevronDown, LogOut, Repeat } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DEMO_USERS, ROLE_HOME, ROLE_LABEL } from "@/data/constants";
import type { Role } from "@/data/types";
import { useWastree } from "@/store/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function RoleSwitcher({ dark = false }: { dark?: boolean }) {
  const { me, loginAs, logout, s } = useWastree();
  const navigate = useNavigate();
  if (!me) return null;
  if (!s.settings.roleSwitcher && me.role !== "admin") return null;

  const go = (role: Role) => {
    loginAs(role);
    navigate(ROLE_HOME[role]);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-testid="role-switcher-trigger"
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition-colors duration-200",
          dark ? "border-white/25 bg-white/10 text-sand hover:bg-white/20" : "border-forest/25 bg-white text-forest hover:bg-leaf-soft",
        )}
      >
        <Repeat size={13} />
        <span className="hidden sm:inline">{ROLE_LABEL[me.role]}</span>
        <span className="sm:hidden">{me.role === "customer" ? "B2C" : me.role === "treepartner" ? "Tree" : me.role === "warehouse" ? "Hub" : ROLE_LABEL[me.role].split(" ")[0]}</span>
        <ChevronDown size={13} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
        <DropdownMenuLabel className="text-[11px] uppercase tracking-widest text-muted-foreground">
          Demo role switcher
        </DropdownMenuLabel>
        {DEMO_USERS.map((u) => (
          <DropdownMenuItem
            key={u.role}
            data-testid={`role-switcher-${u.role}`}
            onClick={() => go(u.role)}
            className={cn("gap-2", u.role === me.role && "bg-leaf-soft")}
          >
            <span className="h-2 w-2 rounded-full bg-leaf" />
            <span className="text-sm font-semibold text-forest">{ROLE_LABEL[u.role]}</span>
            <span className="ml-auto text-[11px] text-muted-foreground">{u.name}</span>
          </DropdownMenuItem>
        ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem data-testid="role-switcher-logout" onClick={() => { logout(); navigate("/"); }}>
          <LogOut size={14} /> Exit demo — view public site
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function LoginButton() {
  const navigate = useNavigate();
  return (
    <Button size="sm" className="h-9 rounded-full bg-forest hover:bg-forest-deep" onClick={() => navigate("/login")} data-testid="login-button">
      Login / Demo roles
    </Button>
  );
}
