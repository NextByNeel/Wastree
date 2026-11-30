import Q from "./questions.json";

// Mirrors backend/models/survey.py (keep in sync by hand).
export type Segment = "b2c" | "b2b" | "collector";
export type Device = "mobile" | "desktop";
export type Answer = string | number | string[] | Record<string, string | number>;
export type Answers = Record<string, Answer>;
export interface SurveySubmit { segment: Segment; answers: Answers; duration_seconds: number; src: string | null; device: Device; survey_version: "v1"; website: string }
export interface SurveySubmitOut { response_id: string }
export interface SurveyStart { src: string | null; device: Device }
export interface SurveyResponse { response_id: string; submitted_at: string; segment: Segment; answers: Answers; duration_seconds: number; src: string | null; device: Device; survey_version: string }
export interface SurveyStarted { started_at: string; src: string | null }
export interface ResultsOut { responses: SurveyResponse[]; started: SurveyStarted[] }

export interface Opt { code: string; label: string; label_hi?: string; other?: boolean; exclusive?: boolean }
export type Cond = { q: string; eq?: string; neq?: string; includes?: string } | { any: Cond[] };
export interface Question {
  id: string; type: "single" | "multi" | "dropdown" | "likert" | "rating_grid" | "matrix_single" | "rating5" | "scale10" | "text";
  label: string; label_hi?: string; required: boolean; options?: Opt[]; max?: number;
  items?: { id: string; label: string }[]; rows?: { id: string; label: string; options: Opt[] }[];
  showIf?: Cond; hideIf?: Cond; variants?: { when: Cond; label: string; options: Opt[] }[];
  terminate?: { code: string; message: string }; low?: string; high?: string; nps?: boolean;
}
export interface Section { id: string; path: Segment | "all"; title: string; title_hi?: string; intro?: string; questions: Question[] }

export const SURVEY = Q as unknown as { version: "v1"; segment: Question; sections: Section[]; ui_hi: Record<string, string> };

export const sectionsFor = (seg: Segment) => SURVEY.sections.filter((s) => s.path === seg || s.path === "all");

export function test(c: Cond | undefined, a: Answers): boolean {
  if (!c) return true;
  if ("any" in c) return c.any.some((x) => test(x, a));
  const v = a[c.q];
  if (c.eq !== undefined) return v === c.eq;
  if (c.neq !== undefined) return v !== undefined && v !== c.neq;
  if (c.includes !== undefined) return Array.isArray(v) && v.includes(c.includes);
  return true;
}

export const visible = (q: Question, a: Answers) => test(q.showIf, a) && !(q.hideIf && test(q.hideIf, a));

/** Resolve label and options for a question (A3 changes by organisation type). */
export function resolve(q: Question, a: Answers): { label: string; options: Opt[] } {
  const v = q.variants?.find((x) => test(x.when, a));
  return { label: v?.label ?? q.label, options: v?.options ?? q.options ?? [] };
}

export function isAnswered(q: Question, v: Answer | undefined): boolean {
  if (v === undefined || v === "") return false;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === "object") {
    const keys = q.items?.map((i) => i.id) ?? q.rows?.map((r) => r.id) ?? [];
    return keys.every((k) => (v as Record<string, unknown>)[k] !== undefined);
  }
  return true;
}

/** Drop answers to questions that are hidden by branching, so stored data only holds what was shown. */
export function pruneHidden(seg: Segment, a: Answers): Answers {
  const out: Answers = {};
  for (const s of sectionsFor(seg)) for (const q of s.questions) {
    if (!visible(q, a)) continue;
    if (a[q.id] !== undefined) out[q.id] = a[q.id];
    if (a[`${q.id}_other`] !== undefined) out[`${q.id}_other`] = a[`${q.id}_other`];
  }
  if (a.S1) out.S1 = a.S1;
  return out;
}

/** All option lists for a question id across variants, for label lookups in results. */
export function allOptions(q: Question): Opt[] {
  return [...(q.options ?? []), ...(q.variants?.flatMap((v) => v.options) ?? [])];
}

export const fmtINR = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
