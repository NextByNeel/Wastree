import { useEffect, type ReactNode } from "react";
import { Sprout } from "lucide-react";

const OG_IMAGE = "https://static.prod-images.emergentagent.com/jobs/758e7484-68df-4149-ab91-ef90b6f5132a/images/1d2b916a9050057b6e3f28b259bb41bf592d0b0553b439de523f43e66b599a84.jpeg";

/** Sets title, robots noindex and Open Graph tags while a survey route is mounted, restoring them on leave. */
function useSurveyHead(title: string) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title;
    const tags: [string, string, string][] = [
      ["name", "robots", "noindex, nofollow"],
      ["property", "og:title", "Wastree Research Survey"],
      ["property", "og:description", "6 to 8 minutes, anonymous, no personal details. Help shape an MBA capstone on waste and upcycling in India."],
      ["property", "og:image", OG_IMAGE],
      ["property", "og:type", "website"],
      ["name", "twitter:card", "summary_large_image"],
    ];
    const added: HTMLMetaElement[] = [];
    const replaced: [HTMLMetaElement, string][] = [];
    for (const [attr, key, content] of tags) {
      const existing = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (existing) { replaced.push([existing, existing.content]); existing.content = content; continue; }
      const m = document.createElement("meta"); m.setAttribute(attr, key); m.content = content; document.head.appendChild(m); added.push(m);
    }
    return () => { document.title = prevTitle; added.forEach((m) => m.remove()); replaced.forEach(([m, c]) => { m.content = c; }); };
  }, [title]);
}

export function SurveyLayout({ title, children, top }: { title: string; children: ReactNode; top?: ReactNode }) {
  useSurveyHead(title);
  return (
    <div className="flex min-h-dvh flex-col bg-sand text-[#1E1E1E]" data-testid="survey-layout">
      <header className="sticky top-0 z-30 border-b border-forest/10 bg-sand/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 px-4 py-3">
          <a href="/" target="_blank" rel="noopener" aria-label="Wastree (opens in a new tab)" className="inline-flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-forest" data-testid="survey-logo"><span className="grid h-8 w-8 place-items-center rounded-full bg-forest text-leaf"><Sprout size={16} /></span><span className="font-heading text-xl font-bold text-forest">Wastree</span></a>
          {top}
        </div>
      </header>
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-32 pt-5">{children}</main>
      <footer className="px-4 pb-28 pt-4 text-center text-xs text-forest/70" data-testid="survey-footer">Academic research for an MBA capstone project. Anonymous and voluntary.</footer>
    </div>
  );
}
