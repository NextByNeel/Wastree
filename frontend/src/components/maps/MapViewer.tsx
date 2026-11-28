import { useEffect, useRef } from "react";
import L from "leaflet";

export interface MapMarker {
  lat: number; lng: number; label: string; sub?: string;
  kind?: "tree" | "pickup" | "site" | "hub" | "customer";
  color?: string;
}

const KIND_COLOR: Record<string, string> = {
  tree: "#2E7D32", pickup: "#C8643B", site: "#1F4D3A", hub: "#4CAF50", customer: "#B5893C",
};

/**
 * Leaflet + OpenStreetMap map with circle markers. Raw Leaflet (no react-leaflet)
 * to keep the React 19 surface minimal; tiles load from the OSM CDN.
 */
export function MapViewer({
  markers, height = 280, zoom = 10, center, className = "",
}: { markers: MapMarker[]; height?: number; zoom?: number; center?: [number, number]; className?: string }) {
  const divRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!divRef.current || mapRef.current) return;
    const map = L.map(divRef.current, { scrollWheelZoom: false, attributionControl: true, zoomAnimation: false, fadeAnimation: false, markerZoomAnimation: false });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    map.setView(center ?? [20.59, 78.96], zoom, { animate: false }); // default: India view
    return () => { map.remove(); mapRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();
    if (markers.length === 0) { map.setView(center ?? [20.59, 78.96], zoom, { animate: false }); return; }
    for (const m of markers) {
      const color = m.color ?? KIND_COLOR[m.kind ?? "customer"] ?? "#1F4D3A";
      const marker = L.circleMarker([m.lat, m.lng], {
        radius: 8, color, weight: 2.5, fillColor: color, fillOpacity: 0.75,
      }).addTo(layer);
      marker.bindPopup(
        `<div style="font-family:'Plus Jakarta Sans',sans-serif;min-width:140px">
           <div style="font-weight:800;color:#1F4D3A;font-size:12.5px">${m.label}</div>
           ${m.sub ? `<div style="font-size:11.5px;color:#524E48;margin-top:2px">${m.sub}</div>` : ""}
         </div>`,
      );
    }
    const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng] as [number, number]));
    map.fitBounds(bounds.pad(0.25), { maxZoom: zoom, animate: false });
  }, [markers, center, zoom]);

  useEffect(() => {
    const t = setTimeout(() => { try { mapRef.current?.invalidateSize({ animate: false }); } catch { /* unmounted */ } }, 250);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      ref={divRef}
      data-testid="map-viewer"
      className={`overflow-hidden rounded-2xl border border-forest/15 shadow-warm ${className}`}
      style={{ height }}
      role="application"
      aria-label="Map of locations"
    />
  );
}
