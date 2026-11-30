# UPGRADE_NOTES (Wastree v2)

## What exists (audited)
React 19 + Vite + TS + Tailwind v4 + shadcn/ui (Base UI) + React Router + Recharts + Leaflet + qrcode.react.
State: React-context store (`src/store/store.tsx`, not Zustand, kept), localStorage persistence, Reset demo data.
Public site, B2C, B2B dealer, pickup partner, warehouse, tree partner, admin portals; Guided Demo; traceability IDs;
one-page slide at `/business-model`.

## Done in this pass (v2 step 1 + 2 of the brief's build order)
- `src/data/references.ts`: all brief references used exactly as supplied (R1-R71 plus R3b, R10b, R21b = 74 entries),
  12 topic sections, conflicting-data cards, known gaps, "Used on" map, APA citation text.
- `components/common/Citation.tsx`: superscript Citation (hover source, click to `/research#ref-ID`) and ClaimBadge
  (Sourced / Secondary source / Estimate / Needs verification).
- `/research` page: summary cards, sticky 15-item contents, per-section tables (claim, source, clickable URLs,
  status, used on, copy citation), search, section and status filters, CSV bibliography download, conflicts, gaps,
  full bibliography, methodology note.
- Site-wide dismissible capstone banner (PublicLayout); "Research" in header nav; "Research & References" in footer.
- Home: "Why this matters" strip with 4 cited stats (R1, R4/R5 range, R7, R10) and a "Read our research" CTA.

## Still to do (in brief order)
1. Replace the 10-product catalogue with the 30 products (6.1) and the Idea Bank. Remove the Power Bank, with a
   discontinued page that links to the Keycap Frame. Tree rule becomes one tree per order (per kit for B2B).
   Change the tree-check schedule to 6/12/24/36 months.
2. Add the new public pages: How it Works, Partners, Kabadi Point, Collection Services, For Business (rebuild), CSR,
   Funding, Business Model 5-year plan (move the current slide to `/business-model/slide`), Compliance and FAQ.
   Update Home hero/ecosystem, About and Impact. Header nav becomes Shop, For Business, How it Works, Partners,
   Impact, Research.
3. Portals: Collection Partner rename plus partner types, rate card 6.2, contamination %, QR lot tags and
   welfare tab. B2B gift-kit builder, infra orders and collection subscription. Warehouse inbound source, yield,
   job-work AQL and recycler invoice gate. Tree partners renamed Partner A, B and C with ₹149 and ₹299 tiers.
   Admin: Partner Applications, Scheme Tracker, Funding dashboard, Research Manager and KPI board.
4. Mock data re-seed (section 11), 4 new Guided Demo steps, then a QA pass: em dashes still exist in older copy;
   the Home hero still says "every single one sold", which must change to the exact tree promise wording.
