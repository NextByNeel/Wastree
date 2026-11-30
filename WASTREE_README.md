# Wastree: A tree for every order (clickable prototype, v2)

MBA capstone business plan and front-end-only prototype. All data is mock, stored in the browser (localStorage) so
actions survive a refresh. Reset any time: Admin > Settings > Reset demo data. Partner names are proposed, not signed;
all transactions are simulated.

## Run
Already running in this workspace (Vite on port 3000). Manually: `cd frontend && yarn && yarn dev`.

## Demo accounts (password for all: `demo123`)
customer@wastree.com (Priya) • dealer@wastree.com (GreenNest Décor, B2B) • pickup@wastree.com (Ramesh, Kabadi Point, Collection Partner) •
warehouse@wastree.com • treepartner@wastree.com (Partner A) • admin@wastree.com. Or use the one-click cards on /login.

## Public pages
/ • /shop • /product/:slug • /b2b • /how-it-works • /partners • /kabadi-point • /collection-services • /csr • /funding •
/business-model (5-year plan) • /business-model/slide • /compliance • /faq • /impact • /about • /research • /track • /request-pickup • /cart

## Data files (frontend/src/data)
products.json (30 products, brief 6.1) • references.ts (74 refs) • claims.json (on-site numbers to refs and pages) •
schemes.json (brief 7) • financials.json (brief 10, all Estimates) • ratecard.ts (brief 6.2) • seed.ts (brief 11 mock data)

## Guided Demo
The orange **Guided Demo** button (bottom-right) lists 12 walkthrough steps, including the Kabadi Point HDPE lot, a society's
Collection Services subscription, moving the Seed Fund to Sanctioned and opening a citation on /research.

Stack: React 19 + Vite + TypeScript, Tailwind v4 + shadcn/ui, React Router, Recharts, Leaflet + OpenStreetMap, qrcode.react.
See `memory/SPEC.md` and `UPGRADE_NOTES.md`.
