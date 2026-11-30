"""Generates frontend/src/data/products.json from the v2 brief Section 6.1 table (run once; output is committed)."""
import json, re

IMG = "https://static.prod-images.emergentagent.com/jobs/758e7484-68df-4149-ab91-ef90b6f5132a/images/"
I = {
  "w01": "abf9ceab9419451944d66bc13b4f3f16a65ced9db5b2859518a13d8cb69dc352", "w02": "3d4a452461eb46d49e41ce4c5d76b84d3adf4d53e3ca20874999c3996b7ccd6f",
  "w03": "fa75cb2a84bb9d9d3ab5d15d36bc6bf7c19e5769ccc112b48435d1f5d07f9d3b", "w04": "4ee2380b04fc953e78b5d95a6aa1d7c5e67b306d20fdca003e65cd8f586c6d21",
  "w05": "db2a5ed387ebb683ae5e1251dfbd424dd64c104d991e5a5c3da7708df8a35284", "w06": "9ff4de9b39b91f7feef4d8150d74d17efab246689b26e7aa94578dfbf034e251",
  "w07": "f0b52d34027ad7fa9bf5cd29901c21aec080289961f7ff416ba9fdc92446ef75", "w08": "a48d65ccbc6f285942ea3d22011f47c29f2a975e2901f15e6317f07a61ea85db",
  "w09": "8559ac6a7ff23bf260c6b320ec775b968e4b6fbcb160632e56d843fcad77c6d6", "w10": "f4d8369c77dae2c836fe17cdb54cfe1969b2f9f5c94efffa6660b18086d92ebe",
  "w11": "d18e7b8d78d788a5d3ff973f2a8feec839a52cd2cb87d3f9d9313d1fafd7b890", "w12": "0b9e218e2baba14ba05c705002b7497dc02c346f4aac221b6295138f3a1033a9",
  "w13": "d0582b28293fc34aab90b9cc1b40db8c39c07c118eb86fa9d62aa1d9a13fa90e", "w14": "b61c6c465532ce46ff1292fa74b4efca77e1713f8bacfe08044e7c72915722a3",
  "w15": "2de3e093419ea81bf899296eab140aeccb76ddf125bc91e7fa2b8640c43ec23c", "w16": "43c84fece055c6be76f108edf53003ebc41539c8cd34b21a9b4b00d3039e5968",
  "w17": "25dbf02cde959ccf633174efe45241afbd72d7b3e14086a1157d7bd5f003132c", "w18": "2f31b9fcb1f42548cefb2b3aa4dc9ee772c8ce43ec72ef0d8f61b1bac32e00be",
  "w19": "8ce9e5e54c8e698ecf5c69d3fc8f32db556f046d78899e251a8bd1a16a3e713b", "w20": "8ce9e5e54c8e698ecf5c69d3fc8f32db556f046d78899e251a8bd1a16a3e713b",
  "w21": "abfd852ad043a0d8febce29f09885b2e842e44b4b551649b362381ff252c5e5f", "w22": "18cbc01c22e46bd5eafb79ef14d775b6c4176f1081c5b9f45528fd4b7192b7b8",
  "w23": "18cbc01c22e46bd5eafb79ef14d775b6c4176f1081c5b9f45528fd4b7192b7b8", "w24": "6c98fe4ea110d7223215babac187e5e9315aaabb167c05773f73608cec851e8b",
  "w25": "847db8fd71bc7d7189eadd884fb92dbb820e146643723187b14c34611d9bf8d1", "w26": "a357f5c411ed916c5c664505ece5891b8fa0df9cf0a13abca2192dde02cdcb07",
  "w27": "6614300fa9ff4aecb9eafe66bdd606b1a6eed82c993b142337d14ea911ce9506", "w28": "3d4a452461eb46d49e41ce4c5d76b84d3adf4d53e3ca20874999c3996b7ccd6f",
  "w29": "e2510ca6b77565f63843dcd6e982b608a1d00e29f6b85041ff986f660693ac97", "w30": "b531ef791707a4a27d0f2b0187587e45dc8a9893aefda620fb16118d043fa2e2",
}

# stream key -> (collection step, sorting step, machines, inHouseOrPartner)
S = {
  "HDPE": ("Caps, containers and hard plastic come in from Kabadi Points and collectives, weighed with a QR lot tag.", "Hub sorts by polymer and colour, washes and dries the flakes.", ["Mini shredder", "Sheet press"], "In-house"),
  "MLP": ("Multi-layer and mixed plastic arrives from bulk-generator pickups and collectives.", "Sorted, washed and shredded into a mixed feedstock.", ["Mini shredder", "Extrusion (Year 2) or partner lumber mill"], "In-house + partner"),
  "PET": ("Clean, capless PET bottles are bought at the posted rate.", "Bales go to an rPET fabric mill (registered recycler).", ["Partner rPET mill", "Industrial sewing machines"], "Partner"),
  "GLASS": ("Bar-grade wine and liquor bottles come from hotels, bars and collectors.", "Labels soaked off, bottles graded by colour and wall thickness.", ["Glass cutter", "Grinding and polishing kit"], "In-house"),
  "PAPER": ("Office paper and cardboard from IT parks and societies, kept separate per client.", "Graded, de-stapled and pulped.", ["Pulping vat", "Sheet former"], "In-house"),
  "METAL": ("Aluminium cans bought clean and crushed.", "Sorted from steel, baled and sent for casting.", ["Outsourced foundry"], "Partner"),
  "TYRES": ("Used car tyres from tyre shops and collectors (no pyrolysis).", "Washed, inspected for steel exposure, sized.", ["Hand tools", "Industrial sewing machines"], "In-house"),
  "TEXTILES": ("Garment offcuts and hotel linen from units and take-back drives.", "Sorted by fibre and colour, washed.", ["Industrial sewing machines", "Cutting table"], "Artisan partner"),
  "WOOD": ("Discarded pallets from Bhiwandi warehouses.", "De-nailed, sanded and treated against pests.", ["Hand and power tools"], "In-house"),
  "EWASTE": ("De-hazarded keycaps and PCBs bought with invoices from a registered recycler. Wastree does not dismantle e-waste.", "Parts are checked against the recycler invoice, cleaned and graded.", ["Resin casting kit", "Frame jigs"], "In-house (parts from registered recycler)"),
  "FLOWERS": ("Used temple flowers collected from partner temples.", "Petals separated, dried in shade.", ["Grinder", "Cone moulds"], "Artisan partner"),
}

ROWS = [
 # slug, name, category, stream, input, perUnit, kgEst, b2c, b2b, moq, cost, gm, segment, feas, bench, refs, process, diff, safety
 ("terrazzo-coaster-set", "Terrazzo Coaster Set (4)", "Home & Dining", "HDPE", "HDPE/PP caps", "0.15 kg", 0.15, "499", "300", 50, "200", "55-60%", "Both", "High", "Similar coasters sell at ₹350", ["R26"], "Shred, press into terrazzo sheet, CNC cut, edge finish", "Terrazzo look from caps, batch-numbered", ""),
 ("recycled-planter-pots", "Recycled Planter Pots (S/M/L)", "Garden", "HDPE", "HDPE/PP", "0.4-1.5 kg", 0.9, "449-1,199", "300-800", 50, "180-450", "55%", "Both", "High", "Pots ₹350, planter ₹1,050; self-watering insert", ["R26"], "Shred, hand-injection or sheet-form, assemble self-watering insert", "Self-watering insert", ""),
 ("modular-desk-organiser", "Modular Desk Organiser", "Office", "HDPE", "HDPE sheet", "0.5 kg", 0.5, "699", "450", 50, "230", "60%", "Both", "High", "Estimate; logo inlay option", "Estimate", "Sheet press, CNC cut, modular assembly", "Logo inlay option", ""),
 ("bottle-cap-keychain", "Bottle-Cap Keychain / Bag Tag", "Accessories", "HDPE", "Bottle caps", "0.03 kg", 0.03, "199", "90", 200, "50", "55-75%", "B2B merch", "High", "Hand injection moulder", "Estimate", "Shred caps, hand-injection mould, ring fit", "Custom shapes and colours for merch", ""),
 ("designer-wall-clock", "Designer Wall Clock", "Home Decor", "HDPE", "HDPE sheet", "0.8 kg", 0.8, "1,499", "950", 25, "450", "65%", "Both", "Medium", "Estimate", "Estimate", "Sheet press, CNC cut, fit movement", "Marbled one-of-a-kind faces", ""),
 ("serving-tray", "Serving Tray (not for direct food)", "Home & Dining", "HDPE", "HDPE sheet", "0.7 kg", 0.7, "999", "650", 25, "350", "60%", "Both", "Medium", "Food-contact liner only", "Estimate", "Sheet press, CNC cut, edge rounding", "Speckled finish with food-contact liner", "Not for direct food contact. Use the food-contact liner supplied."),
 ("3-seater-recycled-plastic-bench", "3-Seater Recycled Plastic Bench", "Infrastructure", "MLP", "HDPE/MLP lumber", "40-45 kg", 42.5, "12,000", "9,500", 5, "6,000", "35-50%", "B2B / CSR / Govt", "High", "Market ₹8,200 to ₹15,000, 40-45 kg plastic", ["R51", "R52"], "Plastic lumber profiles, cut, bolt-assemble", "Rot-proof, no repainting", ""),
 ("4-stream-segregation-bin-station", "4-Stream Segregation Bin Station (SWM 2026 ready)", "Infrastructure", "MLP", "HDPE lumber + bins", "25 kg", 25, "14,000", "11,000", 5, "6,500", "40%", "B2B societies, campuses", "High", "Matches four-stream segregation", ["R33"], "Lumber frame, four colour-coded bins, signage", "Matches SWM Rules 2026 four-stream segregation", ""),
 ("recycled-plastic-tree-guard", "Recycled Plastic Tree Guard", "Infrastructure", "MLP", "HDPE/PP lumber", "8-10 kg", 9, "1,200", "900", 50, "550", "40%", "Own plantations, CSR, municipal", "High", "Closes the loop: used in Wastree plantations", "Estimate", "Lumber slats, cut, rivet", "Closes the loop: used in Wastree plantations", ""),
 ("raised-garden-bed-kit", "Raised Garden Bed / Plank Kit", "Garden", "MLP", "HDPE/MLP", "30 kg", 30, "4,500", "3,500", 10, "2,200", "40%", "Both", "Medium", "Rot-proof terrace kits", "Estimate", "Plank profiles, cut, flat-pack", "Rot-proof terrace kits", ""),
 ("plastic-sand-paver-tile", "Plastic-Sand Paver Tile (R&D, coming soon)", "Construction", "MLP", "Mixed plastic", "1-1.5 kg", 1.25, "-", "60-90/tile", 1000, "35", "35%", "B2B", "Phase-gated", "Only after load testing; show \"Pilot\" badge", "Estimate", "Melt-mix with sand, mould (R&D)", "Only sold after load testing", "Pilot only: not sold until load testing is complete."),
 ("signage-wayfinding-board", "Signage & Wayfinding Board", "Infrastructure", "HDPE", "HDPE sheet", "3 kg", 3, "2,500", "1,800", 10, "900", "50%", "B2B developers, parks", "Medium", "CNC-cut, UV-stable", "Estimate", "Sheet press, CNC cut and engrave", "CNC-cut, UV-stable", ""),
 ("kids-bench-stool", "Kids' Bench / Stool", "Kids & Education", "HDPE", "HDPE", "12 kg", 12, "3,499", "2,800", 10, "1,500", "50%", "Schools via CSR", "Medium", "Pre-school recycled bench ₹3,599 on IndiaMART (Estimate, add URL)", "Estimate", "Sheet press, CNC cut, rounded edges", "Rounded, splinter-free", ""),
 ("corporate-gift-kit", "Corporate Gift Kit (3-5 items)", "Corporate Gifting", "MLP", "Mixed", "0.5-1.5 kg", 1.0, "1,500-3,500", "1,200-2,800", 25, "700-1,500", "45-50%", "B2B", "Very high", "Tracked tree per kit + impact card", "Estimate", "Curate 3-5 items, logo, recycled-board box", "Tracked tree per kit + impact card", ""),
 ("handwoven-tote-laptop-sleeve", "Handwoven Tote / Laptop Sleeve", "Fashion", "MLP", "LDPE/MLP bags (artisan partner)", "0.3 kg", 0.3, "1,299", "950", 50, "600", "50%", "Both", "Medium", "EcoKaari bags from ₹1,200", ["R25"], "Cut into strips, spin, handloom weave, stitch", "Handwoven by artisan partners", ""),
 ("rpet-tote-notebook-cover", "rPET Tote / Notebook Cover", "Accessories", "PET", "PET via rPET fabric mill", "Bottle count shown only after supplier certificate", 0.2, "599", "350", 100, "280", "50%", "Both", "High", "Basic rPET totes ₹149-349, wholesale ₹44-98", ["R23", "R24"], "rPET fabric from mill, cut and stitch", "Bottle count published only with supplier certificate", ""),
 ("bar-bottle-glass-tumblers", "Bar-Bottle Glass Tumblers (4)", "Home & Dining", "GLASS", "Wine/liquor bottles", "4 bottles", 2.0, "1,199", "800", 25, "450", "60%", "Both, hotels, bars", "High", "Edge and food-safety QC", "Estimate", "Score, separate, grind and polish rims", "Hotels get tumblers from their own bottles", "Edges ground and food-safety checked."),
 ("bottle-lamp-candle-holder", "Bottle Lamp / Candle Holder", "Home Decor", "GLASS", "Glass bottle", "1 bottle", 0.5, "1,499", "1,000", 20, "500", "65%", "Both", "Medium", "BIS-registered LED kit only", "Estimate", "Cut, polish, fit BIS-registered LED kit", "BIS-registered LED kit only", "Uses only BIS-registered LED kits."),
 ("recycled-paper-notebook-seed-card", "Recycled Paper Notebook + Seed Paper Card", "Stationery", "PAPER", "Office paper", "0.2 kg", 0.2, "249", "150", 100, "90", "60%", "Both, IT parks", "High", "\"Your paper, your notebook\" closed loop", "Estimate", "Pulp, form sheets, dry, bind", "\"Your paper, your notebook\" closed loop", ""),
 ("recycled-board-gift-box", "Recycled-Board Gift Box", "Packaging", "PAPER", "Paper/cardboard", "0.1-0.3 kg", 0.2, "-", "40-120", 500, "30-70", "30-40%", "B2B + own packaging", "Medium", "Cuts Wastree packaging COGS", "Estimate", "Pulp board, die-cut, fold", "Cuts Wastree packaging COGS", ""),
 ("cast-aluminium-award", "Cast Aluminium Award / Trophy", "Corporate Gifting", "METAL", "Aluminium cans", "0.5 kg", 0.5, "2,499", "1,800", 10, "800", "55%", "B2B", "Medium", "Casting outsourced", "Estimate", "Melt and sand-cast at partner foundry, finish", "Cast from collected cans", ""),
 ("upcycled-tyre-ottoman", "Upcycled Tyre Ottoman", "Furniture", "TYRES", "Car tyre + textile offcuts", "1 tyre", 7.0, "3,499", "2,800", 10, "1,400", "55%", "Both, cafés", "Medium-High", "Retail ₹1,999 to ₹7,900; wholesale ₹975", ["R27"], "Clean tyre, wrap rope or textile, fit top", "Textile offcut upholstery", ""),
 ("tyre-planter-play-element", "Tyre Planter / Play Element", "Garden / Kids", "TYRES", "Tyre", "1 tyre", 7.0, "1,200", "900", 20, "450", "50%", "CSR schools", "Medium", "Playground kits", "Estimate", "Clean, cut, paint with non-toxic paint", "Playground kits for schools", "Non-toxic paint; no exposed steel."),
 ("patchwork-cushion-cover", "Patchwork Cushion Cover", "Home Decor", "TEXTILES", "Garment offcuts", "0.3 kg", 0.3, "699", "450", 50, "250", "60%", "Both", "High", "SHG-made, batch-numbered", "Estimate", "Sort offcuts, patch, stitch (SHG partner)", "SHG-made, batch-numbered", ""),
 ("rag-rug-door-mat", "Rag Rug / Door Mat", "Home Decor", "TEXTILES", "Textile waste, hotel linen", "0.8 kg", 0.8, "599", "400", 50, "220", "60%", "Both, hotels", "High", "Hotel linen take-back", "Estimate", "Strip, braid, stitch", "Hotel linen take-back", ""),
 ("pet-bed", "Pet Bed", "Pets", "TEXTILES", "Textile offcuts", "1.5 kg", 1.5, "1,499", "1,100", 20, "600", "55%", "B2C", "Medium", "Washable cover", "Estimate", "Offcut fill, stitch washable cover", "Washable cover", ""),
 ("pallet-coffee-table-shelf", "Pallet Coffee Table / Shelf", "Furniture", "WOOD", "Wood pallets", "1-2 pallets", 25, "4,500-8,000", "3,500-6,000", 5, "2,000-3,000", "45-55%", "Cafés, offices", "Medium", "Bhiwandi warehouses as source", "Estimate", "De-nail, sand, treat, assemble", "Sourced from Bhiwandi warehouses", ""),
 ("pallet-vertical-garden", "Pallet Vertical Garden", "Garden", "WOOD", "Wood pallet + HDPE liner", "1 pallet", 15, "2,499", "1,900", 10, "1,000", "50%", "Both", "Medium", "", "Estimate", "De-nail, sand, treat, fit HDPE liner", "HDPE liner from our own sheet", ""),
 ("keycap-pcb-coaster-frame", "Keycap / PCB Coaster or Frame", "Tech Gifting", "EWASTE", "De-hazarded e-waste parts from registered recycler", "0.1 kg", 0.1, "799", "550", 25, "300", "55%", "IT companies", "Medium", "Compliance paperwork included", "Estimate", "Clean parts, resin-set or frame", "Compliance paperwork included", "Made only from de-hazarded parts bought with a registered recycler's invoice."),
 ("temple-flower-incense-cones", "Temple-Flower Incense Cones", "Wellness", "FLOWERS", "Temple flowers", "0.2 kg flowers", 0.2, "299", "180", 100, "110", "55%", "Temples, gifting", "Medium", "Phool benchmark: revenue ₹77.2 crore FY25; avoid head-on D2C competition", ["R53"], "Dry, grind, bind with natural binder, mould", "Focus on temples and gifting, not head-on D2C", ""),
]

BULK = {"bottle-cap-keychain", "plastic-sand-paver-tile", "recycled-paper-notebook-seed-card", "recycled-board-gift-box", "temple-flower-incense-cones"}
B2B_ONLY_TIER = {"Infrastructure", "Corporate Gifting", "Construction", "Packaging"}

def first_num(s):
    m = re.search(r"[\d,]+", s)
    return int(m.group(0).replace(",", "")) if m else 0

out = []
for i, r in enumerate(ROWS, 1):
    slug, name, cat, st, inp, per, kg, b2c, b2b, moq, cost, gm, seg, feas, bench, refs, proc, diff, safety = r
    coll, sort, machines, where = S[st]
    pid = f"W{i:02d}"
    out.append({
        "id": pid, "slug": slug, "name": name, "category": cat, "wasteStream": st, "wasteInput": inp,
        "wastePerUnit": per, "wasteKgEst": kg, "process": proc, "machines": machines, "inHouseOrPartner": where,
        "b2cPrice": b2c, "b2bPrice": b2b, "moq": moq, "estUnitCost": cost, "estGrossMargin": gm,
        "segment": seg, "feasibility": feas,
        "marketBenchmark": {"text": bench or "Estimate", "ref": refs},
        "differentiation": diff, "safetyNote": safety,
        "treeTier": "₹299 Grow Billion Trees" if cat in B2B_ONLY_TIER else "₹149 SankalpTaru",
        "images": [IMG + I[f"w{i:02d}"] + ".jpeg"],
        "transformationSteps": [coll, sort, proc + ".", f"Finished as the {name}, QC checked and given a serial or batch ID."],
        "serialised": slug not in BULK,
        "buyable": b2c != "-" and feas != "Phase-gated",
        "b2bOnly": b2c == "-" and feas != "Phase-gated",
        "pilot": feas == "Phase-gated",
    })

json.dump(out, open("/app/frontend/src/data/products.json", "w"), ensure_ascii=False, indent=1)
print(len(out))
