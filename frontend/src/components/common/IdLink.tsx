import { Link } from "react-router-dom";

/** Human-readable IDs are clickable everywhere — they open the public trace page. */
export function IdLink({ id, className = "" }: { id: string; className?: string }) {
  return (
    <Link
      to={`/track?id=${encodeURIComponent(id)}`}
      data-testid={`id-link-${id.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
      className={`inline-flex cursor-pointer items-center gap-1 rounded-md font-mono text-xs font-bold tracking-tight text-forest underline decoration-leaf/60 decoration-2 underline-offset-2 transition-colors duration-200 hover:text-leaf ${className}`}
      onClick={(e) => e.stopPropagation()}
    >
      {id}
    </Link>
  );
}
