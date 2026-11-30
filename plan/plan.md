# Wastree v2: Research-backed Ecosystem Upgrade

An upgrade of the existing Wastree prototype into a research-backed MBA capstone platform. It covers the "Integrate, don't compete" ecosystem model, a new 30-product catalogue, a /research page that sources every number, and updated portals. Everything stays front-end only, with simulated transactions.

## Who it's for
- **MBA panel and evaluators:** follow the business model, open any number and see its source.
- **The presenter:** runs the Guided Demo across roles and projects the business model.
- **Simulated users:** B2C shoppers, B2B buyers (gifting, CSR, developers, societies), collection partners (Kabadi Points, waste-picker collectives, individual collectors), hub staff, tree partners and admin.

## Core features and experience
**Kept as is:** design system, layouts, mock login and role picker, role switcher, traceability IDs, Guided Demo, browser persistence, Reset demo data.

**Credibility layer**
- A site-wide dismissible banner says this is an MBA capstone, partner names are proposed and all transactions are simulated.
- A **Citation** marker appears on every sourced number. Hovering shows the source; clicking jumps to its entry on /research.
- Claim badges: Sourced, Secondary source, Estimate, Needs verification.
- Authenticity rules apply site-wide:
  - No CO₂ or green-credit revenue claims.
  - Conflicting figures are shown as ranges with both sources.
  - Real organisations appear as text only, labelled "Proposed partner" or "Benchmark", with no logos.
  - Compliance is shown as "planned".
  - Every e-waste page states that Wastree buys de-hazarded parts from registered recyclers.
  - No em dashes in copy.
- Tree promise wording: "One tree planted and monitored for three years for every order." One tree per order (per kit for B2B kits), never per item and never "instantly planted".

**/research page**
- All 71 references (R1 to R71) from the brief, grouped into the 15 sections listed, each with an anchor.
- Search, filters by section and status, "Used on" pages per claim, Copy citation (APA-style) and a CSV bibliography download.
- Cards for conflicting data and for known gaps.

**Public pages**
- **Updated:** Home (new hero, 4 cited stats, ecosystem section, 8 stages, featured products, B2B strip), About, Impact (adds methodology and independent survival evidence), Request Pickup, Track.
- **New:**
  - How it Works: 8-stage value-chain table.
  - Partners: ecosystem cards, "Models we learned from" with citations, four enquiry forms.
  - Become a Kabadi Point: offer, rules, rate card, application form.
  - Collection Services: SWM Rules 2026 explained, plus an enquiry form.
  - For Business, rebuilt with four lines: gift kits, infrastructure, collection services, CSR packages.
  - CSR and ESG, plus a mock CSR report.
  - Funding: scheme table, sequencing timeline, stacking rule, a "to verify" list.
  - Compliance and FAQ.
- **Business model:**
  - **/business-model:** the 5-year plan, with revenue by stream, EBITDA, funding mix, capex, hero unit economics, sensitivity, break-even and an assumptions panel, all labelled Estimate.
  - **/business-model/slide:** the existing one-page projector slide, kept and recalculated for the 30-product catalogue.
- Header nav: Shop, For Business, How it Works, Partners, Impact, Research. The footer lists all public pages.

**Catalogue**
- The 30 products from the brief replace the old 10. Each has a waste stream, price, MOQ, estimated cost and margin, a benchmark with citation, a safety note and a tree tier (₹149 or ₹299).
- The paver tile is shown as Pilot, B2B only.
- The Upcycled Cell Power Bank is removed. Its old URL shows "This product has been discontinued" and links to the Keycap Frame.
- A non-buyable "Coming next" Idea Bank sits on the shop.
- Filters: waste stream, category, segment, price. Feasibility is visible only in Admin.

**Portals**
- **Collection Partner** (renamed from Pickup Partner):
  - Partner type badge.
  - The new rate card with Mumbai benchmarks.
  - Grade specs (accepted, discounted, rejected).
  - Contamination % entered during weighing, QR lot tags, a quality bonus and same-day UPI payout (mock).
  - Welfare tab: NAMASTE and insurance status.
  - A "Wastree vs local kabadi" earnings card.
- **B2B:**
  - The B2B catalogue and RFQ flow.
  - Gift-kit builder: 3 to 5 items with a logo; it quotes the ₹299 tree tier.
  - Infrastructure orders with delivery site and installation date.
  - Collection Services subscription: monthly invoice, waste report and handover record.
  - A BRSR-friendly impact summary.
- **Warehouse:**
  - Inbound source type, contamination %, sort yield and residue sent to recyclers.
  - Artisan job-work orders with AQL inspection.
  - E-waste parts can't be received without a recycler invoice number.
- **Tree Partner:**
  - Growth checks at 6, 12, 24 and 36 months.
  - Partners renamed Partner A, B and C, with ₹149 and ₹299 tiers.
  - The existing verification levels, rejection and replacement rules stay.
- **Admin:**
  - Partner Applications queue, fed by the public forms.
  - Rate Card editor, Scheme Tracker, Funding dashboard.
  - Research Manager to edit references and their status.
  - KPI board for each value-chain stage.

**Guided Demo:** the existing steps (updated) plus four new ones:
- A Kabadi Point uploads a clean HDPE lot.
- A society subscribes to Collection Services.
- Admin moves the Seed Fund application to Sanctioned.
- The panel opens /research and clicks a citation.

**Handoff note:** UPGRADE_NOTES.md lists what was kept, replaced, added and removed.

## User flow
1. A visitor lands on Home and reads the cited stats and the ecosystem model.
2. They click any citation to see its source on /research.
3. They explore How it Works, Partners, Funding and Business Model.
4. They shop a product: checkout shows "Tree allocated", and the tree page later shows planted, verified and the checks.
5. A Kabadi Point application or society enquiry from a public form lands in Admin's Partner Applications.
6. The presenter switches roles through the Guided Demo:
   - The collection partner logs a graded lot.
   - The hub records yield and job-work.
   - The B2B buyer builds a gift kit or subscribes to Collection Services.
   - The tree partner reports a planting.
   - Admin verifies it, updates the Scheme Tracker, and traces any ID end to end.

## UI/UX feel
- The current earthy, premium look stays (forest, leaf, sand, terracotta; Playfair Display and Plus Jakarta Sans).
- Research and finance pages read like an annotated report: dense but calm tables, small superscript citations and clear status badges.
- Field apps stay mobile-first with large buttons.

## Implementation phases
- **Phase 1 (MVP, built now):** the complete brief above. That means the credibility layer, /research, the 30-product catalogue, every new and updated public page, both business-model pages, all portal upgrades, re-seeded consistent mock data, the Guided Demo additions and a QA pass. The QA pass checks citations resolve, there are no em dashes, routes all work and field apps work on mobile.
- **Phase 2:** depth and polish. This includes richer charts per stage, printable PDF packs (CSR report, BRSR summary, funding pack), and expanding "Needs verification" references once you supply the missing URLs.
- **Phase 3:** going live. Deployment, a security audit of the deployed app, and optionally connecting a real form inbox or Google Sheets for partner applications.

## Assumptions
- "All" means phase 1 covers the whole brief, including portal upgrades. This will be a large, single build.
- The security audit is skipped for now and moves to phase 3.
- "Do all" for the slide means both are kept: the new /business-model 5-year plan, and the existing slide moved to /business-model/slide and recalculated.
- The app stays front-end only. The current stack and its React-context store are kept rather than switched to Zustand.
- Data shown in Admin Research Manager edits persists in the browser only, like all other demo data.
- Reference entries are used exactly as provided and are not re-checked against the live web in phase 1. "Needs verification" items keep that badge.
- Product images: the 7 existing photos are reused where products match, and the other products get generated product photos in the same style.
- Mock volumes follow the brief: about 400 serialised units, 15 collection partners, 10 bulk-generator clients, 3 recyclers, 2 artisan partners and a seeded Scheme Tracker. Dashboard totals are computed from the records.
- Existing URLs are preserved where possible. Old product links redirect to the new catalogue.
- The research date is shown as November 2026, as stated in the brief.
- Demo accounts and passwords stay unchanged.
