import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CheckCircle2, ChevronDown, Route, X } from "lucide-react";
import { GUIDED_STEPS, ROLE_LABEL } from "@/data/constants";
import { useWastree } from "@/store/store";
import { cn } from "@/lib/utils";

/** Floating 8-step walkthrough launcher — visible on every screen. */
export function GuidedDemo() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<number[]>([]);
  const { loginAs } = useWastree();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const go = (n: number, role: Parameters<typeof loginAs>[0], route: string) => {
    loginAs(role);
    setDone((d) => (d.includes(n) ? d : [...d, n]));
    setOpen(false);
    navigate(route);
  };

  if (pathname === "/business-model") return null; // keep the projected slide clean

  return (
    <>
      {open && (
        <div
          data-testid="guided-demo-panel"
          className="animate-fade-up fixed bottom-[76px] right-4 z-[60] w-[min(94vw,380px)] overflow-hidden rounded-2xl border border-forest/15 bg-white shadow-warm-lg"
        >
          <div className="flex items-center justify-between bg-forest px-4 py-3">
            <div>
              <p className="font-heading text-base font-bold text-sand">Guided Demo</p>
              <p className="text-[11px] text-sand/70">The full chain in 8 steps — click a step to jump in as the right role</p>
            </div>
            <button aria-label="Close guided demo" onClick={() => setOpen(false)} className="rounded-full p-1 text-sand/80 hover:bg-white/10">
              <X size={16} />
            </button>
          </div>
          <ol className="max-h-[52vh] divide-y divide-forest/8 overflow-y-auto">
            {GUIDED_STEPS.map((s) => (
              <li key={s.n}>
                <button
                  data-testid={`guided-demo-step-${s.n}`}
                  onClick={() => go(s.n, s.role, s.route)}
                  className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors duration-200 hover:bg-leaf-soft/60"
                >
                  <span
                    className={cn(
                      "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-extrabold",
                      done.includes(s.n) ? "bg-leaf text-white" : "bg-forest/10 text-forest",
                    )}
                  >
                    {done.includes(s.n) ? <CheckCircle2 size={14} /> : s.n}
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-forest">{s.title}</span>
                    <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{s.summary}</span>
                    <span className="mt-1 inline-block rounded-full bg-sand-card px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-forest">
                      {ROLE_LABEL[s.role]}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
      <button
        data-testid="guided-demo-trigger"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "fixed bottom-5 right-4 z-[60] inline-flex h-11 items-center gap-2 rounded-full bg-terracotta px-4 text-sm font-bold text-white shadow-warm-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#B04F2A]",
          open && "opacity-0 pointer-events-none",
        )}
        aria-label="Open guided demo"
      >
        <Route size={17} />
        Guided Demo
        <ChevronDown size={15} className="rotate-180" />
      </button>
    </>
  );
}
