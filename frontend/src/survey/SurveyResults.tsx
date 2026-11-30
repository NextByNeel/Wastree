import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Download, Lock, RefreshCw } from "lucide-react";
import { apiPost, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { SurveyLayout } from "./SurveyLayout";
import { SURVEY, allOptions, sectionsFor, type Answer, type Question, type ResultsOut, type Segment, type SurveyResponse } from "./engine";

const KEY = "wastree_survey_key";
const SEGS: Segment[] = ["b2c", "b2b", "collector"];
const SEG_LABEL: Record<Segment, string> = { b2c: "B2C", b2b: "B2B", collector: "Collector" };
const card = "rounded-2xl border border-forest/10 bg-white p-4 shadow-warm";
const COLORS = ["#C8643B", "#E39B2E", "#CBD5C0", "#4CAF50", "#1F4D3A"];

const qOf = (seg: Segment, id: string) => sectionsFor(seg).flatMap((s) => s.questions).find((q) => q.id === id);
const labelOf = (q: Question | undefined, code: string | number) => (q ? allOptions(q).find((o) => o.code === code)?.label : undefined) ?? String(code);
const pct = (n: number, d: number) => (d ? Math.round((n / d) * 1000) / 10 : 0);

function download(name: string, text: string, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); URL.revokeObjectURL(a.href);
}

function toCSV(rows: SurveyResponse[]) {
  const cols: { h: string; get: (r: SurveyResponse) => string }[] = [
    { h: "response_id", get: (r) => r.response_id }, { h: "submitted_at", get: (r) => r.submitted_at }, { h: "segment", get: (r) => r.segment },
    { h: "src", get: (r) => r.src ?? "" }, { h: "device", get: (r) => r.device }, { h: "duration_seconds", get: (r) => String(r.duration_seconds) },
    { h: "S1 How are you answering this survey?", get: (r) => labelOf(SURVEY.segment, r.segment) },
  ];
  for (const seg of SEGS) for (const s of sectionsFor(seg)) {
    if (s.path === "all" && seg !== "b2c") continue;
    for (const q of s.questions) {
      const pre = s.path === "all" ? q.id : `${SEG_LABEL[seg]} ${q.id}`;
      const own = (r: SurveyResponse) => s.path === "all" || r.segment === seg;
      if (q.type === "multi") for (const o of allOptions(q)) cols.push({ h: `${pre} ${q.label}: ${o.label}`, get: (r) => own(r) && Array.isArray(r.answers[q.id]) && (r.answers[q.id] as string[]).includes(o.code) ? "Yes" : "" });
      else if (q.items || q.rows) for (const it of q.items ?? q.rows!) cols.push({ h: `${pre} ${it.label}`, get: (r) => { const v = own(r) ? (r.answers[q.id] as Record<string, string | number> | undefined)?.[it.id] : undefined; if (v === undefined) return ""; const ro = q.rows?.find((x) => x.id === it.id); return ro ? ro.options.find((o) => o.code === v)?.label ?? String(v) : q.type === "likert" ? labelOf(q, v) : String(v); } });
      else cols.push({ h: `${pre} ${q.label}`, get: (r) => { const v = own(r) ? r.answers[q.id] : undefined; return v === undefined ? "" : q.type === "text" || typeof v === "number" ? String(v) : labelOf(q, v as string); } });
      if (allOptions(q).some((o) => o.other)) cols.push({ h: `${pre} other (specified)`, get: (r) => (own(r) ? String(r.answers[`${q.id}_other`] ?? "") : "") });
    }
  }
  const esc = (x: string) => `"${x.replace(/"/g, '""')}"`;
  return "\uFEFF" + [cols.map((c) => esc(c.h)).join(","), ...rows.map((r) => cols.map((c) => esc(c.get(r))).join(","))].join("\r\n");
}

export default function SurveyResults() {
  const [key, setKey] = useState(() => sessionStorage.getItem(KEY) ?? "");
  const [draft, setDraft] = useState("");
  const q = useQuery({
    queryKey: ["survey-results", key],
    queryFn: () => apiPost<ResultsOut>("/survey/results", { key }),
    enabled: !!key, refetchInterval: 30000, retry: false,
  });
  const denied = q.error instanceof ApiError && q.error.status === 401;

  if (!key || denied) return (
    <SurveyLayout title="Survey results">
      <div className={cn(card, "mx-auto mt-10 max-w-sm")} data-testid="results-gate">
        <p className="flex items-center gap-2 font-heading text-xl font-bold text-forest"><Lock size={18} />Results access</p>
        {denied && <p className="mt-2 text-sm font-semibold text-terracotta" role="alert" data-testid="results-denied">That access key is not valid.</p>}
        <label className="mt-3 block text-sm font-semibold" htmlFor="rk">Access key</label>
        <input id="rk" type="password" className="mt-1 h-11 w-full rounded-xl border-2 border-forest/20 px-3 focus-visible:border-forest focus-visible:outline-none" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && draft && (sessionStorage.setItem(KEY, draft), setKey(draft))} data-testid="results-key-input" />
        <Button className="mt-3 w-full rounded-full bg-forest" onClick={() => { if (!draft) return; sessionStorage.setItem(KEY, draft); setKey(draft); }} data-testid="results-key-submit">Open results</Button>
      </div>
    </SurveyLayout>
  );

  return (
    <SurveyLayout title="Survey results" top={<span className="flex items-center gap-1 text-xs text-forest/70"><RefreshCw size={12} className={q.isFetching ? "animate-spin" : ""} />Auto-refresh 30 s</span>}>
      {q.isLoading || !q.data ? <p className="py-10 text-center text-sm" data-testid="results-loading">{q.isError ? "Could not load results." : "Loading results"}</p> : <Dashboard data={q.data} />}
    </SurveyLayout>
  );
}

interface Filters { seg: Segment | "all"; from: string; to: string; src: string; age: string; city: string; org: string; size: string }

function Dashboard({ data }: { data: ResultsOut }) {
  const [f, setF] = useState<Filters>({ seg: "all", from: "", to: "", src: "", age: "", city: "", org: "", size: "" });
  const [chartSeg, setChartSeg] = useState<Segment>("b2c");
  const inDate = (iso: string) => (!f.from || iso.slice(0, 10) >= f.from) && (!f.to || iso.slice(0, 10) <= f.to);
  const rows = useMemo(() => data.responses.filter((r) =>
    (f.seg === "all" || r.segment === f.seg) && inDate(r.submitted_at) && (!f.src || (r.src ?? "direct") === f.src) &&
    (!f.age || (r.segment === "b2c" && r.answers.A1 === f.age)) && (!f.city || (r.segment === "b2c" && r.answers.A2 === f.city)) &&
    (!f.org || (r.segment === "b2b" && r.answers.A1 === f.org)) && (!f.size || (r.segment === "b2b" && r.answers.A3 === f.size))), [data, f]); // eslint-disable-line react-hooks/exhaustive-deps
  const started = data.started.filter((s) => inDate(s.started_at) && (!f.src || (s.src ?? "direct") === f.src)).length;
  const srcs = Array.from(new Set([...data.responses.map((r) => r.src ?? "direct"), ...data.started.map((s) => s.src ?? "direct")]));
  const bySrc = srcs.map((s) => ({ s, n: rows.filter((r) => (r.src ?? "direct") === s).length })).sort((a, b) => b.n - a.n);
  const avg = rows.length ? Math.round(rows.reduce((n, r) => n + r.duration_seconds, 0) / rows.length) : 0;
  const segRows = rows.filter((r) => r.segment === chartSeg);
  const sel = (k: keyof Filters, label: string, opts: { v: string; l: string }[]) => (
    <label className="text-xs font-semibold text-forest">{label}
      <select className="mt-1 block h-10 w-full rounded-lg border border-forest/20 bg-white px-2 text-sm" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} data-testid={`filter-${k}`}><option value="">All</option>{opts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}</select>
    </label>
  );
  const optsOf = (seg: Segment, id: string) => allOptions(qOf(seg, id)!).map((o) => ({ v: o.code, l: o.label }));

  return (
    <div className="space-y-5" data-testid="results-dashboard">
      <h1 className="font-heading text-3xl font-bold text-forest">Survey results</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4" data-testid="results-cards">
        <div className={card}><p className="text-xs font-bold uppercase text-forest/70">Responses</p><p className="text-3xl font-extrabold text-forest" data-testid="results-total">{rows.length}</p><p className="text-xs">{SEGS.map((s) => `${SEG_LABEL[s]} ${rows.filter((r) => r.segment === s).length}`).join(" • ")}</p></div>
        <div className={card}><p className="text-xs font-bold uppercase text-forest/70">Avg completion</p><p className="text-3xl font-extrabold text-forest">{Math.floor(avg / 60)}m {avg % 60}s</p></div>
        <div className={card}><p className="text-xs font-bold uppercase text-forest/70">Completion rate</p><p className="text-3xl font-extrabold text-forest" data-testid="results-completion">{pct(rows.length, started)}%</p><p className="text-xs">{rows.length} submitted of {started} started</p></div>
        <div className={card}><p className="text-xs font-bold uppercase text-forest/70">By source</p>{bySrc.slice(0, 5).map((s) => <p key={s.s} className="flex justify-between text-sm"><span>{s.s}</span><b>{s.n}</b></p>)}</div>
      </div>

      <div className={cn(card, "grid grid-cols-2 gap-3 md:grid-cols-4")} data-testid="results-filters">
        <label className="text-xs font-semibold text-forest">Segment<select className="mt-1 block h-10 w-full rounded-lg border border-forest/20 bg-white px-2 text-sm" value={f.seg} onChange={(e) => setF({ ...f, seg: e.target.value as Filters["seg"] })} data-testid="filter-seg"><option value="all">All</option>{SEGS.map((s) => <option key={s} value={s}>{SEG_LABEL[s]}</option>)}</select></label>
        <label className="text-xs font-semibold text-forest">From<input type="date" className="mt-1 block h-10 w-full rounded-lg border border-forest/20 px-2 text-sm" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} data-testid="filter-from" /></label>
        <label className="text-xs font-semibold text-forest">To<input type="date" className="mt-1 block h-10 w-full rounded-lg border border-forest/20 px-2 text-sm" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} data-testid="filter-to" /></label>
        {sel("src", "Source", srcs.map((s) => ({ v: s, l: s })))}
        {sel("age", "B2C age group", optsOf("b2c", "A1"))}
        {sel("city", "B2C city", optsOf("b2c", "A2"))}
        {sel("org", "B2B organisation type", optsOf("b2b", "A1"))}
        {sel("size", "B2B size", optsOf("b2b", "A3"))}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button className="rounded-full bg-forest" onClick={() => download(`wastree-survey-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(rows), "text/csv;charset=utf-8")} data-testid="export-csv"><Download size={14} className="mr-1" />Download CSV</Button>
        <Button variant="outline" className="rounded-full" onClick={() => download("wastree-survey-raw.json", JSON.stringify(rows, null, 1), "application/json")} data-testid="export-json"><Download size={14} className="mr-1" />Download raw JSON</Button>
      </div>

      <div className="flex gap-2" role="tablist">{SEGS.map((s) => <button key={s} role="tab" aria-selected={chartSeg === s} className={cn("rounded-full border px-4 py-2 text-sm font-bold", chartSeg === s ? "border-forest bg-forest text-sand" : "border-forest/20 bg-white text-forest")} onClick={() => setChartSeg(s)} data-testid={`charts-tab-${s}`}>{SEG_LABEL[s]} ({rows.filter((r) => r.segment === s).length})</button>)}</div>

      <CrossTab seg={chartSeg} rows={segRows} />
      {sectionsFor(chartSeg).map((s) => (
        <section key={s.id} className="space-y-3">
          <h2 className="font-heading text-xl font-bold text-forest">{s.title}</h2>
          {s.questions.map((qq) => <QChart key={qq.id} q={qq} rows={segRows} />)}
        </section>
      ))}
    </div>
  );
}

function Bars({ data }: { data: { name: string; n: number; p: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(120, data.length * 34)}>
      <BarChart data={data} layout="vertical" margin={{ left: 0, right: 50 }}>
        <XAxis type="number" hide domain={[0, 100]} /><YAxis type="category" dataKey="name" width={170} tick={{ fontSize: 11 }} />
        <Tooltip formatter={(v, _n, p) => [`${v}% (n=${(p.payload as { n: number }).n})`, "Share"]} />
        <Bar dataKey="p" fill="#1F4D3A" radius={[0, 6, 6, 0]} label={{ position: "right", fontSize: 11, formatter: (v: unknown) => `${v}%` }} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function QChart({ q, rows }: { q: Question; rows: SurveyResponse[] }) {
  const answered = rows.filter((r) => r.answers[q.id] !== undefined);
  const n = answered.length;
  const head = <p className="mb-2 text-sm font-bold text-forest"><span className="mr-1 text-xs text-terracotta">{q.id}</span>{q.variants ? `${q.label} (or flats, students, rooms)` : q.label} <span className="font-normal text-forest/60">(n={n})</span></p>;
  let body: React.ReactNode = null;
  if (q.type === "single" || q.type === "dropdown" || q.type === "multi") {
    const counts = allOptions(q).map((o) => ({ name: o.label.length > 40 ? `${o.label.slice(0, 38)}…` : o.label, n: answered.filter((r) => { const v = r.answers[q.id]; return Array.isArray(v) ? v.includes(o.code) : v === o.code; }).length })).filter((x) => x.n > 0 || allOptions(q).length <= 13);
    body = <Bars data={counts.map((c) => ({ ...c, p: pct(c.n, n) }))} />;
  } else if (q.type === "likert" || q.type === "rating_grid") {
    const keys = q.type === "likert" ? q.options!.map((o) => o.code) : [1, 2, 3, 4, 5];
    const data = q.items!.map((it) => { const vals = answered.map((r) => (r.answers[q.id] as Record<string, string | number>)[it.id]).filter((x) => x !== undefined); const row: Record<string, number | string> = { name: it.id }; keys.forEach((k) => { row[String(k)] = pct(vals.filter((x) => x === k).length, vals.length); }); if (q.type === "rating_grid") row.avg = vals.length ? Math.round((vals.reduce<number>((a, b) => a + Number(b), 0) / vals.length) * 10) / 10 : 0; return row; });
    body = (<>
      <ResponsiveContainer width="100%" height={Math.max(140, data.length * 34)}>
        <BarChart data={data} layout="vertical" stackOffset="expand"><XAxis type="number" hide /><YAxis type="category" dataKey="name" width={44} tick={{ fontSize: 11 }} /><Tooltip formatter={(v, name) => [`${v}%`, q.type === "likert" ? labelOf(q, String(name)) : `Rating ${name}`]} />
          {keys.map((k, i) => <Bar key={String(k)} dataKey={String(k)} stackId="s" fill={COLORS[i]} />)}
        </BarChart>
      </ResponsiveContainer>
      <ul className="mt-1 space-y-0.5 text-[11px] text-forest/80">{q.items!.map((it, i) => <li key={it.id}><b>{it.id}</b> {it.label}{q.type === "rating_grid" && ` (avg ${data[i].avg})`}</li>)}</ul>
      <p className="mt-1 text-[11px]">{keys.map((k, i) => <span key={String(k)} className="mr-2"><span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm align-middle" style={{ background: COLORS[i] }} />{q.type === "likert" ? labelOf(q, String(k)) : k}</span>)}</p>
    </>);
  } else if (q.type === "matrix_single") {
    body = <div className="space-y-3">{q.rows!.map((r) => { const vals = answered.map((x) => (x.answers[q.id] as Record<string, string>)[r.id]); return <div key={r.id}><p className="text-xs font-semibold">{r.id}: {r.label}</p><Bars data={r.options.map((o) => { const c = vals.filter((v) => v === o.code).length; return { name: o.label, n: c, p: pct(c, vals.length) }; })} /></div>; })}</div>;
  } else if (q.type === "rating5" || q.type === "scale10") {
    const vals = answered.map((r) => Number(r.answers[q.id]));
    const range = q.type === "rating5" ? [1, 2, 3, 4, 5] : Array.from({ length: 11 }, (_, i) => i);
    const avg = vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2) : "0";
    const nps = q.nps && vals.length ? Math.round(pct(vals.filter((v) => v >= 9).length, vals.length) - pct(vals.filter((v) => v <= 6).length, vals.length)) : null;
    body = (<>
      <p className="mb-1 text-sm">Average <b data-testid={`avg-${q.id}`}>{avg}</b>{nps !== null && <> • NPS <b data-testid="nps-value">{nps}</b> (promoters 9-10 minus detractors 0-6)</>}</p>
      <ResponsiveContainer width="100%" height={160}><BarChart data={range.map((x) => ({ name: String(x), n: vals.filter((v) => v === x).length }))}><XAxis dataKey="name" /><YAxis allowDecimals={false} width={28} /><Tooltip /><Bar dataKey="n" fill="#4CAF50">{range.map((x) => <Cell key={x} fill={q.nps ? (x >= 9 ? "#1F4D3A" : x <= 6 ? "#C8643B" : "#E39B2E") : "#4CAF50"} />)}</Bar></BarChart></ResponsiveContainer>
    </>);
  } else if (q.type === "text") {
    body = <ul className="max-h-60 space-y-1.5 overflow-y-auto text-sm">{answered.map((r) => <li key={r.response_id} className="rounded-lg bg-sand p-2">{String(r.answers[q.id] as Answer)}</li>)}{n === 0 && <li className="text-forest/60">No answers yet.</li>}</ul>;
  }
  return <div className={card} data-testid={`chart-${q.id}`}>{head}{body}</div>;
}

function CrossTab({ seg, rows }: { seg: Segment; rows: SurveyResponse[] }) {
  const singles = sectionsFor(seg).flatMap((s) => s.questions).filter((q) => q.type === "single" || q.type === "dropdown");
  const defaults: Record<Segment, [string, string]> = { b2c: ["A1", "C3"], b2b: ["A1", "E2"], collector: ["C1", "C7"] };
  const [pair, setPair] = useState<Record<Segment, [string, string]>>(defaults);
  const [a, b] = pair[seg];
  const qa = singles.find((q) => q.id === a); const qb = singles.find((q) => q.id === b);
  const sel = (i: 0 | 1) => <select className="h-10 rounded-lg border border-forest/20 bg-white px-2 text-sm" value={pair[seg][i]} onChange={(e) => { const p = [...pair[seg]] as [string, string]; p[i] = e.target.value; setPair({ ...pair, [seg]: p }); }} data-testid={`crosstab-${i === 0 ? "rows" : "cols"}`}>{singles.map((q) => <option key={q.id} value={q.id}>{q.id} {q.label.slice(0, 50)}</option>)}</select>;
  const ra = qa ? allOptions(qa) : []; const rb = qb ? allOptions(qb) : [];
  return (
    <div className={card} data-testid="crosstab">
      <p className="mb-2 font-bold text-forest">Cross-tab</p>
      <div className="mb-3 flex flex-wrap items-center gap-2">{sel(0)}<span className="text-sm">×</span>{sel(1)}</div>
      <div className="overflow-x-auto"><table className="w-full text-xs" data-testid="crosstab-table"><thead><tr><th className="p-1.5 text-left">{a} \ {b}</th>{rb.map((o) => <th key={o.code} className="p-1.5 text-left font-semibold">{o.label}</th>)}<th className="p-1.5">Total</th></tr></thead>
        <tbody>{ra.map((oa) => { const inRow = rows.filter((r) => r.answers[a] === oa.code); return <tr key={oa.code} className="border-t border-forest/10"><td className="p-1.5 font-semibold">{oa.label}</td>{rb.map((ob) => <td key={ob.code} className="p-1.5">{inRow.filter((r) => r.answers[b] === ob.code).length}</td>)}<td className="p-1.5 font-bold">{inRow.length}</td></tr>; })}</tbody></table></div>
    </div>
  );
}
