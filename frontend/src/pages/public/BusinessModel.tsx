import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowLeft, Printer, TreeDeciduous } from "lucide-react";
import { useWastree } from "@/store/store";
import { businessModel, TREE_COST, TREE_COST_TOTAL } from "@/lib/economics";
import { metrics, CHART } from "@/lib/metrics";
import { fmtDate, inr, inrCompact, inNumber } from "@/lib/format";
import { Logo } from "@/components/common/Logo";
import { EstimatedChip } from "@/components/common/Bits";

const COST_KEYS = [
  { k: "waste", label: "Waste", color: "#8F8064" },
  { k: "processing", label: "Processing", color: CHART.forest },
  { k: "packaging", label: "Packaging", color: "#B5893C" },
  { k: "tree", label: "Tree", color: CHART.leaf },
  { k: "logistics", label: "Logistics", color: "#7A8B99" },
  { k: "margin", label: "Margin", color: CHART.terracotta },
] as const;

const short = (n: string) => n.replace(" (4 pcs)", "").replace("Recycled ", "").replace("Upcycled ", "").replace("Office-Paper ", "");

/** One-page, projector-ready business model summary computed live from demo data. */
export default function BusinessModel() {
  const { s } = useWastree();
  const bm = businessModel(s);
  const m = metrics(s);
  const split = [{ name: "B2C", value: bm.b2c, color: CHART.forest }, { name: "B2B", value: bm.b2b, color: CHART.terracotta }];
  const econ = bm.byProduct.filter((r) => !r.product.pilot).map((r) => ({
    name: short(r.product.name), waste: r.waste, processing: r.processing, packaging: r.packaging,
    tree: r.tree, logistics: r.logistics, margin: Math.max(0, r.margin),
  }));
  const top = [...bm.byProduct].sort((a, b) => b.revenue - a.revenue).slice(0, 4);
  const pct = (n: number) => `${((n / Math.max(1, bm.total)) * 100).toFixed(1)}%`;

  return (
    <div className="min-h-svh bg-sand">
      <div className="no-print flex items-center justify-between px-6 py-3">
        <Link to="/admin/reports" className="inline-flex items-center gap-1 text-sm font-bold text-forest hover:text-leaf" data-testid="bm-back-link"><ArrowLeft size={15} />Back to Reports</Link>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">Live from demo data • press F11 to project</span>
          <button onClick={() => window.print()} data-testid="bm-print-button" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-forest px-4 text-sm font-bold text-sand transition-colors duration-200 hover:bg-forest-deep"><Printer size={14} />Print / PDF</button>
        </div>
      </div>

      <div className="print-area mx-auto flex w-full max-w-[1600px] flex-col gap-4 bg-sand px-6 pb-6 lg:px-10" data-testid="business-model-slide">
        {/* Title row */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-forest pb-3">
          <div>
            <Logo />
            <h1 className="mt-2 font-heading text-4xl font-bold tracking-tight text-forest xl:text-5xl">The Wastree Business Model</h1>
            <p className="text-sm text-muted-foreground">Waste in → designer products out → one tree per order, planted and monitored for three years. Figures as of {fmtDate(new Date())}.</p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" data-testid="bm-kpis">
            {[
              ["Total revenue", inrCompact(bm.total), false],
              ["Products sold", inNumber(bm.productsSold), false],
              ["B2C gross margin", `${bm.blendedB2CMargin.toFixed(1)}%`, true],
              ["Trees allocated", inNumber(bm.tree.allocated), false],
            ].map(([k, v, est]) => (
              <div key={k as string} className="rounded-2xl bg-forest px-4 py-3 text-sand shadow-warm">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sand/70">{k as string}</p>
                <p className="flex items-center gap-1.5 text-2xl font-extrabold">{v as string}{est ? <EstimatedChip /> : null}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr_1.7fr_1fr]">
          {/* Revenue split */}
          <section className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm" data-testid="bm-revenue-split">
            <p className="overline-label">1 · Revenue split</p>
            <div className="relative h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart><Pie data={split} dataKey="value" nameKey="name" innerRadius={48} outerRadius={75} paddingAngle={2} isAnimationActive={false}>{split.map((x) => <Cell key={x.name} fill={x.color} />)}</Pie><Tooltip formatter={(v: number) => inr(v)} /></PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 grid place-items-center text-center"><p className="text-xs font-bold text-forest">{inrCompact(bm.total)}</p></div>
            </div>
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between"><span className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-forest" />B2C retail</span><b data-testid="bm-b2c-share">{inrCompact(bm.b2c)} · {pct(bm.b2c)}</b></div>
              <div className="flex items-center justify-between"><span className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-terracotta" />B2B dealers</span><b data-testid="bm-b2b-share">{inrCompact(bm.b2b)} · {pct(bm.b2b)}</b></div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-sand p-2"><p className="text-muted-foreground">B2C orders · AOV</p><p className="font-bold text-forest">{inNumber(bm.b2cOrders)} · {inr(bm.aov)}</p></div>
              <div className="rounded-xl bg-sand p-2"><p className="text-muted-foreground">B2B POs · avg</p><p className="font-bold text-forest">{bm.b2bOrders} · {inrCompact(bm.b2b / Math.max(1, bm.b2bOrders))}</p></div>
            </div>
            <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">By category</p>
            {bm.byCategory.map((c) => (
              <div key={c.name} className="mt-1 flex items-center gap-2 text-xs"><span className="w-24 shrink-0">{c.name}</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-forest/10"><div className="h-full rounded-full bg-leaf" style={{ width: `${(c.value / Math.max(1, bm.byCategory[0].value)) * 100}%` }} /></div><span className="w-14 text-right font-bold">{inrCompact(c.value)}</span></div>
            ))}
          </section>

          {/* Unit economics */}
          <section className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm" data-testid="bm-unit-economics">
            <div className="flex items-center justify-between"><p className="overline-label">2 · Unit economics per product (B2C price)</p><EstimatedChip /></div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={econ} layout="vertical" margin={{ left: 8, right: 12 }}>
                  <CartesianGrid stroke={CHART.grid} horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={(v: number) => `₹${v}`} />
                  <YAxis type="category" dataKey="name" width={118} tick={{ fontSize: 10.5 }} />
                  <Tooltip formatter={(v: number) => inr(v)} />
                  <Legend wrapperStyle={{ fontSize: 10.5 }} />
                  {COST_KEYS.map((c) => <Bar key={c.k} dataKey={c.k} name={c.label} stackId="a" fill={c.color} isAnimationActive={false} />)}
                </BarChart>
              </ResponsiveContainer>
            </div>
            <table className="mt-2 w-full text-[11.5px]">
              <thead className="text-left text-[10px] uppercase tracking-wider text-muted-foreground"><tr><th>Top sellers</th><th className="text-right">Units</th><th className="text-right">Price</th><th className="text-right">Cost</th><th className="text-right">Margin</th><th className="text-right">Revenue</th></tr></thead>
              <tbody>{top.map((r) => <tr key={r.product.id} className="border-t border-forest/8"><td className="py-1 font-semibold text-forest">{r.product.name}</td><td className="text-right">{inNumber(r.units)}</td><td className="text-right">{inr(r.price)}</td><td className="text-right">{inr(r.cost)}</td><td className="text-right font-bold text-forest">{inr(r.margin)} ({r.marginPct.toFixed(0)}%)</td><td className="text-right">{inrCompact(r.revenue)}</td></tr>)}</tbody>
            </table>
            <p className="mt-1 text-[10px] text-muted-foreground">Paver tiles (₹65/tile, ≈₹3 tree cost per tile) are excluded from the chart for scale. B2B is sold at 35–50% below retail.</p>
          </section>

          {/* Tree cost */}
          <section className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm" data-testid="bm-tree-cost">
            <p className="overline-label">3 · Cost of "A tree for every order"</p>
            <div className="mt-2 rounded-2xl bg-leaf-soft p-3">
              <div className="flex items-center gap-2"><TreeDeciduous className="text-forest" size={22} /><p className="text-3xl font-extrabold text-forest" data-testid="bm-tree-unit-cost">{inr(TREE_COST_TOTAL)}<span className="text-sm font-semibold text-muted-foreground"> / tree</span></p></div>
              <div className="mt-2 space-y-0.5 text-xs">
                <div className="flex justify-between"><span>Planting fee (partner)</span><b>+ {inr(TREE_COST.planting)}</b></div>
                <div className="flex justify-between"><span>{TREE_COST.checks} growth checks × {inr(TREE_COST.perCheck)}</span><b>+ {inr(TREE_COST.checks * TREE_COST.perCheck)}</b></div>
                <div className="flex justify-between"><span>Partner CSR co-funding</span><b>− {inr(TREE_COST.subsidy)}</b></div>
              </div>
            </div>
            <div className="mt-3 space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Trees allocated</span><b>{inNumber(bm.tree.allocated)}</b></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Programme cost committed</span><b data-testid="bm-tree-committed">{inrCompact(bm.tree.committed)}</b></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Share of revenue</span><b>{bm.tree.pctOfRevenue.toFixed(1)}%</b></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Fees earned on verified records</span><b>{inrCompact(bm.tree.feesEarned)}</b></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Replacements (dead / rejected)</span><b>{bm.tree.replacements}</b></div>
            </div>
            <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Tree as % of price</p>
            {bm.byProduct.filter((r) => !r.product.pilot).sort((a, b) => b.tree / b.price - a.tree / a.price).slice(0, 5).map((r) => (
              <div key={r.product.id} className="mt-1 flex items-center gap-2 text-xs"><span className="w-28 shrink-0 truncate">{short(r.product.name)}</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-forest/10"><div className="h-full rounded-full bg-leaf" style={{ width: `${Math.min(100, (r.tree / r.price) * 100 * 1.6)}%` }} /></div><span className="w-10 text-right font-bold">{((r.tree / r.price) * 100).toFixed(0)}%</span></div>
            ))}
            <p className="mt-2 text-[10px] text-muted-foreground">Partners are paid only for Wastree-verified records.</p>
          </section>
        </div>

        {/* Impact footer */}
        <div className="grid grid-cols-2 gap-3 rounded-2xl bg-forest p-4 text-sand md:grid-cols-5" data-testid="bm-impact-strip">
          {[
            ["Waste collected", `${inNumber(m.wasteKg)} kg`, true],
            ["Waste diverted", `${inNumber(m.kgDiverted)} kg`, true],
            ["Trees planted", inNumber(m.planted), false],
            ["Trees verified", inNumber(m.verified), false],
            ["Survival rate", `${((m.surviving / Math.max(1, m.planted)) * 100).toFixed(1)}%`, false],
          ].map(([k, v, est]) => (
            <div key={k as string}><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-leaf">{k as string}{est ? " · est." : ""}</p><p className="text-xl font-extrabold">{v as string}</p></div>
          ))}
        </div>
        <p className="text-center text-[10px] text-muted-foreground">Cost components and waste-per-unit figures are estimates; tree counts are backed by geo-tagged records. wastree.com · One Sale, One Tree</p>
      </div>
    </div>
  );
}
