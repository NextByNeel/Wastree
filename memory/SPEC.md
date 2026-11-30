# Wastree — "One Sale, One Tree" (front-end-only prototype)

Clickable MBA-demo prototype of an Indian upcycling business: waste pickup → hub intake (waste batch) →
production batch → serialised product unit (QR) → B2C/B2B order → tree allocated → planted (partner) →
verified (admin) → growth checks → audited. **No backend is used**: all data is mock, generated
deterministically by `frontend/src/data/seed.ts` and persisted in localStorage key `wastree_demo_state_v1`
(state version 3). The FastAPI backend from the template is untouched and unused.

## Code map
- `src/data/types.ts` domain types • `constants.ts` demo users, waste categories/rates, guided-demo steps
- `src/data/products.ts` 10-product catalogue (prices/MOQ/slabs per spec) • `seed.ts` seed builder
- `src/store/store.tsx` React-context store + every business action (placeOrder allocates 1 tree per order line,
  recordPlanting, verifyTree/rejectTree (reject → replacement tree, same customer), recordCheck (Dead → replacement),
  pickup flow, createWasteBatch, production, dispatch, RFQ → quote → accept → PO, resetDemo)
- `src/lib/metrics.ts` all dashboard totals derived from records • `src/lib/trace.ts` chain builder for any ID
- Layouts: `components/layout/PublicLayout` (top nav), `PortalLayout` (forest sidebar desktop / bottom tabs mobile),
  `RoleSwitcher`, `GuidedDemo` (floating 8-step launcher)
- Pages: `pages/public/*`, `pages/customer`, `pages/dealer`, `pages/pickup`, `pages/warehouse`, `pages/treepartner`, `pages/admin`

## Research layer (v2, partial)
`/research` built from `src/data/references.ts` (74 entries, exactly from the v2 brief). `Citation` component
(`components/common/Citation.tsx`) links any stat to `/research#ref-ID`; `ClaimBadge` shows claim status.
Dismissible capstone banner in PublicLayout (localStorage key wastree_banner_hidden). Remaining v2 work is listed
in `/app/UPGRADE_NOTES.md`.

## Business model slide
`/business-model` (public, no layout, Guided Demo hidden): one-page projector slide — KPIs, revenue split (B2C/B2B,
by category), estimated unit economics per product, tree cost (₹120 + 3×₹30 − ₹60 = ₹150/tree), impact strip.
All maths lives in `src/lib/economics.ts` (`unitEcon`, `businessModel`), shared with Admin → Reports
(which links to the slide via data-testid open-business-model-slide). Print = A4 landscape.

## Routes
Public: / /shop /shop/:id(P1–P10) /cart /track?id= /impact /request-pickup /about /b2b /partner /login
Portals (role-gated, wrong role redirects to own home): /customer/* /dealer/* /pickup/* /warehouse/* /treepartner/* /admin/*

## Seed facts (after Reset demo data)
40 customers, 8 dealers, 15 pickup partners, 3 tree partners, 6 sites (MH×3, KA×2, UK×1), 120 pickups,
30 waste batches (2 Ready, 2 Cleaned, some Sorted/Received unconsumed), 15 production batches (2 In production),
~890 product units, 250 B2C + 26 B2B orders, ~360 trees (Allocated / Partner reported / Wastree verified /
Independently audited with AUD-IDs / 2 Rejected with reasons / 3 Dead with replacements), 6 RFQs
(RFQ-2026-0101 Submitted awaiting admin quote). Ramesh (PKP-001) has today's PK-2026-0101 (Priya, Assigned).
Pickups "Dropped at hub" without a batch wait in Warehouse → Inbound.
New allocations go to GreenRoots (TP-001) Maharashtra sites so the demo tree partner sees them.

## Auth (mock)
Email+password (all `demo123`) or one-click "Explore as…" cards on /login. Role switcher in portal top bar.
