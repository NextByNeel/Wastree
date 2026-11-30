// Research references, used exactly as supplied in the v2 brief (research date November 2026).
// status: S = Sourced, SS = Secondary source, NV = Needs verification.
import CLAIMS from "./claims.json";

export type RefStatus = "S" | "SS" | "NV";
export interface Reference { id: string; section: string; claim: string; source: string; urls: string[]; status: RefStatus; note?: string; usedOn?: string[] }

export const SECTIONS = [
  { key: "waste", title: "Waste landscape in India", intro: "National generation estimates for plastic, e-waste, textiles and tyres. Official and modelled figures often differ, so we show ranges." },
  { key: "collection", title: "Collection: kabadi rates and the informal sector", intro: "Mumbai scrap rates vary two to three times across sources, even within one aggregator. These set our buy-rate benchmarks." },
  { key: "regs", title: "Regulations and compliance", intro: "Rules that shape what Wastree may collect, process and claim. All Wastree registrations are planned, not held." },
  { key: "processing", title: "Processing and machinery costs", intro: "Listed prices for pilot-scale machines used in the capex estimate." },
  { key: "products", title: "Products and price benchmarks", intro: "Retail and wholesale prices of comparable recycled products in India." },
  { key: "competitors", title: "Competitors and benchmarks (as integrated partners)", intro: "Indian and global circular brands, used as benchmarks or proposed partners, never as endorsements." },
  { key: "ecosystem", title: "Ecosystem integration models", intro: "Evidence from collectives and platforms that already integrate informal waste workers." },
  { key: "market", title: "Market size: CSR and gifting", intro: "CSR spend and gifting market estimates. Where sources conflict we use the conservative figure." },
  { key: "schemes", title: "Government schemes and funding", intro: "Schemes relevant to a Maharashtra Pvt Ltd circular startup. Confirm in official guidelines before applying." },
  { key: "trees", title: "Tree planting: costs, verification and survival", intro: "Partner costs and survival evidence. Self-reported partner survival is shown next to independent studies." },
  { key: "setup", title: "Set-up costs: rent, wages, power", intro: "Bhiwandi rent, Maharashtra wages and industrial power tariffs used in the opex estimate." },
  { key: "finance", title: "Financial model assumptions (all Estimates)", intro: "The 5-year plan is built from the cited input prices above. Every output is an Estimate; validate with supplier quotes." },
] as const;

const r = (id: string, section: string, claim: string, source: string, urls: string[], status: RefStatus, note?: string): Reference => ({ id, section, claim, source, urls, status, note });

export const REFERENCES: Reference[] = [
  r("R1", "waste", "Plastic waste 41,36,188 TPA (2022-23), 39,01,802 (2021-22), 41,26,808 (2020-21), per SPCB reports to CPCB", "Plastic waste in India (Earth5R); State-wise dataset (Dataful)", ["https://earth5r.org/plastic-waste-india/", "https://dataful.in/datasets/19389/"], "SS", "Verify against CPCB Annual Report"),
  r("R2", "regs", "Plastic EPR obligation about 3 MT; 2.5 MT certificates generated (2022-23)", "PIB", ["https://www.pib.gov.in/PressReleasePage.aspx?PRID=1943210&reg=48&lang=2"], "S"),
  r("R3", "waste", "Plastic estimates range about 4 MT (CPCB) to 9 MT (MoHUA)", "CEEW", ["https://www.ceew.in/plastic-waste-recycling"], "S"),
  r("R3b", "waste", "4,446 MRFs, 31,427.2 TPD capacity", "PIB", ["https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2083801"], "S"),
  r("R4", "waste", "E-waste 12,54,286.55 MT (FY24), 13,97,955.59 MT (FY25) CPCB estimate; formal processing 61.94% / 70.71%", "NextIAS current affairs; Earth5R", ["https://www.nextias.com/ca/current-affairs/06-05-2026/e-waste-management-india", "https://earth5r.org/e-waste-india/"], "SS"),
  r("R5", "waste", "E-waste about 6.19 MMT (2024), 10% recycling, 62% informal, ~1.75 MMT formal capacity", "NITI Aayog", ["https://www.niti.gov.in/node/2108"], "S"),
  r("R6", "waste", "India 3rd largest e-waste generator (Global E-waste Monitor 2024)", "NITI Aayog citing ITU/UNITAR", ["https://www.niti.gov.in/node/2108"], "S"),
  r("R7", "waste", "Textile waste 7,073 kTPA, 42% pre-consumer / 58% post-consumer", "Ministry of Textiles, Mapping of Textile Waste Value Chain in India (2026)", ["https://www.texmin.gov.in/static/uploads/2026/03/407c2f186a2044a4497c9c9803d16a2c.pdf"], "S"),
  r("R8", "waste", "More than 70% of ~7.8 MT textile waste recovered", "PIB", ["https://www.pib.gov.in/PressNoteDetails.aspx?id=159187&NoteId=159187&ModuleId=3&reg=6&lang=1"], "S"),
  r("R9", "waste", "7,793 kt textile waste (8.5% of global); 3,944 kt post-consumer", "Fashion for Good, Wealth in Waste", ["https://www.fashionforgood.com/report/wealth-in-waste/"], "S"),
  r("R10", "waste", "Waste tyres 1.5 to 2 MT/yr", "PolicyEdge on NITI Aayog circular economy", ["https://www.policyedge.in/p/niti-aayog-circular-economy-of-waste"], "SS"),
  r("R10b", "waste", "0.8 MT scrap tyres imported annually; pyrolysis yields", "Mongabay-India (Feb 2024)", ["https://india.mongabay.com/2024/02/explainer-why-are-waste-tyres-a-growing-environmental-concern/"], "SS"),
  r("R11", "regs", "Battery Waste Management Rules: refurbisher/recycler registration", "TNPCB; CPCB battery EPR portal", ["https://tnpcb.gov.in/BatteryWaste.php", "https://eprbattery.cpcb.gov.in/"], "S"),
  r("R12", "collection", "Mumbai waste pickers 50,000 to 100,000+ (estimates vary)", "BIN, Recycling Business in Mumbai", ["https://joinbin.com/recycling-business-mumbai"], "SS"),
  r("R13", "collection", "Mumbai kabadi rates (newspaper 12, carton 8, soft plastic 15, hard plastic 5, cans 90, aluminium 180, copper 800, e-waste 15 ₹/kg)", "The Kabadiwala Mumbai rate card", ["https://www.thekabadiwala.com/scrap-rates/Mumbai"], "SS"),
  r("R14", "collection", "Mumbai scrap rates (BIN ranges)", "BIN", ["https://joinbin.com/recycling-business-mumbai"], "SS"),
  r("R15", "collection", "Scrap prices India", "Recycling in India", ["https://recyclinginindia.com/scrap-price-today-india/"], "SS"),
  r("R16", "collection", "Mumbai PET and hard plastic rates", "Codesala", ["https://codesala.in/kabadi/scrap-pickup/mumbai/"], "SS"),
  r("R17", "collection", "Hard plastic ₹15-30/kg", "Kabadiwala Online", ["https://kabadiwalaonline.in/price-list/"], "SS"),
  r("R18", "market", "CSR spend ₹34,908.75 crore FY 2023-24", "National CSR Portal via Inshorts; SocioStory", ["https://inshorts.com/en/news/-34-908-75-crore-spent-on-csr-in-fy24--national-csr-portal-1750431106543", "https://sociostory.org/knowledge/csr-in-india-in-numbers"], "SS", "Official: csr.gov.in"),
  r("R19", "market", "CSR ₹40,794 crore disclosed FY 2024-25", "IICA India CSR Factbook 2024-25", ["https://iica.nic.in/images/Report-2026/IICA_CSR_Factbook_2024%E2%80%932025.pdf"], "S"),
  r("R20", "market", "Environmental sustainability CSR ₹2,483.27 crore FY24", "Dataful CSR dataset", ["https://csr.dataful.in/s/0e3be03a1f04466abc743b"], "SS"),
  r("R21", "market", "Maharashtra about 17.4% of FY24 CSR", "SocioStory (Fulcrum analysis)", ["https://sociostory.org/knowledge/csr-in-india-in-numbers"], "SS"),
  r("R21b", "market", "CSR CAGR 8.74% FY20-FY24", "CareEdge", ["https://careedgeadvisory.com/uploads/newsfiles/1770355302_CSR%20spending%20surged%20to%20Rs%2034,909%20crore.pdf"], "S"),
  r("R22", "market", "India gifting market US$75.16B (2024) to US$92.32B (2030); corporate gifting ₹14,000 crore (2025), other estimates up to ₹25,000 crore+", "TechSci Research; AAJ SCM", ["https://www.techsciresearch.com/report/india-gifting-market/4593.html", "https://www.aajscm.com/blog/corporate-gifting-trends-and-opportunities"], "SS", "Conflicting"),
  r("R23", "products", "rPET tote retail ₹149-349", "Ecoline Clothing", ["https://ecolineclothing.com/products/rpet-simple-reusable-shopping-bag-5-1"], "SS"),
  r("R24", "products", "rPET bag wholesale ₹44-98", "Virat Bags", ["https://www.viratbags.co.in/rpet-bags.htm"], "SS"),
  r("R25", "competitors", "EcoKaari: ₹218 lakh revenue FY23-24 (company deck), 8% bottom line, artisans ₹7,000-15,000/month", "YourStory (May 2025); EcoKaari deck", ["https://yourstory.com/socialstory/2025/05/ecokaari-plastic-waste-fabric-products-empowering-women", "https://receic.com/wp-content/uploads/2025/04/Ecokaari-Pvt-Ltd.pdf"], "SS"),
  r("R26", "products", "Recycled plastic coasters ₹350, pots ₹350, planter ₹1,050, benches ₹9,200-11,000", "Zero Waste Citizen", ["https://zerowastecitizen.in/product/recycled-plastic-benches/"], "SS"),
  r("R27", "products", "Tyre ottoman retail ₹1,999-7,900; wholesale ₹975", "EcoHoy; Kalpane; IndiaMART", ["https://www.ecohoy.com/recycled-upcycled-tyre-innovative-pouf-pouffee-ottoman-backless-sofa-stool.html", "https://www.kalpane.in/shop/gardenia-ottoman.html", "https://www.indiamart.com/proddetail/tyre-puffy-ottoman-stool-seating-lounge-settee-outdoor-22335723688.html"], "SS"),
  r("R28", "trees", "Grow-Trees ₹85/tree; project-level tracking; monsoon planting", "Grow-Trees corporate program; FAQs", ["https://www.grow-trees.com/corporate-program.php", "https://www.grow-trees.com/faqs"], "S"),
  r("R29", "trees", "SankalpTaru from ₹149; ₹599 Pune; GPS and blockchain; 6/12/24/36-month checks; 85-97% survival (self-reported)", "SankalpTaru", ["https://sankalptaru.org/trees-of-monsoon/", "https://sankalptaru.org/pune-community-plantation/", "https://sankalptaru.org/organise-a-corporate-tree-plantation-drive/"], "S", "Self-reported survival"),
  r("R30", "trees", "Grow Billion Trees ₹299 (4 ft, 3 yrs care, geotag); 85% survival (self-reported)", "Grow Billion Trees", ["https://growbilliontrees.com/pages/brand-gifting", "https://growbilliontrees.com/pages/faqs-about-tree-plantation"], "S", "Self-reported"),
  r("R31", "trees", "Compensatory afforestation survival 61.38% to 67% (TERI); Assam 45-90% vs Maharashtra 73-100%", "TERI study (add URL); Sentinel Assam", ["https://www.sentinelassam.com/topheadlines/assam-compensatory-afforestation-raises-concerns-over-tree-survival"], "SS", "TERI URL needs verification"),
  r("R32", "trees", "Ludhiana Tree ATM: 54% survival, up to 80% at protected sites", "The Tribune", ["https://www.tribuneindia.com/news/ludhiana/tree-atm-4-0-to-give-boost-to-plantation-drive-in-city/amp"], "SS"),
  r("R33", "regs", "SWM Rules 2026: notified 27 Jan 2026, in force 1 Apr 2026; bulk generator thresholds; EBWGR; four-stream segregation; waste-picker registration", "Gazette; News on AIR; K&S", ["https://gazettetracker.com/g/CG-DL-E-28012026-269620", "https://www.newsonair.gov.in/government-notifies-solid-waste-management-rules-2026", "https://ksandk.com/newsletter/solid-waste-management-rules-2026/"], "S"),
  r("R34", "ecosystem", "Mumbai 46 DWCs, ~30 organisations, 96 vehicles, ~800 workers, 52,295 MT (2022); Kabadiwalla Connect 2,000 kabadiwallas, 500 t PET", "The Circulate Initiative; Circle Economy Knowledge Hub", [], "NV", "URL to be added"),
  r("R35", "ecosystem", "SWaCH 3,850+ members, 70%+ women, 40 lakh+ citizens", "Mongabay-India (Jan 2025)", ["https://india.mongabay.com/2025/01/empowering-waste-pickers-with-dignified-jobs-for-environmental-change/"], "SS"),
  r("R36", "ecosystem", "SWaCH member income ₹6,000-8,000/month vs ₹4,000-5,000 unorganised", "The India Forum", ["https://www.theindiaforum.in/caste/waste-pickers-built-recycling-economy-now-theyre-being-cast-aside"], "SS"),
  r("R37", "ecosystem", "ITC x SWaCH: 4,000+ MT MLP since 2019; floor price; up to ~₹200/day gain", "KKPKP MLP report (2025)", ["https://gazza162.github.io/kp_resources/MLP_Report.pdf"], "SS"),
  r("R38", "ecosystem", "SWaCH income ₹16,000-20,000/month for 3-5 hrs", "YourStory (Feb 2025)", ["https://yourstory.com/socialstory/2025/02/pune-swach-waste-pickers-dignity-hope"], "SS"),
  r("R39", "ecosystem", "Hasiru Dala 11,300+ ID cards; ₹9.83 income per ₹1 social security spend", "Give.do; IDR; 30 Stades", ["https://give.do/discover/Q17/hasiru-dala/", "https://idronline.org/article/livelihoods/how-government-schemes-tangibly-impact-waste-pickers/", "https://30stades.com/2021/05/19/how-bengaluru-hasiru-dala-gave-identity-dignity-to-over-10000-waste-pickers-management-recycling/"], "SS"),
  r("R40", "schemes", "NAMASTE waste-picker component (June 2024): ID, PPE, PMJAY, vehicle subsidy up to ₹5 lakh, 750 DWCCs", "MoSJE guidelines; PIB", ["https://www.socialjustice.gov.in/public/ckeditor/upload/86351727949710.pdf", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2209488&reg=3&lang=1"], "S"),
  r("R41", "schemes", "NAMASTE progress: 3,78,547 profiled; 2,52,163 validated; 1,31,864 PPE kits", "PIB", ["https://www.pib.gov.in/PressReleasePage.aspx?PRID=2255017&reg=3&lang=1"], "S"),
  r("R42", "schemes", "Startup India Seed Fund: ₹20 lakh grant, ₹50 lakh debt, ₹945 crore corpus, eligibility", "Kerala Startup Mission summary; Setu Bridge", ["https://startupmission.kerala.gov.in/schemes/startup-india-seed-fund", "https://www.setubridgesolutions.co.in/startup/seed-fund"], "SS", "Official: seedfund.startupindia.gov.in"),
  r("R43", "schemes", "CGTMSE ceiling ₹10 crore from 1 Apr 2025; 90% cover women; fees", "IncorpX; WeCredit", ["https://www.incorpx.io/blog/cgtmse-10-crore-collateral-free-msme-loan", "https://wecredit.co.in/blog/collateral-free-government-loan/"], "SS"),
  r("R44", "schemes", "CGSS cover ₹20 crore (9 May 2025); MUDRA Tarun Plus", "CFO Matrix", ["https://cfomatrix.in/insight/venture-debt/government-debt-schemes-startups-india"], "SS"),
  r("R45", "schemes", "Maharashtra Startup Policy 2025: ₹25 lakh pilot work orders, patent reimbursements, ₹500 crore fund", "ThePrint; Drishti IAS; GoodReturns", ["https://theprint.in/india/maharashtra-cabinet-unveils-startup-policy-to-nurture-entrepreneurs/2714236/", "https://www.drishtiias.com/state-pcs-current-affairs/maharashtra-startup-entrepreneurship-and-innovation-policy-2025", "https://www.goodreturns.in/news/maharashtra-startup-entrepreneurship-innovation-policy-2025-011-1447633.html"], "SS", "Confirm in GR"),
  r("R46", "schemes", "MIIPS 2025 MSME incentives (GR 31 Dec 2025)", "TaxGuru", ["https://taxguru.in/finance/fiscal-incentives-msmes-maharashtra-industries-investment-services-policy-2025-miips-2025.html"], "SS"),
  r("R47", "schemes", "Green Credit Programme revision (29 Aug 2025): 5 yrs, 40% canopy, non-tradable", "Mongabay-India; PIB", ["https://india.mongabay.com/2025/09/green-credit-rules-tweaked-to-favour-canopy-cover-remove-trade-provision/", "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2210100&reg=3&lang=2"], "S"),
  r("R48", "regs", "Plastic EPR environmental compensation ₹2,900/₹5,000/₹7,900 per tonne", "ReCircle", ["https://recircle.in/epr-penalties-in-india-what-happens-if-companies-fail-to-meet-plastic-recycling-targets/"], "SS"),
  r("R49", "regs", "Rigid plastic EPR certificate ₹500-750/t (CSE); other quotes higher", "CSE, Unpacking EPR for Plastic Packaging; Business Standard", ["https://www.cseindia.org/content/downloadreports/12442", "https://www.business-standard.com/opinion/columns/plastic-regime-needs-transparency-126091300776_1.html"], "S", "Conflicting"),
  r("R50", "regs", "CSR-1 registration, Section 8 track-record rule", "SocioStory; IncorpX", ["https://sociostory.org/knowledge/csr-1-registration", "https://www.incorpx.io/guide/how-to-register-csr-implementing-agency-csr-1"], "SS"),
  r("R51", "products", "Recycled plastic benches ₹8,200 (IndiaMART) to ₹13,500-15,000; 40-45 kg plastic", "Econscious; IndiaMART", ["https://www.econscious.co.in/product-page/re-bench-recycled-plastic-outdoor-bench", "https://www.indiamart.com/proddetail/recycled-plastic-garden-bench-3-seater-25902521533.html"], "SS"),
  r("R52", "products", "Zero Waste Citizen benches ₹9,200-11,000", "Zero Waste Citizen", ["https://zerowastecitizen.in/product/recycled-plastic-benches-type-4/"], "SS"),
  r("R53", "competitors", "Phool revenue ₹50 crore (FY24) to ₹77.2 crore (FY25); profit ₹2.5 crore", "Inc42; CEOVine", ["https://inc42.com/company/phool/financials/", "https://www.ceovine.com/phool-co-success-story"], "SS"),
  r("R54", "schemes", "PMEGP 15-35% subsidy, projects up to ₹50 lakh", "TradeInBharat; Utkrishi", ["https://tradeinbharat.com/policies/pmegp-scheme-subsidy-manufacturing", "https://www.utkrishi.com/blog/sarkari-yojana-en/pmegp-subsidy-15-35-percent-guide"], "SS", "Official: kviconline.gov.in"),
  r("R55", "processing", "Shredder ₹85,000-1.5 lakh (100-150 kg/h)", "IndiaMART listings", ["https://www.indiamart.com/proddetail/mini-plastic-shredder-machine-13092248012.html", "https://www.indiamart.com/proddetail/mini-plastic-shredder-19387192891.html"], "SS"),
  r("R56", "processing", "Hand injection moulder ₹11,990-24,500; hand moulds ₹4,000-56,000", "IndiaMART", ["https://www.indiamart.com/proddetail/hand-operated-plastic-injection-molding-machine-23160720388.html", "https://dir.indiamart.com/impcat/hand-molds.html"], "SS"),
  r("R57", "processing", "Sheet press 1x1 m €3,500-4,440 + €803 India shipping; 14 kg per sheet", "Precious Plastic Bazar", ["https://bazar.preciousplastic.com/machines/sheetpress/sheet-press-fully-built/sheet-press-1x1-meter/"], "S"),
  r("R58", "setup", "Bhiwandi warehouse rent ₹16-28/sq ft/month; DHL deal ₹22/sq ft", "Godamwale; Construction World", ["https://godamwale.com/warehouse-in-bhiwandi/", "https://www.constructionworld.in/urban-infrastructure/warehouse-and-logistics/dhl-leases-rs320-million-warehouse-space-in-bhiwandi/81859"], "SS"),
  r("R59", "setup", "Maharashtra unskilled minimum wage reference ₹13,635/month (Zone I, 2025)", "Simpliance; DCP", ["https://www.simpliance.in/minimum-wages/maharashtra", "https://www.dcpsol.com/maharashtra-minimum-wages-july-2025"], "SS"),
  r("R60", "setup", "LT industrial power ~₹9.15/kWh + ₹400/kVA (MERC FY25-26)", "Grade Electricals", ["https://www.gradeelectricals.com/post/ht-vs-lt-connection-maharashtra"], "SS"),
  r("R61", "competitors", "Recykal gross revenue ₹978 crore (FY25) to ₹1,498 crore (FY26); USD 23M bridge round", "Big Story Network; Ascendants", ["https://www.bigstorynetwork.com/green-india/when-indias-garbage-learned-to-speak-in-data-the-recykal-story", "https://ascendants.in/funding-feed/recykal-raises-23m-to-scale-circular-economy-solutions/"], "SS", "Conflicts with ₹62.9 crore operating revenue reported elsewhere"),
  r("R62", "competitors", "Attero revenue ₹961 crore FY25", "Entrackr", ["https://entrackr.com/fintrackr/e-waste-recycler-attero-scale-soars-22x-to-rs-961-cr-in-fy25-pat-remains-flat-11258591"], "SS"),
  r("R63", "competitors", "Banyan Nation revenue ₹60.9 crore FY24", "Indian Startup Times", ["https://www.indianstartuptimes.com/startup-deep-dive/banyan-nation-deep-dive/"], "SS"),
  r("R64", "competitors", "ScrapUncle ₹15.5 crore revenue FY25; ₹22 crore raised", "Inc42; Ascendants", ["https://inc42.com/company/scrapuncle/", "https://ascendants.in/business-stories/scrapuncle-raises-rs-22-crore-funding/"], "SS"),
  r("R65", "competitors", "Paaduks 15 lakh kg tyres upcycled FY22-23 (company claim)", "Business Standard (press release)", ["https://www.business-standard.com/content/press-releases-ani/paaduks-making-a-difference-as-a-sustainable-brand-by-recycling-15-lac-kgs-of-used-tyres-in-fy-22-23-123050300824_1.html"], "SS", "Company claim"),
  r("R66", "competitors", "Doodlage: no external funding; ~30,000 m fabric upcycled", "Tracxn; SheThePeople", ["https://tracxn.com/d/companies/doodlage/__8SOjDANcdBKKX4s03Vng9Tr-k_J6yJl--XB3gv-0TAk", "https://www.shethepeople.tv/women-entrepreneurs/kriti-tula-doodlage-shethepeople-digital-women-awards-2024-7659196"], "SS"),
  r("R67", "competitors", "Freitag ~400,000 products/yr; up to 270 t tarps", "Freitag", ["https://freitag.ch/en/production"], "S"),
  r("R68", "competitors", "Patagonia Worn Wear $13M FY25", "Source Fashion", ["https://www.source-fashion.com/latest-articles/need-know-patagonias-wip-report"], "SS"),
  r("R69", "competitors", "TerraCycle US revenue $43.1M (2024)", "Waste Dive", ["https://www.wastedive.com/news/terracycle-75m-funding-round-acquisitions-tom-szaky-2026/817572/"], "SS"),
  r("R70", "competitors", "Ecoalf €58M FY2024; €64.8M 2025 with first profit", "FashionUnited", ["https://fashionunited.uk/news/business/sustainable-momentum-ecoalf-sees-double-digit-growth/2025061682226"], "SS"),
  r("R71", "competitors", "Tentree tree counter and 1 billion by 2030 target", "Tentree", ["https://www.tentree.ca/"], "S"),
];

/** Pages on which each reference is cited (claims map). */
const USED_ON: Record<string, string[]> = {
  R1: ["Home", "Research"], R4: ["Home", "Research"], R5: ["Home", "Research"], R7: ["Home"], R10: ["Home"],
  R29: ["Impact", "How it Works"], R30: ["Impact"], R31: ["Impact"], R32: ["Impact"], R33: ["Collection Services", "Compliance"],
  R18: ["CSR"], R19: ["CSR"], R20: ["CSR"], R21: ["CSR"], R40: ["Kabadi Point", "Funding"], R42: ["Funding"], R53: ["Business Model"],
};
for (const c of CLAIMS) for (const id of c.refs) USED_ON[id] = Array.from(new Set([...(USED_ON[id] ?? []), ...c.pages]));
for (const ref of REFERENCES) ref.usedOn = USED_ON[ref.id] ?? ["Research"];

export const REF_MAP: Record<string, Reference> = Object.fromEntries(REFERENCES.map((x) => [x.id, x]));

export const CONFLICTS = [
  { t: "E-waste", d: "CPCB 13.98 lakh MT (FY25, producer-based) vs NITI/GEM about 6.19 MMT (2024). Reason: CPCB counts only producer-registered products.", refs: ["R4", "R5"] },
  { t: "Plastic", d: "About 4 MT (CPCB) vs 9 MT (MoHUA).", refs: ["R3"] },
  { t: "Corporate gifting", d: "₹14,000 crore vs ₹25,000 crore+. We use the conservative figure.", refs: ["R22"] },
  { t: "EPR certificate prices", d: "₹500-750/t (CSE) vs higher quotes. We use the conservative figure.", refs: ["R49"] },
  { t: "SWaCH incomes", d: "₹6,000-8,000 vs ₹16,000-20,000 per month. Different workloads.", refs: ["R36", "R38"] },
  { t: "Recykal revenue", d: "₹978 crore gross vs ₹62.9 crore operating reported elsewhere.", refs: ["R61"] },
  { t: "Tree survival", d: "Partner claims 85-97% vs independent 54-67%.", refs: ["R29", "R30", "R31", "R32"] },
];

export const GAPS = [
  "National generation figures for glass, paper and metal",
  "GST rates on scrap (confirm with CA)",
  "Consumer willingness-to-pay surveys in India",
  "Maharashtra top CSR spenders on environment (pull from csr.gov.in)",
  "TERI and Circulate Initiative URLs",
  "Quality-certification reimbursement caps in the Maharashtra Startup Policy GR",
  "Bhiwandi taluka zone under MIIPS",
  "PMEGP and NAMASTE extension beyond 2025-26",
];

export const RESEARCH_DATE = "November 2026";

/** APA-style citation text. */
export function apa(ref: Reference): string {
  return `${ref.source}. (n.d.). ${ref.claim}. ${ref.urls.join(" ; ") || "URL to be added"}. Retrieved ${RESEARCH_DATE}.`;
}
