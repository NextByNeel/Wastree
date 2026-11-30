import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { AlertTriangle, Copy, Download, ExternalLink, Search } from "lucide-react";
import { toast } from "sonner";
import { CONFLICTS, GAPS, REFERENCES, RESEARCH_DATE, SECTIONS, apa, type RefStatus } from "@/data/references";
import { Citation, ClaimBadge, STATUS_LABEL } from "@/components/common/Citation";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const csvCell = (v: string) => `"${v.replace(/"/g, '""')}"`;

export default function Research() {
  const [q, setQ] = useState("");
  const [sec, setSec] = useState("all");
  const [st, setSt] = useState<"all" | RefStatus>("all");
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => {
      const el = document.getElementById(hash.slice(1));
      if (el) { el.scrollIntoView({ block: "center" }); el.classList.add("ring-2", "ring-leaf"); setTimeout(() => el.classList.remove("ring-2", "ring-leaf"), 2200); }
    }, 150);
    return () => clearTimeout(t);
  }, [hash]);

  const list = useMemo(() => REFERENCES.filter((r) =>
    (sec === "all" || r.section === sec) && (st === "all" || r.status === st) &&
    (!q || `${r.id} ${r.claim} ${r.source}`.toLowerCase().includes(q.toLowerCase()))), [q, sec, st]);

  const count = (s: RefStatus) => REFERENCES.filter((r) => r.status === s).length;
  const download = () => {
    const rows = [["ID", "Section", "Claim", "Source", "URL", "Status", "Used on"], ...REFERENCES.map((r) => [r.id, SECTIONS.find((x) => x.key === r.section)?.title ?? r.section, r.claim, r.source, r.urls.join(" ; "), STATUS_LABEL[r.status], (r.usedOn ?? []).join(" ; ")])];
    const blob = new Blob([rows.map((r) => r.map(csvCell).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "wastree-bibliography.csv"; a.click(); URL.revokeObjectURL(a.href);
    toast.success("Bibliography downloaded");
  };
  const copy = (id: string) => { const r = REFERENCES.find((x) => x.id === id); if (!r) return; navigator.clipboard?.writeText(apa(r)).catch(() => undefined); toast.success(`Citation ${id} copied`); };

  const toc = [...SECTIONS.map((s) => ({ k: s.key, t: s.title })), { k: "conflicts", t: "Conflicting data and how we handled it" }, { k: "gaps", t: "Known gaps (to verify before submission)" }, { k: "bibliography", t: "Full bibliography" }];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
      <p className="overline-label">Research and References</p>
      <h1 className="mt-1 font-heading text-4xl font-bold tracking-tight text-forest">Every number, with its source</h1>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground">Every number on wastree.com is listed here with its source. Where sources disagree, we show both.</p>

      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-6" data-testid="research-summary">
        {[["Total references", REFERENCES.length], ["Sourced", count("S")], ["Secondary source", count("SS")], ["Estimates", "Financial model"], ["Needs verification", count("NV") + GAPS.length], ["Last updated", RESEARCH_DATE]].map(([k, v]) => (
          <div key={k as string} className="rounded-2xl border border-forest/10 bg-white p-3 shadow-warm"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{k as string}</p><p className="text-lg font-extrabold text-forest">{v as string | number}</p></div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
        <nav className="h-fit rounded-2xl border border-forest/10 bg-white p-3 shadow-warm lg:sticky lg:top-20" aria-label="Research contents">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Contents</p>
          <ol className="space-y-1 text-xs">{toc.map((x, i) => <li key={x.k}><a href={`#sec-${x.k}`} className="font-semibold text-forest hover:text-leaf">{i + 1}. {x.t}</a></li>)}</ol>
        </nav>

        <div className="min-w-0 space-y-8">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-forest/10 bg-white p-3 shadow-warm">
            <div className="relative min-w-[200px] flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search claims, sources or IDs" className="pl-9" data-testid="research-search" /></div>
            <select value={sec} onChange={(e) => setSec(e.target.value)} className="h-9 rounded-lg border border-input bg-white px-2 text-sm" data-testid="research-filter-section"><option value="all">All sections</option>{SECTIONS.map((s) => <option key={s.key} value={s.key}>{s.title}</option>)}</select>
            <select value={st} onChange={(e) => setSt(e.target.value as "all" | RefStatus)} className="h-9 rounded-lg border border-input bg-white px-2 text-sm" data-testid="research-filter-status"><option value="all">All statuses</option><option value="S">Sourced</option><option value="SS">Secondary source</option><option value="NV">Needs verification</option></select>
            <button onClick={download} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-forest px-4 text-sm font-bold text-sand hover:bg-forest-deep" data-testid="research-download-csv"><Download size={14} />Download bibliography</button>
          </div>

          {SECTIONS.map((s) => {
            const rows = list.filter((r) => r.section === s.key);
            if (rows.length === 0 && s.key !== "finance") return null;
            return (
              <section key={s.key} id={`sec-${s.key}`} className="scroll-mt-24">
                <h2 className="font-heading text-2xl font-bold text-forest">{s.title}</h2>
                <p className="mb-3 mt-1 text-sm text-muted-foreground">{s.intro}</p>
                {rows.length > 0 && (
                  <div className="overflow-x-auto rounded-2xl border border-forest/10 bg-white shadow-warm">
                    <table className="w-full text-sm">
                      <thead className="bg-sand-card text-left text-[10px] uppercase tracking-wider text-forest"><tr><th className="p-2.5">ID</th><th className="p-2.5">Claim / figure</th><th className="p-2.5">Source</th><th className="p-2.5">URL</th><th className="p-2.5">Status</th><th className="p-2.5">Used on</th><th className="p-2.5" /></tr></thead>
                      <tbody>{rows.map((r) => (
                        <tr key={r.id} id={`ref-${r.id}`} className="scroll-mt-24 border-t border-forest/8 align-top transition-shadow duration-300" data-testid={`ref-row-${r.id}`}>
                          <td className="p-2.5 font-mono text-xs font-bold text-forest">{r.id}</td>
                          <td className="p-2.5 text-xs">{r.claim}{r.note && <span className="mt-0.5 block text-[10px] italic text-muted-foreground">{r.note}</span>}</td>
                          <td className="p-2.5 text-xs">{r.source}</td>
                          <td className="p-2.5 text-xs">{r.urls.length ? r.urls.map((u, i) => <a key={u} href={u} target="_blank" rel="noopener noreferrer" className="mb-0.5 flex items-center gap-1 font-semibold text-forest underline decoration-leaf/60 hover:text-leaf">Link {i + 1}<ExternalLink size={10} /></a>) : <span className="text-terracotta">URL to be added</span>}</td>
                          <td className="p-2.5"><ClaimBadge status={STATUS_LABEL[r.status]} /></td>
                          <td className="p-2.5 text-[11px] text-muted-foreground">{(r.usedOn ?? []).join(", ")}</td>
                          <td className="p-2.5"><button aria-label={`Copy citation ${r.id}`} onClick={() => copy(r.id)} className="rounded-lg p-1.5 text-forest hover:bg-leaf-soft" data-testid={`copy-citation-${r.id}`}><Copy size={13} /></button></td>
                        </tr>))}
                      </tbody>
                    </table>
                  </div>
                )}
                {s.key === "finance" && <div className="flex items-center gap-2 rounded-xl bg-white p-3 text-xs shadow-warm"><ClaimBadge status="Estimate" /> Revenue, margin, EBITDA and break-even figures are Estimates derived from the cited inputs in sections 4, 5 and 11.</div>}
              </section>
            );
          })}
          {list.length === 0 && <p className="rounded-2xl bg-white p-6 text-center text-sm text-muted-foreground">No references match this search.</p>}

          <section id="sec-conflicts" className="scroll-mt-24">
            <h2 className="font-heading text-2xl font-bold text-forest">Conflicting data and how we handled it</h2>
            <div className="mt-3 grid gap-3 md:grid-cols-2">{CONFLICTS.map((c) => <div key={c.t} className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4" data-testid={`conflict-${c.t.toLowerCase().replace(/ /g, "-")}`}><p className="font-bold text-forest">{c.t}<Citation ids={c.refs} /></p><p className="mt-1 text-sm text-foreground/80">{c.d}</p></div>)}</div>
          </section>

          <section id="sec-gaps" className="scroll-mt-24">
            <h2 className="font-heading text-2xl font-bold text-forest">Known gaps (to verify before submission)</h2>
            <ul className="mt-3 grid gap-2 md:grid-cols-2">{GAPS.map((g) => <li key={g} className="flex items-start gap-2 rounded-xl border border-terracotta/30 bg-white p-3 text-sm"><AlertTriangle size={14} className="mt-0.5 shrink-0 text-terracotta" /><span className="flex-1">{g}</span><ClaimBadge status="Needs verification" /></li>)}</ul>
          </section>

          <section id="sec-bibliography" className="scroll-mt-24">
            <h2 className="font-heading text-2xl font-bold text-forest">Full bibliography</h2>
            <ol className="mt-3 space-y-1.5 text-xs text-foreground/80">{REFERENCES.map((r) => <li key={r.id} className={cn("rounded-lg bg-white/70 px-3 py-1.5")}><b className="font-mono text-forest">[{r.id}]</b> {apa(r)}</li>)}</ol>
          </section>

          <p className="rounded-2xl bg-forest p-4 text-xs leading-relaxed text-sand/85"><b className="text-leaf">Methodology.</b> Research conducted {RESEARCH_DATE} using public government data, company filings reported in news, supplier listings and NGO reports. Prices exclude GST unless noted. Estimates are built from cited inputs.</p>
        </div>
      </div>
    </div>
  );
}
