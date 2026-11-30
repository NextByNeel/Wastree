import { QRCodeSVG } from "qrcode.react";
import { BadgeCheck, Printer, TreeDeciduous } from "lucide-react";
import type { Site, Tree, TreePartner } from "@/data/types";
import { fmtDate } from "@/lib/format";
import { Logo } from "@/components/common/Logo";
import { VerificationBadge } from "@/components/common/VerificationBadge";
import { Button } from "@/components/ui/button";

/** Printable Tree Certificate, print via the .print-area rule in index.css. */
export function TreeCertificate({
  tree, ownerName, site, partner, productName,
}: { tree: Tree; ownerName: string; site?: Site; partner?: TreePartner; productName: string }) {
  const planted = tree.plantedDate ? fmtDate(tree.plantedDate) : "Being planted";
  return (
    <div>
      <div className="no-print mb-3 flex justify-end">
        <Button size="sm" className="rounded-full bg-forest hover:bg-forest-deep" onClick={() => window.print()} data-testid="certificate-print-button">
          <Printer size={15} className="mr-1.5" /> Print / save as PDF
        </Button>
      </div>
      <div className="print-area rounded-3xl border-[3px] border-forest bg-white p-2 shadow-warm">
        <div className="rounded-2xl border border-forest/30 px-6 py-8 text-center md:px-12">
          <div className="flex justify-center"><Logo compact={false} /></div>
          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.28em] text-terracotta">A tree for every order</p>
          <h2 className="mt-1 font-heading text-3xl font-bold tracking-tight text-forest">Certificate of Tree Planting</h2>
          <p className="mt-4 text-sm text-muted-foreground">This certifies that</p>
          <p className="font-heading text-2xl font-bold text-forest" data-testid="certificate-owner">{ownerName}</p>
          <p className="mt-1 text-sm text-muted-foreground">purchased {productName} and funded the planting of</p>
          <p className="mt-2 font-heading text-3xl font-extrabold text-forest" data-testid="certificate-tree-id">
            {tree.species} tree <span className="text-leaf">{tree.id}</span>
          </p>
          <div className="mx-auto mt-5 grid max-w-lg gap-1 border-y border-forest/15 py-4 text-sm">
            <p><span className="font-semibold text-muted-foreground">Plantation site: </span>{site?.name ?? "-"}, {site?.district ?? ""}, {site?.state ?? ""}</p>
            <p><span className="font-semibold text-muted-foreground">Planting partner: </span>{partner?.org ?? "-"}</p>
            <p><span className="font-semibold text-muted-foreground">Planted on: </span>{planted}</p>
            <p><span className="font-semibold text-muted-foreground">Verification: </span>
              <VerificationBadge status={tree.verification} className="align-middle" />
            </p>
          </div>
          <div className="mt-6 flex flex-col items-center gap-4 md:flex-row md:justify-center">
            <div className="rounded-xl border border-forest/20 bg-sand p-2.5">
              <QRCodeSVG value={`https://wastree.com/track?id=${tree.id}`} size={92} bgColor="#F4EFE6" fgColor="#1F4D3A" />
              <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Scan to track</p>
            </div>
            <div className="grid gap-3 text-center md:text-left">
              <div>
                <p className="border-t border-forest/40 pt-1 text-xs font-semibold text-forest">Wastree Forestry Operations</p>
                <p className="text-[10px] text-muted-foreground">Impact & Verification</p>
              </div>
              <div>
                <p className="border-t border-forest/40 pt-1 text-xs font-semibold text-forest">{partner?.org ?? "Plantation partner"}</p>
                <p className="text-[10px] text-muted-foreground">Field planting team</p>
              </div>
            </div>
          </div>
          <p className="mx-auto mt-6 flex max-w-md items-start gap-1.5 text-[10px] leading-snug text-muted-foreground">
            <BadgeCheck size={12} className="mt-0.5 shrink-0 text-leaf" />
            Growth and verification statements on this certificate reflect the live record for {tree.id}. Claims marked
            "Wastree verified" or above are backed by geo-tagged field records.
          </p>
          <p className="mt-3 flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-[0.18em] text-forest/50">
            <TreeDeciduous size={11} /> wastree.com • demo prototype
          </p>
        </div>
      </div>
    </div>
  );
}
