import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MapPin, QrCode, ScanLine, Search, TreeDeciduous } from "lucide-react";
import { useWastree } from "@/store/store";
import { buildChain } from "@/lib/trace";
import { PRODUCT_MAP } from "@/data/products";
import { fmtDate } from "@/lib/format";
import { EmptyState, KV, PageTitle } from "@/components/common/Bits";
import { TraceChain } from "@/components/traceability/TraceChain";
import { TreeGrowthTimeline } from "@/components/trees/TreeGrowthTimeline";
import { VerificationBadge } from "@/components/common/VerificationBadge";
import { MapViewer } from "@/components/maps/MapViewer";
import { Img } from "@/components/common/Img";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Track({ embedded = false }: { embedded?: boolean }) {
  const { s } = useWastree();
  const [params, setParams] = useSearchParams();
  const initial = params.get("id") ?? "";
  const [q, setQ] = useState(initial);
  const [scanning, setScanning] = useState(false);
  useEffect(() => setQ(initial), [initial]);

  const id = initial.trim().toUpperCase();
  const chain = useMemo(() => (id ? buildChain(s, id) : null), [s, id]);
  const tree = chain ? (chain.trees.find((t) => t.id === id) ?? chain.trees.find((t) => !t.replacedBy && t.verification !== "Rejected") ?? chain.trees[0]) : undefined;
  const site = tree ? s.sites.find((x) => x.id === tree.siteId) : undefined;
  const partner = tree ? s.treePartners.find((x) => x.id === tree.partnerId) : undefined;
  const unit = chain?.units.find((u) => u.id === id) ?? (tree ? chain?.units.find((u) => u.id === tree.productUnitId) : chain?.units[0]);

  const submit = (v: string) => setParams(v ? { id: v.trim().toUpperCase() } : {}, { replace: false });
  const scan = () => {
    setScanning(true);
    setTimeout(() => {
      const t = s.trees.find((x) => x.verification === "Wastree verified" && x.customerId === "CUS-001") ?? s.trees[0];
      setScanning(false);
      submit(t.productUnitId);
    }, 1400);
  };
  const samples = [
    s.trees.find((t) => t.verification === "Independently audited")?.id,
    s.trees.find((t) => t.verification === "Rejected")?.id,
    s.units.find((u) => u.status === "Sold")?.id,
    s.pickups.find((p) => p.wasteBatchId)?.id,
  ].filter(Boolean) as string[];

  return (
    <div className={embedded ? "" : "mx-auto w-full max-w-7xl px-4 py-8 md:px-6"}>
      <PageTitle title={embedded ? "Traceability Explorer" : "Track a Tree / Product"} sub="Enter any Tree, Product, Order, Batch or Pickup ID — or simulate scanning the QR on your product." />
      <form onSubmit={(e) => { e.preventDefault(); submit(q); }} className="flex flex-wrap gap-2 rounded-2xl border border-forest/10 bg-white p-3 shadow-warm">
        <div className="relative min-w-[220px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. TREE-MH-000512 or WT-PRD-000512" className="h-11 pl-9 font-mono" data-testid="track-search-input" />
        </div>
        <Button type="submit" className="h-11 rounded-full bg-forest px-6" data-testid="track-search-button">Track</Button>
        <Button type="button" variant="outline" className="h-11 rounded-full border-forest/30 text-forest" onClick={scan} data-testid="track-scan-qr-button"><QrCode size={16} className="mr-1.5" />Scan QR</Button>
      </form>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        Try:
        {samples.map((x) => <button key={x} onClick={() => submit(x)} className="rounded-full border border-forest/15 bg-white px-2 py-0.5 font-mono font-bold text-forest hover:bg-leaf-soft" data-testid={`track-sample-${x.toLowerCase()}`}>{x}</button>)}
      </div>

      {scanning && (
        <div className="mt-6 grid place-items-center rounded-2xl border border-forest/10 bg-forest p-10 text-sand" data-testid="qr-scan-sim">
          <div className="relative h-40 w-40 rounded-2xl border-2 border-leaf/70">
            <ScanLine size={40} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse text-leaf" />
          </div>
          <p className="mt-3 text-sm font-semibold">Scanning product QR…</p>
        </div>
      )}

      {!scanning && id && !chain && (
        <div className="mt-6"><EmptyState icon={Search} title={`No record found for ${id}`} body="Check the ID on your product tag or certificate. IDs look like TREE-MH-000512, WT-PRD-000512, ORD-B2C-10234." /></div>
      )}

      {!scanning && chain && (
        <div className="mt-6 space-y-5 animate-fade-up">
          <div className="rounded-2xl border border-forest/10 bg-white p-4 shadow-warm">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">Full journey for <span className="font-mono text-forest">{id}</span></p>
            <TraceChain chain={chain} />
          </div>
          {tree && (
            <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
              <div className="space-y-4">
                <div className="overflow-hidden rounded-2xl border border-forest/10 bg-white shadow-warm">
                  <Img src={tree.photo ?? site?.photo} alt={`${tree.species} tree`} className="h-56 w-full object-cover" />
                  <div className="p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <TreeDeciduous size={18} className="text-leaf" />
                      <p className="font-heading text-xl font-bold text-forest" data-testid="track-tree-id">{tree.species} • {tree.id}</p>
                    </div>
                    <div className="mt-2" data-testid="track-verification"><VerificationBadge status={tree.verification} /></div>
                    <div className="mt-3 divide-y divide-forest/8">
                      <KV k="Funded by" v={unit ? `${PRODUCT_MAP[unit.productId].name} (${unit.id})` : tree.orderId} />
                      <KV k="Partner" v={partner?.org ?? "—"} />
                      <KV k="Site" v={`${site?.name}, ${site?.state}`} />
                      <KV k="Planted" v={fmtDate(tree.plantedDate)} />
                      <KV k="Height" v={tree.heightCm ? `${tree.heightCm} cm` : "—"} />
                      {tree.gps && <KV k="GPS" v={<span className="font-mono text-xs">{tree.gps.lat.toFixed(4)}, {tree.gps.lng.toFixed(4)} ±{tree.gps.accuracy}m</span>} />}
                    </div>
                  </div>
                </div>
                <MapViewer height={240} zoom={11} markers={site ? [{ lat: tree.gps?.lat ?? site.lat, lng: tree.gps?.lng ?? site.lng, label: tree.id, sub: `${tree.species} • ${site.name}`, kind: "tree" }] : []} />
                <p className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin size={12} />{tree.gps ? "Pin shows partner-reported GPS" : "Pin shows the reserved plantation site (not yet planted)"}</p>
              </div>
              <div className="rounded-2xl border border-forest/10 bg-white p-5 shadow-warm">
                <p className="mb-4 font-heading text-lg font-bold text-forest">Growth timeline</p>
                <TreeGrowthTimeline tree={tree} />
              </div>
            </div>
          )}
        </div>
      )}

      {!id && !scanning && (
        <div className="mt-8"><EmptyState icon={TreeDeciduous} title="Every product has a story" body="Search an ID or tap Scan QR to see the full journey from waste pickup to a verified tree." /></div>
      )}
    </div>
  );
}
