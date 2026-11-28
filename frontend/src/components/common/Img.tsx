import { useState } from "react";
import { Leaf } from "lucide-react";

/** Image with graceful fallback (works offline / on the static preview). */
export function Img({
  src, alt, className = "", fallbackClass = "bg-gradient-to-br from-leaf-soft via-sand-card to-sand",
}: { src?: string; alt: string; className?: string; fallbackClass?: string }) {
  const [err, setErr] = useState(false);
  if (err || !src) {
    return (
      <div
        role="img" aria-label={alt}
        className={`grid place-items-center text-forest/50 ${fallbackClass} ${className}`}
      >
        <Leaf size={28} />
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setErr(true)} className={className} />;
}
