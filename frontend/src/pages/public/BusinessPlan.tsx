import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Presentation } from "lucide-react";
import FIN from "@/data/financials.json";
import { cn } from "@/lib/utils";
import { Citation, ClaimBadge } from "@/components/common/Citation";
import { PageTitle } from "@/components/common/Bits";
import { Button } from "@/components/ui/button";

const COLORS = ["#1F4D3A", "#4CAF50", "#C8643B", "#B5893C", "#7A8B99", "#A8577E", "#E39B2E", "#374151", "#CBD5C0"];
const card = "rounded-2xl border border-forest/10 bg-white p-5 shadow-warm";
const th = "p-2.5 text-left text-[11px] font-bold uppercase tracking-wider text-forest";
const td = "p-2.5";

export default function BusinessPlan() {
  const revenue = FIN.years.map((y, i) => ({ y, ...Object.fromEntries(FIN.streams.map((s) => [s.key, s.values[i]])) }));
  const ebitda = FIN.years.map((y, i) => ({ y, ebitda: FIN.ebitda[i], margin: FIN.ebitdaMarginPct[i] }));
  const capex = FIN.capex.map((c) => ({ name: c.item, mid: Math.round(((c.min + c.max) / 2) * 10) / 10 }));
  const mix = FIN.fundingSources.map((f) => ({ name: f.source, value: f.mid, range: f.range }));
  const H = ({ t, children }: { t: string; children?: React.ReactNode }) => <p className="mb-3 flex flex-wrap items-center gap-2 font-heading text-lg font-bold text-forest">{t}<ClaimBadge status="Estimate" />{children}</p>;
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6" data-testid="business-plan">
      <PageTitle title="Business model: 5-year plan" sub={`All figures in ₹ lakh and labelled Estimate. ${FIN.note}.`} right={<Link to="/business-model/slide"><Button variant="outline" className="rounded-full" data-testid="open-slide"><Presentation size={14} className="mr-1" />One-page slide (live demo data)</Button></Link>} />
      <p className="mb-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-900" data-testid="stretch-note">Year 4-5 is a stretch case. For comparison, Phool reached a small profit on ₹77.2 crore revenue in FY25<Citation ids={[FIN.stretchRef]} />.</p>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className={card} data-testid="chart-revenue"><H t="Revenue by stream (₹ lakh)" />
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenue}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="y" /><YAxis /><Tooltip /><Legend wrapperStyle={{ fontSize: 10 }} />
              {FIN.streams.map((s, i) => <Bar key={s.key} dataKey={s.key} name={s.name} stackId="r" fill={COLORS[i]} />)}
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className={card} data-testid="chart-ebitda"><H t="EBITDA (₹ lakh)" />
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={ebitda}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="y" /><YAxis /><Tooltip /><ReferenceLine y={0} stroke="#C8643B" /><Line dataKey="ebitda" name="EBITDA" stroke="#1F4D3A" strokeWidth={3} dot={{ r: 4 }} /></LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={cn(card, "mt-4 overflow-x-auto p-0")}>
        <div className="p-4 pb-0"><H t="5-year projection (₹ lakh)" /></div>
        <table className="w-full text-sm" data-testid="projection-table"><thead className="bg-sand-card"><tr><th className={th}>Stream</th>{FIN.years.map((y) => <th key={y} className={cn(th, "text-right")}>{y}</th>)}</tr></thead>
          <tbody>
            {FIN.streams.map((s) => <tr key={s.key} className="border-t border-forest/8"><td className={td}>{s.name}</td>{s.values.map((v, i) => <td key={i} className={cn(td, "text-right")}>{v}</td>)}</tr>)}
            {([["Total revenue", FIN.totalRevenue, true], ["Blended gross margin", FIN.grossMarginPct.map((v) => `${v}%`), false], ["Gross profit", FIN.grossProfit, false], ["Fixed opex", FIN.fixedOpex, false], ["Marketing and sales", FIN.marketing, false], ["EBITDA", FIN.ebitda, true], ["EBITDA margin", FIN.ebitdaMarginPct.map((v) => `${v}%`), false]] as [string, (number | string)[], boolean][]).map(([l, vals, b]) => (
              <tr key={l} className={cn("border-t border-forest/15", b && "bg-leaf-soft font-bold text-forest")}><td className={td}>{l}</td>{vals.map((v, i) => <td key={i} className={cn(td, "text-right")}>{v}</td>)}</tr>
            ))}
          </tbody></table>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className={card} data-testid="capex"><H t={`Capex, pilot hub: ${FIN.capexTotal}`} />
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={capex} layout="vertical" margin={{ left: 10 }}><XAxis type="number" /><YAxis type="category" dataKey="name" width={170} tick={{ fontSize: 10 }} /><Tooltip formatter={(v) => [`₹${v} lakh (midpoint)`, "Capex"]} /><Bar dataKey="mid" fill="#1F4D3A" radius={[0, 6, 6, 0]} /></BarChart>
          </ResponsiveContainer>
          <ul className="mt-2 space-y-0.5 text-xs">{FIN.capex.map((c) => <li key={c.item}>{c.item}: ₹{c.min}-{c.max} lakh{c.ref && <Citation ids={[c.ref]} />}</li>)}</ul>
          <p className="mt-2 text-xs font-semibold">Year 2 add: {FIN.capexYear2}</p>
        </div>
        <div className={card} data-testid="opex"><H t={`Monthly fixed opex: ${FIN.opexTotal}`} />
          <table className="w-full text-sm"><tbody>{FIN.opex.map((o) => <tr key={o.item} className="border-t border-forest/8"><td className={td}>{o.item}</td><td className={cn(td, "text-right")}>₹{o.range}{o.ref && <Citation ids={[o.ref]} />}</td></tr>)}</tbody></table>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className={card} data-testid="funding-mix"><H t={`Funding mix (first 24 months): ₹${FIN.fundingTotal} lakh`} />
          <ResponsiveContainer width="100%" height={260}>
            <PieChart><Pie data={mix} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={2}>{mix.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}</Pie><Tooltip formatter={(v, n, p) => [`₹${(p.payload as { range: string }).range} lakh`, n]} /><Legend wrapperStyle={{ fontSize: 10 }} /></PieChart>
          </ResponsiveContainer>
          <p className="text-xs text-muted-foreground">Need: {FIN.fundingNeed.map((f) => `${f.item} ${f.lakh}`).join("; ")}. {FIN.fundingNote}</p>
        </div>
        <div className={card} data-testid="hero-units"><H t="Unit economics: 4 hero products (₹)" />
          <table className="w-full text-sm"><thead><tr><th className={th}>Product</th><th className={th}>Landed</th><th className={th}>B2C</th><th className={th}>B2B</th><th className={th}>GM</th></tr></thead>
            <tbody>{FIN.heroUnits.map((h) => <tr key={h.product} className="border-t border-forest/8"><td className={cn(td, "font-semibold")}>{h.product}</td><td className={td}>{h.landed}</td><td className={td}>{h.b2c}</td><td className={td}>{h.b2b}</td><td className={td}>{h.gm}</td></tr>)}</tbody></table>
          <p className="mt-4 font-bold text-forest">Break-even</p>
          <ul className="list-disc pl-5 text-sm" data-testid="break-even">{FIN.breakEven.map((b) => <li key={b}>{b}</li>)}</ul>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className={card} data-testid="sensitivity"><H t="Sensitivity" />
          <table className="w-full text-sm"><tbody>{FIN.sensitivity.map((x) => <tr key={x.case} className="border-t border-forest/8"><td className={cn(td, "font-semibold")}>{x.case}</td><td className={td}>{x.impact}</td></tr>)}</tbody></table>
        </div>
        <div className={card} data-testid="assumptions"><H t="Assumptions" />
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">{FIN.assumptions.flatMap(([k, v]) => [<dt key={`${k}-k`} className="font-semibold text-forest">{k}</dt>, <dd key={`${k}-v`}>{v}</dd>])}</dl>
        </div>
      </div>
    </div>
  );
}
