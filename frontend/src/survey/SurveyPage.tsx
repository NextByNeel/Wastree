import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Check, ChevronLeft, Copy, Linkedin, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { apiPost, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { SurveyLayout } from "./SurveyLayout";
import { SURVEY, isAnswered, pruneHidden, resolve, sectionsFor, visible, type Answer, type Answers, type Device, type Opt, type Question, type Segment, type SurveyStart, type SurveySubmit, type SurveySubmitOut } from "./engine";

const DRAFT = "wastree_survey_draft";
const DONE = "wastree_survey_done";
const SHARE = "https://wastree.com/form?src=referral";
const LIKERT_SHORT = ["SD", "D", "N", "A", "SA"];

type Stage = "welcome" | "segment" | "section" | "ended" | "thanks" | "done";
interface Draft { stage: Stage; idx: number; segment: Segment | null; answers: Answers; startedAt: number | null; src: string | null; lang: "en" | "hi" }

const device = (): Device => (window.innerWidth < 768 ? "mobile" : "desktop");
const load = (): Draft | null => { try { return JSON.parse(sessionStorage.getItem(DRAFT) ?? "null"); } catch { return null; } };

const card = (on: boolean) => cn(
  "flex w-full min-h-12 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[15px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest",
  on ? "border-forest bg-leaf-soft text-forest" : "border-forest/15 bg-white hover:border-forest/40",
);

export default function SurveyPage() {
  const [params] = useSearchParams();
  const init = load();
  const [d, setD] = useState<Draft>(() => init ?? { stage: localStorage.getItem(DONE) === "true" ? "done" : "welcome", idx: 0, segment: null, answers: {}, startedAt: null, src: params.get("src"), lang: "en" });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [honey, setHoney] = useState("");
  const [msg, setMsg] = useState("");
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (d.stage !== "thanks" && d.stage !== "ended" && d.stage !== "done") sessionStorage.setItem(DRAFT, JSON.stringify(d)); }, [d]);
  useEffect(() => { topRef.current?.scrollIntoView({ block: "start" }); window.scrollTo({ top: 0 }); }, [d.stage, d.idx]);

  const sections = useMemo(() => (d.segment ? sectionsFor(d.segment) : []), [d.segment]);
  const section = sections[d.idx];
  const hi = d.segment === "collector" && d.lang === "hi";
  const t = (en: string, key: string) => (hi ? SURVEY.ui_hi[key] ?? en : en);
  const total = sections.length + 2;
  const step = d.stage === "welcome" ? 0 : d.stage === "segment" ? 1 : d.idx + 2;

  const set = (id: string, v: Answer | undefined) => setD((p) => {
    const a = { ...p.answers };
    if (v === undefined) delete a[id];
    else if (v && typeof v === "object" && !Array.isArray(v)) a[id] = { ...((a[id] as Record<string, string | number>) ?? {}), ...v };
    else a[id] = v;
    return { ...p, answers: a };
  });

  const start = useMutation({ mutationFn: (b: SurveyStart) => apiPost<{ ok: boolean }>("/survey/start", b) });
  const submit = useMutation({
    mutationFn: (b: SurveySubmit) => apiPost<SurveySubmitOut>("/survey/submit", b),
    onSuccess: () => { localStorage.setItem(DONE, "true"); localStorage.setItem(`${DONE}_segment`, d.segment ?? ""); sessionStorage.removeItem(DRAFT); setD((p) => ({ ...p, stage: "thanks" })); },
    onError: (e) => { const detail = e instanceof ApiError ? (e.body as { detail?: string })?.detail : null; setMsg(typeof detail === "string" ? detail : "Something went wrong. Please try again."); },
  });

  const validate = (qs: Question[]) => qs.filter((q) => visible(q, d.answers) && q.required && !isAnswered(q, d.answers[q.id])).map((q) => q.id);

  const next = () => {
    if (!section) return;
    const qs = section.questions;
    const missing = validate(qs);
    setErrors(missing);
    if (missing.length) { toast.error(hi ? "कृपया ज़रूरी सवालों के जवाब दें" : "Please answer the required questions"); document.getElementById(`q-${missing[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    const term = qs.find((q) => q.terminate && d.answers[q.id] === q.terminate.code);
    if (term) { sessionStorage.removeItem(DRAFT); setMsg(term.terminate!.message); setD((p) => ({ ...p, stage: "ended", answers: {} })); return; }
    if (d.idx < sections.length - 1) { setD((p) => ({ ...p, idx: p.idx + 1 })); return; }
    const duration = Math.round((Date.now() - (d.startedAt ?? Date.now())) / 1000);
    if (duration < 60) { setMsg("Please take a little more time to read each question before submitting."); return; }
    setMsg("");
    submit.mutate({ segment: d.segment!, answers: pruneHidden(d.segment!, d.answers), duration_seconds: duration, src: d.src, device: device(), survey_version: "v1", website: honey });
  };

  const back = () => { setErrors([]); setMsg(""); setD((p) => (p.stage === "section" && p.idx > 0 ? { ...p, idx: p.idx - 1 } : { ...p, stage: p.stage === "section" ? "segment" : "welcome" })); };

  const top = (
    <div className="flex items-center gap-3">
      {d.segment === "collector" && d.stage === "section" && (
        <div className="flex rounded-full border border-forest/20 bg-white p-0.5 text-xs font-bold" role="group" aria-label="Language" data-testid="lang-toggle">
          {(["en", "hi"] as const).map((l) => <button key={l} className={cn("rounded-full px-2.5 py-1", d.lang === l ? "bg-forest text-sand" : "text-forest")} onClick={() => setD((p) => ({ ...p, lang: l }))} aria-pressed={d.lang === l} data-testid={`lang-${l}`}>{l === "en" ? "English" : "हिंदी"}</button>)}
        </div>
      )}
    </div>
  );

  const progress = (d.stage === "welcome" || d.stage === "segment" || d.stage === "section") && (
    <div className="mb-5" data-testid="survey-progress">
      <div className="mb-1.5 flex justify-between text-xs font-semibold text-forest/80"><span data-testid="survey-section-name">{d.stage === "welcome" ? "Welcome" : d.stage === "segment" ? "About this survey" : hi ? section?.title_hi ?? section?.title : section?.title}</span><span>{step + 1} / {total || 3}</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-forest/10" role="progressbar" aria-valuemin={0} aria-valuemax={total || 3} aria-valuenow={step + 1}><div className="h-full rounded-full bg-leaf transition-[width] duration-300" style={{ width: `${((step + 1) / (total || 3)) * 100}%` }} /></div>
    </div>
  );

  const footerBar = (label: string, onClick: () => void, disabled = false, showBack = true) => (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-forest/10 bg-sand/95 px-4 py-3 backdrop-blur">
      <div className="mx-auto flex max-w-2xl gap-3">
        {showBack && <Button variant="outline" className="h-12 rounded-full border-forest/30 px-4 text-forest" onClick={back} data-testid="survey-back"><ChevronLeft size={16} />{t("Back", "back")}</Button>}
        <Button className="h-12 flex-1 rounded-full bg-forest text-base font-bold hover:bg-forest-deep" onClick={onClick} disabled={disabled} data-testid="survey-next">{label}</Button>
      </div>
    </div>
  );

  return (
    <SurveyLayout title="Wastree Research Survey" top={top}>
      <div ref={topRef} />
      {progress}

      {d.stage === "done" && (
        <div className="py-10 text-center" data-testid="survey-already-done">
          <Check size={40} className="mx-auto text-leaf" />
          <h1 className="mt-3 font-heading text-3xl font-bold text-forest">You have already responded, thank you</h1>
          {localStorage.getItem(`${DONE}_segment`) === "b2b" && <button className="mt-4 text-sm font-bold text-forest underline" onClick={() => { localStorage.removeItem(DONE); setD({ stage: "welcome", idx: 0, segment: null, answers: {}, startedAt: null, src: d.src, lang: "en" }); }} data-testid="survey-another">Submit another response (for a different organisation)</button>}
        </div>
      )}

      {d.stage === "welcome" && (
        <section data-testid="survey-welcome">
          <h1 className="font-heading text-3xl font-bold leading-tight text-forest md:text-4xl">Help shape Wastree: 6 minutes, no personal details</h1>
          <p className="mt-2 text-sm font-semibold text-terracotta">About 6 to 8 minutes</p>
          <p className="mt-4 text-[15px] leading-relaxed">We are researching how people and organisations in India deal with waste and whether they would buy products made from it. This is an academic MBA capstone study. We do not ask your name, phone, email or company name. Your answers are anonymous and used only for research analysis.</p>
          <p className="mt-3 text-sm leading-relaxed text-forest/80">Wastree is an MBA capstone business plan (Symbiosis School for Online and Digital Learning) for an Indian start-up that collects waste through kabadiwalas, waste-picker collectives and bulk waste generators, upcycles it into design-led products for individual (B2C) and business (B2B) buyers, and funds one tree planted and monitored for three years for every order.</p>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-2xl border border-forest/10 bg-white p-4 text-sm" data-testid="survey-researcher">
            <dt className="font-semibold text-forest">Researcher</dt><dd>Anil Prajapati</dd>
            <dt className="font-semibold text-forest">Program</dt><dd>MBA (Marketing)</dd>
            <dt className="font-semibold text-forest">Institution</dt><dd>Symbiosis International University</dd>
            <dt className="font-semibold text-forest">Project Guide</dt><dd>Dr. Chaitanya Shinkhede</dd>
          </dl>
          <label className={cn(card(consent), "mt-6 cursor-pointer")} data-testid="survey-consent">
            <input type="checkbox" className="h-5 w-5 accent-[#1F4D3A]" checked={consent} onChange={(e) => setConsent(e.target.checked)} data-testid="survey-consent-checkbox" />
            <span>I am 18 or older, I have read the above and I agree to take part voluntarily. <span className="text-terracotta">*</span></span>
          </label>
          {footerBar("Start", () => { if (!consent) { toast.error("Please confirm the consent box to start"); return; } start.mutate({ src: d.src, device: device() }); setD((p) => ({ ...p, stage: "segment", startedAt: p.startedAt ?? Date.now() })); }, false, false)}
        </section>
      )}

      {d.stage === "segment" && (
        <section data-testid="survey-segment">
          <QuestionView q={SURVEY.segment} a={d.answers} set={(id, v) => set(id, v)} err={errors.includes("S1")} hi={false} num="S1" />
          {footerBar("Next", () => { const seg = d.answers.S1 as Segment | undefined; if (!seg) { setErrors(["S1"]); toast.error("Please choose one option"); return; } setErrors([]); setD((p) => ({ ...p, segment: seg, stage: "section", idx: 0 })); })}
        </section>
      )}

      {d.stage === "section" && section && (
        <section data-testid={`survey-section-${section.id}`}>
          {section.intro && <p className="mb-4 rounded-xl bg-white p-3 text-sm font-semibold text-forest shadow-warm">{section.intro}</p>}
          <div className="space-y-6">
            {section.questions.filter((q) => visible(q, d.answers)).map((q) => <QuestionView key={q.id} q={q} a={d.answers} set={set} err={errors.includes(q.id)} hi={hi} num={q.id} />)}
          </div>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" value={honey} onChange={(e) => setHoney(e.target.value)} />
          {msg && <p className="mt-4 rounded-xl bg-terracotta-soft p-3 text-sm font-semibold text-terracotta" role="alert" data-testid="survey-error">{msg}</p>}
          {footerBar(d.idx === sections.length - 1 ? t("Submit my answers", "submit") : t("Next", "next"), next, submit.isPending)}
        </section>
      )}

      {d.stage === "ended" && (
        <div className="py-10 text-center" data-testid="survey-ended"><h1 className="font-heading text-2xl font-bold text-forest">{msg}</h1><p className="mt-2 text-sm text-forest/70">No answers were stored.</p></div>
      )}

      {d.stage === "thanks" && <Thanks />}
    </SurveyLayout>
  );
}

function Thanks() {
  const text = encodeURIComponent(`I just took a 6 minute anonymous survey on waste and upcycling in India. Add your voice: ${SHARE}`);
  return (
    <div className="py-8 text-center" data-testid="survey-thanks">
      <Check size={44} className="mx-auto text-leaf" />
      <h1 className="mt-3 font-heading text-3xl font-bold text-forest">Thank you. Your answers will help shape Wastree's business plan. Every response counts.</h1>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <a href={`https://wa.me/?text=${text}`} target="_blank" rel="noopener" className="inline-flex h-12 items-center gap-2 rounded-full bg-[#25D366] px-5 font-bold text-white" data-testid="share-whatsapp"><MessageCircle size={17} />WhatsApp</a>
        <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(SHARE)}`} target="_blank" rel="noopener" className="inline-flex h-12 items-center gap-2 rounded-full bg-[#0A66C2] px-5 font-bold text-white" data-testid="share-linkedin"><Linkedin size={17} />LinkedIn</a>
        <button onClick={() => { navigator.clipboard?.writeText(SHARE).then(() => toast.success("Link copied"), () => toast.error("Copy failed")); }} className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-forest px-5 font-bold text-forest" data-testid="share-copy"><Copy size={17} />Copy link</button>
      </div>
      <p className="mt-6 text-sm text-forest/80">Want to discuss in detail? Write to us at research@wastree.com</p>
    </div>
  );
}

function OtherBox({ id, a, set, hi }: { id: string; a: Answers; set: (id: string, v: Answer | undefined) => void; hi: boolean }) {
  return <input className="mt-2 h-11 w-full rounded-xl border-2 border-forest/20 bg-white px-3 text-sm focus-visible:border-forest focus-visible:outline-none" maxLength={300} placeholder={hi ? "कृपया लिखें" : "Please specify"} aria-label="Please specify" value={(a[`${id}_other`] as string) ?? ""} onChange={(e) => set(`${id}_other`, e.target.value || undefined)} data-testid={`q-${id}-other-input`} />;
}

function QuestionView({ q, a, set, err, hi, num }: { q: Question; a: Answers; set: (id: string, v: Answer | undefined) => void; err: boolean; hi: boolean; num: string }) {
  const { label, options } = resolve(q, a);
  const L = (o: Opt) => (hi && o.label_hi ? o.label_hi : o.label);
  const v = a[q.id];
  const otherOn = options.some((o) => o.other && (v === o.code || (Array.isArray(v) && v.includes(o.code))));
  const legend = (
    <legend className="mb-3 text-[17px] font-bold leading-snug text-forest">
      <span className="mr-1.5 text-xs font-extrabold text-terracotta">{num}</span>{hi && q.label_hi ? q.label_hi : label}
      {q.required ? <span className="text-terracotta" aria-label="required"> *</span> : <span className="ml-1 text-xs font-medium text-forest/60">({hi ? "वैकल्पिक" : "optional"})</span>}
    </legend>
  );
  const box = cn("rounded-2xl", err && "ring-2 ring-terracotta ring-offset-4 ring-offset-sand");
  const multiToggle = (o: Opt) => {
    const cur = Array.isArray(v) ? v : [];
    if (cur.includes(o.code)) { set(q.id, cur.filter((c) => c !== o.code)); return; }
    if (o.exclusive) { set(q.id, [o.code]); return; }
    const base = cur.filter((c) => !options.find((x) => x.code === c)?.exclusive);
    if (q.max && base.length >= q.max) { toast.error(`Select up to ${q.max}`); return; }
    set(q.id, [...base, o.code]);
  };

  return (
    <fieldset id={`q-${q.id}`} className={box} data-testid={`q-${q.id}`}>
      {legend}
      {q.type === "single" && (
        <div className="space-y-2" role="radiogroup">{options.map((o) => <button key={o.code} role="radio" aria-checked={v === o.code} className={card(v === o.code)} onClick={() => set(q.id, o.code)} data-testid={`q-${q.id}-opt-${o.code}`}><span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-full border-2", v === o.code ? "border-forest" : "border-forest/30")}>{v === o.code && <span className="h-2.5 w-2.5 rounded-full bg-forest" />}</span>{L(o)}</button>)}</div>
      )}
      {q.type === "multi" && (
        <div className="space-y-2">{q.max && <p className="-mt-1 mb-1 text-xs text-forest/70">Select up to {q.max}</p>}{options.map((o) => { const on = Array.isArray(v) && v.includes(o.code); return <button key={o.code} role="checkbox" aria-checked={on} className={card(on)} onClick={() => multiToggle(o)} data-testid={`q-${q.id}-opt-${o.code}`}><span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-md border-2", on ? "border-forest bg-forest text-white" : "border-forest/30")}>{on && <Check size={13} />}</span>{L(o)}</button>; })}</div>
      )}
      {q.type === "dropdown" && (
        <select className="h-12 w-full rounded-xl border-2 border-forest/20 bg-white px-3 text-[15px] focus-visible:border-forest focus-visible:outline-none" value={(v as string) ?? ""} onChange={(e) => set(q.id, e.target.value || undefined)} aria-label={label} data-testid={`q-${q.id}-select`}>
          <option value="">Choose one</option>{options.map((o) => <option key={o.code} value={o.code}>{L(o)}</option>)}
        </select>
      )}
      {otherOn && <OtherBox id={q.id} a={a} set={set} hi={hi} />}
      {(q.type === "likert" || q.type === "rating_grid") && (
        <div className="space-y-3">{q.items!.map((it) => { const cur = (v as Record<string, string | number> | undefined)?.[it.id]; const choices = q.type === "likert" ? options.map((o, i) => ({ c: o.code as string | number, l: o.label, s: LIKERT_SHORT[i] })) : [1, 2, 3, 4, 5].map((n) => ({ c: n as string | number, l: String(n), s: String(n) })); return (
          <div key={it.id} className="rounded-2xl border border-forest/10 bg-white p-3" role="radiogroup" aria-label={it.label} data-testid={`q-${it.id}`}>
            <p className="mb-2 text-sm font-semibold"><span className="mr-1 text-xs text-terracotta">{it.id}</span>{it.label}</p>
            <div className="grid grid-cols-5 gap-1.5">{choices.map((ch) => <button key={String(ch.c)} role="radio" aria-checked={cur === ch.c} aria-label={ch.l} title={ch.l} onClick={() => set(q.id, { [it.id]: ch.c })} className={cn("flex min-h-12 flex-col items-center justify-center rounded-xl border-2 text-xs font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-forest", cur === ch.c ? "border-forest bg-forest text-sand" : "border-forest/15 bg-sand/50 text-forest")} data-testid={`q-${it.id}-opt-${ch.c}`}><span>{ch.s}</span>{q.type === "likert" && <span className="hidden text-[10px] font-medium sm:block">{ch.l}</span>}</button>)}</div>
          </div>); })}
          {q.type === "likert" && <p className="text-[11px] text-forest/70">SD Strongly disagree • D Disagree • N Neutral • A Agree • SA Strongly agree</p>}
        </div>
      )}
      {q.type === "matrix_single" && (
        <div className="space-y-4">{q.rows!.map((r) => { const cur = (v as Record<string, string> | undefined)?.[r.id]; return (
          <div key={r.id} className="rounded-2xl border border-forest/10 bg-white p-3" role="radiogroup" aria-label={r.label} data-testid={`q-${r.id}`}>
            <p className="mb-2 text-sm font-semibold"><span className="mr-1 text-xs text-terracotta">{r.id}</span>{r.label}</p>
            <div className="grid grid-cols-2 gap-2">{r.options.map((o) => <button key={o.code} role="radio" aria-checked={cur === o.code} onClick={() => set(q.id, { [r.id]: o.code })} className={cn(card(cur === o.code), "min-h-11 justify-center px-2 py-2 text-sm")} data-testid={`q-${r.id}-opt-${o.code}`}>{o.label}</button>)}</div>
          </div>); })}</div>
      )}
      {(q.type === "rating5" || q.type === "scale10") && (
        <div>
          <div className={cn("grid gap-1.5", q.type === "rating5" ? "grid-cols-5" : "grid-cols-6 sm:grid-cols-11")} role="radiogroup">{Array.from({ length: q.type === "rating5" ? 5 : 11 }, (_, i) => (q.type === "rating5" ? i + 1 : i)).map((n) => <button key={n} role="radio" aria-checked={v === n} aria-label={String(n)} onClick={() => set(q.id, n)} className={cn("h-12 rounded-xl border-2 text-base font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-forest", v === n ? "border-forest bg-forest text-sand" : "border-forest/15 bg-white text-forest")} data-testid={`q-${q.id}-opt-${n}`}>{n}</button>)}</div>
          <div className="mt-1.5 flex justify-between text-xs text-forest/70"><span>{q.type === "rating5" ? "1" : "0"}: {q.low}</span><span>{q.type === "rating5" ? "5" : "10"}: {q.high}</span></div>
        </div>
      )}
      {q.type === "text" && (
        <div><textarea className="min-h-28 w-full rounded-xl border-2 border-forest/20 bg-white p-3 text-[15px] focus-visible:border-forest focus-visible:outline-none" maxLength={300} value={(v as string) ?? ""} onChange={(e) => set(q.id, e.target.value || undefined)} aria-label={label} data-testid={`q-${q.id}-text`} /><p className="text-right text-xs text-forest/60">{((v as string) ?? "").length}/300</p></div>
      )}
      {err && <p className="mt-2 text-sm font-semibold text-terracotta" role="alert">{hi ? "यह सवाल ज़रूरी है" : "This question is required"}</p>}
    </fieldset>
  );
}
