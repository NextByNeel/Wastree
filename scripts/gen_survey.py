"""Generates frontend/src/survey/questions.json (Wastree Research Survey v1).

Codes are stable snake_case values derived once from the English labels. After generation,
questions.json is the source of truth: edit wording there (labels) without changing codes.
"""
import json, re, unicodedata

def code(label):
    s = unicodedata.normalize("NFKD", label).encode("ascii", "ignore").decode().lower() if "₹" not in label else label.lower()
    s = s.replace("₹", "").replace("%", "pct").replace("+", "_plus").replace("&", "and")
    s = re.sub(r"\(.*?\)", "", s) if len(s) > 40 else s
    s = re.sub(r"[^a-z0-9]+", "_", s).strip("_")
    return s[:40].strip("_") or "x"

def opts(labels, hi=None, other=("Other",), exclusive=()):
    out, seen = [], set()
    for i, l in enumerate(labels):
        c = code(l)
        while c in seen: c += "_2"
        seen.add(c)
        o = {"code": c, "label": l}
        if hi: o["label_hi"] = hi[i]
        if l in other or l.startswith("Other"): o["other"] = True
        if l in exclusive: o["exclusive"] = True
        out.append(o)
    return out

def Q(id, type, label, options=None, required=True, **kw):
    q = {"id": id, "type": type, "label": label, "required": required}
    if options is not None: q["options"] = options
    q.update(kw)
    return q

LIKERT = opts(["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"])
def items(prefix, labels): return [{"id": f"{prefix}{chr(97 + i)}", "label": l} for i, l in enumerate(labels)]
def priced(labels): return opts(labels)

b2c = [
 {"id": "b2c_a", "path": "b2c", "title": "About you", "questions": [
  Q("A1", "single", "Age group", opts(["Under 18", "18-24", "25-34", "35-44", "45-54", "55-64", "65+"]),
    terminate={"code": "under_18", "message": "Thank you for your interest. This survey is for people aged 18 and above."}),
  Q("A2", "dropdown", "Where do you live?", opts(["Mumbai Metropolitan Region (Mumbai, Thane, Navi Mumbai, Kalyan, Bhiwandi etc.)", "Pune", "Delhi NCR", "Bengaluru", "Hyderabad", "Chennai", "Kolkata", "Ahmedabad", "Other Tier 2 city", "Tier 3 town or rural area", "Outside India"], other=())),
  Q("A3", "single", "Occupation", opts(["Student", "Salaried, private sector", "Salaried, government/PSU", "Business owner / self-employed", "Professional (doctor, CA, lawyer, architect etc.)", "Homemaker", "Retired", "Other"])),
  Q("A4", "single", "Type of home", opts(["Apartment in a society/gated complex", "Standalone building or chawl", "Independent house / bungalow", "PG / hostel / shared accommodation", "Other"])),
  Q("A5", "single", "Monthly household income", opts(["Below ₹25,000", "₹25,000-50,000", "₹50,001-1,00,000", "₹1,00,001-2,00,000", "Above ₹2,00,000", "Prefer not to say"]), required=False),
 ]},
 {"id": "b2c_b", "path": "b2c", "title": "Your waste habits and awareness", "questions": [
  Q("B1", "multi", "What usually happens to your household's dry waste (paper, plastic, bottles, cartons)? Select all that apply", opts(["Given mixed to the municipal/society collector", "Segregated and given to the municipal/society collector", "Sold to a local kabadiwala", "Given through a society dry-waste or recycling drive", "Scrap pickup app (e.g. The Kabadiwala, ScrapUncle)", "Dropped at a recycling point", "Thrown away mixed", "Not sure, someone else handles it"])),
  Q("B2", "single", "How often does your household separate wet and dry waste?", opts(["Always", "Most of the time", "Sometimes", "Rarely", "Never"])),
  Q("B3", "multi", "What do you usually do with old electronics (phones, chargers, cables, laptops)? Select all that apply", opts(["Keep them at home", "Exchange in a buyback offer", "Sell to a kabadiwala/scrap dealer", "Give to an authorised e-waste recycler or collection drive", "Give away or donate", "Throw in regular garbage", "Not sure"])),
  Q("B4", "multi", "What do you usually do with old clothes and textiles? Select all that apply", opts(["Donate", "Give to house help or relatives", "Exchange with a bartan-wala for utensils", "Reuse as cleaning rags", "Sell online / resale apps", "Throw away", "Other"])),
  Q("B5", "single", "Before today, had you heard of \"upcycled products\", meaning products made from waste materials and redesigned for a new use?", opts(["Yes, and I have bought one", "Yes, but never bought one", "Heard the term but not sure what it means", "No, never heard of it"])),
  Q("B6", "multi", "Which of these brands have you heard of? Select all that apply", opts(["Phool", "Doodlage", "EcoKaari", "Paaduks", "Zero Waste Citizen", "Freitag", "Patagonia", "Ecoalf", "None of these", "Other"], exclusive=("None of these",)), required=False),
  Q("B7", "likert", "How much do you agree?", LIKERT, items=items("B7", ["Waste management is a serious problem in my city.", "Products made from waste can be as good in quality as new products.", "I would pay a little more for a product that helps the environment.", "I do not trust a brand's \"green\" claims unless I can see proof.", "Kabadiwalas and waste pickers should earn fairer and more stable incomes.", "Hygiene would worry me when buying products made from waste."])),
 ]},
 {"id": "b2c_c", "path": "b2c", "title": "Buying behaviour and interest", "questions": [
  Q("C1", "single", "In the last 12 months, have you bought any product made from recycled or upcycled material?", opts(["Yes", "No", "Not sure"])),
  Q("C1a", "multi", "What did you buy? Select all that apply", opts(["Home décor", "Bags / totes / wallets", "Clothing / accessories", "Furniture", "Stationery", "Kitchen or dining items", "Gifts for others", "Other"]), required=False, showIf={"q": "C1", "eq": "yes"}),
  Q("C1b", "multi", "Where did you buy it? Select all that apply", opts(["Brand's own website", "Amazon / Flipkart / other marketplace", "Instagram or WhatsApp seller", "Exhibition / flea market / pop-up", "Physical store", "Office or college stall", "Other"]), required=False, showIf={"q": "C1", "eq": "yes"}),
  Q("C2", "multi", "Which of these products made from waste would you be interested in? Select up to 4", opts(["Coasters, trays and desk organisers (from bottle caps and plastic)", "Planters and garden pots", "Glass tumblers, lamps or candle holders (from used bottles)", "Bags, totes and laptop sleeves", "Furniture like ottomans or stools (from old tyres)", "Cushion covers, rugs and door mats (from textile waste)", "Pet beds and pet accessories", "Notebooks and stationery (from recycled paper)", "Wall clocks and home décor", "Incense made from temple flowers", "Gift hampers", "None of these"], exclusive=("None of these",)), max=4),
  Q("C3", "single", "Compared with a similar product made from new material, how much would you pay for a well-designed upcycled version?", opts(["Less than the new product", "About the same", "Up to 10% more", "10%-25% more", "More than 25% more", "Depends on the product"])),
  Q("C4", "matrix_single", "What would you expect to pay for each of these?", None, rows=[
    {"id": "C4a", "label": "A set of 4 coasters made from about 150 g of recycled bottle caps", "options": priced(["Under ₹200", "₹200-399", "₹400-599", "₹600-799", "₹800 or more", "Would not buy"])},
    {"id": "C4b", "label": "A set of 4 drinking tumblers cut and polished from used glass bottles", "options": priced(["Under ₹500", "₹500-799", "₹800-1,199", "₹1,200-1,599", "₹1,600 or more", "Would not buy"])},
    {"id": "C4c", "label": "A padded ottoman (seat) built from one used car tyre", "options": priced(["Under ₹1,500", "₹1,500-2,499", "₹2,500-3,499", "₹3,500-4,999", "₹5,000 or more", "Would not buy"])},
    {"id": "C4d", "label": "A medium planter pot made from recycled plastic", "options": priced(["Under ₹300", "₹300-499", "₹500-799", "₹800-1,199", "₹1,200 or more", "Would not buy"])}]),
  Q("C5", "multi", "When buying a product like this, what matters most to you? Select up to 3", opts(["Price", "Design and looks", "Quality and durability", "The waste-to-product story", "Hygiene and safety", "Brand I can trust", "Good for gifting", "Fast delivery and easy returns", "Social impact on waste workers", "Tree planted with the order"]), max=3),
  Q("C6", "multi", "What would stop you from buying upcycled products? Select all that apply", opts(["Hygiene concerns", "Doubts about durability", "Price feels too high", "They can look cheap or \"jugaad\"", "Not sure they are really made from waste", "Limited choice and designs", "I never see them in shops or online", "Worries about returns or damage", "Nothing would stop me", "Other"], exclusive=("Nothing would stop me",))),
  Q("C7", "multi", "Where would you most like to buy them? Select up to 2", opts(["Brand's own website", "Amazon / Flipkart", "Instagram", "Quick commerce (Blinkit, Zepto, Instamart)", "Exhibitions and pop-ups", "Physical stores", "Office or society stalls"]), max=2),
 ]},
 {"id": "b2c_d", "path": "b2c", "title": "The tree promise and trust", "questions": [
  Q("D1", "single", "Wastree promises \"One tree planted and monitored for three years for every order.\" How does this affect your interest?", opts(["Much more likely to buy", "Slightly more likely", "No difference", "Slightly less likely (sounds like marketing)", "Much less likely"])),
  Q("D2", "multi", "What proof would make you trust that a tree was really planted for your order? Select up to 3", opts(["GPS location of the tree", "Dated photo of my tree", "Growth updates at 6, 12 and 24 months", "Unique tree ID I can track online", "Certificate with my name", "Independent third-party audit report", "Tree planted through a known NGO partner", "I would not need proof", "I would not trust it anyway"]), max=3),
  Q("D3", "single", "If you had to choose, which would you prefer with your order?", opts(["One tracked tree planted", "A 5% discount instead", "A donation to waste-picker welfare", "A free pickup of my dry waste", "No preference"])),
 ]},
 {"id": "b2c_e", "path": "b2c", "title": "Future intent", "questions": [
  Q("E1", "rating5", "How likely are you to buy from a brand like Wastree in the next 6 months?", None, low="Very unlikely", high="Very likely"),
  Q("E2", "multi", "For which occasions would you buy? Select all that apply", opts(["For my own home", "Diwali and festive gifting", "Birthdays and weddings", "House-warming gifts", "Office or team gifts", "Return gifts", "Not sure"]), required=False),
  Q("E3", "single", "Would you give your clean, sorted dry waste to a brand that turns it into products?", opts(["Yes, for free if pickup is convenient", "Yes, if I get paid the kabadi rate", "Yes, if I get reward points or discounts", "Maybe", "No"])),
  Q("E4", "scale10", "How likely are you to recommend this idea to a friend?", None, low="Not at all likely", high="Extremely likely", nps=True),
  Q("E5", "text", "What would make you buy from Wastree, or what should we change?", None, required=False),
 ]},
]

ORG_TYPES = ["IT / ITES company", "Bank, insurance or financial services", "Manufacturing / industrial", "Real-estate developer", "Housing society / RWA", "Hotel, restaurant or café", "School, college or university", "Hospital or healthcare", "Retail store or mall", "Government, PSU or municipal body", "NGO or CSR foundation", "Start-up or SME (other sectors)", "Other"]
org = opts(ORG_TYPES)
OC = {o["label"]: o["code"] for o in org}
b2b = [
 {"id": "b2b_a", "path": "b2b", "title": "Organisation profile", "intro": "Please answer for your organisation. Do not enter your organisation's name.", "questions": [
  Q("A1", "single", "Type of organisation", org),
  Q("A2", "single", "Your role", opts(["Founder / owner / director", "Admin or facilities", "Procurement / purchase", "HR or employee engagement", "CSR, ESG or sustainability", "Marketing or brand", "Society committee member", "Finance", "Other"])),
  Q("A3", "single", "Number of employees", opts(["Below 50", "50-249", "250-999", "1,000-4,999", "5,000+"]), variants=[
    {"when": {"q": "A1", "eq": OC["Housing society / RWA"]}, "label": "Number of flats", "options": opts(["Below 50 flats", "50-149 flats", "150-299 flats", "300-599 flats", "600+ flats"])},
    {"when": {"q": "A1", "eq": OC["School, college or university"]}, "label": "Number of students", "options": opts(["Below 500 students", "500-1,999 students", "2,000-4,999 students", "5,000+ students"])},
    {"when": {"q": "A1", "eq": OC["Hotel, restaurant or café"]}, "label": "Rooms or covers per day", "options": opts(["Small (under 50)", "Medium (50-200)", "Large (200+)"])}]),
  Q("A4", "single", "Location", opts(["Mumbai Metropolitan Region", "Pune", "Other metro", "Tier 2 / Tier 3 city", "Multiple locations across India"])),
  Q("A5", "single", "Is your organisation required to spend on CSR (Section 135, Companies Act)?", opts(["Yes", "No", "Not sure"]), hideIf={"q": "A1", "eq": OC["Housing society / RWA"]}),
 ]},
 {"id": "b2b_b", "path": "b2b", "title": "Waste generation and handling", "questions": [
  Q("B1", "single", "Approximately how much waste does your site generate per day?", opts(["Below 10 kg", "10-50 kg", "51-100 kg", "101-500 kg", "Above 500 kg", "Don't know"])),
  Q("B2", "multi", "Main types of waste you generate. Select all that apply", opts(["Paper and cardboard", "PET bottles", "Other plastic and packaging", "Glass bottles", "Food / wet waste", "E-waste and old IT assets", "Textiles, linen or uniforms", "Tyres", "Wooden pallets", "Metal and cans", "Flowers / organic décor", "Other"])),
  Q("B3", "multi", "Who handles your dry waste today? Select all that apply", opts(["Municipal body", "Private waste management vendor", "Local kabadiwala / scrap dealer", "NGO or waste-picker collective", "In-house recycling or composting", "No structured process"])),
  Q("B4", "single", "Financially, how does your dry waste work today?", opts(["We pay a vendor to take it", "We earn money by selling scrap", "Neither, it is free", "Don't know"])),
  Q("B4a", "single", "Approximate monthly cost", opts(["Below ₹5,000", "₹5,000-15,000", "₹15,001-50,000", "Above ₹50,000", "Don't know"]), required=False, showIf={"q": "B4", "eq": code("We pay a vendor to take it")}),
  Q("B5", "single", "The Solid Waste Management Rules 2026 (in force from 1 April 2026) add obligations for bulk waste generators. Which best describes your organisation?", opts(["Aware and already compliant", "Aware and working on it", "Heard of it but not sure what applies", "Not aware", "Not applicable to us"])),
  Q("B6", "single", "Do you receive documentation for your waste (quantities collected, recycling certificates, monthly reports)?", opts(["Yes, regularly", "Sometimes", "No, but we would like to", "No, not needed"])),
  Q("B7", "single", "How do you dispose of old IT assets and electronics?", opts(["Authorised e-waste recycler with certificate", "Buyback by vendor/OEM", "Auction or sale to scrap dealer", "Stored in office/storeroom", "Don't know"]), required=False, showIf={"q": "B2", "includes": code("E-waste and old IT assets")}),
  Q("B8", "multi", "Your biggest waste-management challenges. Select up to 3", opts(["Staff or residents do not segregate", "Unreliable vendor or pickups", "No proper documentation for ESG/BRSR", "Cost", "Lack of storage space", "Finding certified recyclers", "Low awareness among people", "No major challenge"], exclusive=("No major challenge",)), max=3),
 ]},
 {"id": "b2b_c", "path": "b2b", "title": "Purchasing: gifting, infrastructure, services", "questions": [
  Q("C1", "single", "Does your organisation buy corporate gifts?", opts(["Yes, regularly", "Occasionally", "No"])),
  Q("C1a", "multi", "Occasions. Select all that apply", opts(["Diwali / festive", "Employee onboarding kits", "Client and partner gifts", "Events and conferences", "Employee awards / milestones", "Other"]), required=False, showIf={"q": "C1", "neq": "no"}),
  Q("C1b", "single", "Approximate annual gifting budget", opts(["Below ₹1 lakh", "₹1-5 lakh", "₹5-25 lakh", "Above ₹25 lakh", "Don't know"]), required=False, showIf={"q": "C1", "neq": "no"}),
  Q("C1c", "single", "Typical budget per gift", opts(["Below ₹500", "₹500-999", "₹1,000-2,499", "₹2,500-4,999", "₹5,000 or more"]), required=False, showIf={"q": "C1", "neq": "no"}),
  Q("C2", "single", "Has your organisation bought sustainable or upcycled products before?", opts(["Yes, regularly", "Yes, once or twice", "Considered it but did not buy", "Never considered it"])),
  Q("C3", "rating_grid", "How interested would your organisation be in each of these? (1 = not at all, 5 = very)", None, items=items("C3", ["Corporate gift kits made from waste, with a tracked tree per kit and an impact card", "Recycled-plastic benches and outdoor furniture", "4-stream waste segregation bin stations (SWM 2026 ready)", "Recycled-plastic tree guards", "Signage and wayfinding boards from recycled plastic", "Dry-waste collection service with monthly reports and handover records", "CSR packages (employee upcycling workshops, society collection drives, benches for schools)", "Brand take-back programme for your own packaging or products"])),
  Q("C4", "multi", "Most important when choosing such a vendor. Select up to 3", opts(["Price", "Quality and durability", "Logo customisation", "Impact proof and reporting", "Delivery on time", "Compliance documents (GST, registrations, invoices)", "Payment terms (30-60 days)", "Low minimum order quantity", "Design"]), max=3),
  Q("C5", "single", "Compared with conventional products, what price premium is acceptable for upcycled products?", opts(["No premium", "Up to 10%", "10%-20%", "More than 20%", "Depends on the impact reporting provided"])),
  Q("C6", "single", "Typical time from first enquiry to purchase order for such purchases", opts(["Under 2 weeks", "2-6 weeks", "6-12 weeks", "More than 3 months", "Don't know"])),
  Q("C7", "multi", "How does your organisation usually buy? Select all that apply", opts(["Directly from vendors", "GeM (Government e-Marketplace)", "Tender / e-procurement portal", "Corporate gifting platforms", "Amazon Business / marketplaces", "Through CSR implementing agencies"])),
  Q("C8", "single", "Who has the final say on such purchases?", opts(["Me", "My manager / department head", "Procurement committee", "CSR committee / board", "Society managing committee", "Other"])),
 ]},
 {"id": "b2b_d", "path": "b2b", "title": "CSR, impact and trust", "questions": [
  Q("D1", "multi", "Which CSR areas does your organisation fund? Select all that apply", opts(["Environment and sustainability", "Education", "Health", "Livelihood and skill development", "Women empowerment", "Sanitation and waste", "Rural development", "Other"]), required=False, showIf={"any": [{"q": "A5", "eq": "yes"}, {"q": "A1", "eq": OC["NGO or CSR foundation"]}]}),
  Q("D2", "multi", "What impact proof would your organisation need from a vendor like Wastree? Select all that apply", opts(["Kg of waste diverted certificate", "GPS-tagged tree records with photos", "Independent third-party audit", "BRSR / ESG-ready report", "Photos and videos for internal and external communication", "Stories of waste workers or artisans involved", "None needed"], exclusive=("None needed",))),
  Q("D3", "likert", "How much do you agree?", LIKERT, items=items("D3", ["Most tree-planting programmes we have seen are properly verified.", "A tracked tree per order would influence our choice of vendor.", "We would prefer to buy from a vendor that works with kabadiwalas and waste-picker groups.", "We need waste and recycling data for our ESG/BRSR reporting."])),
 ]},
 {"id": "b2b_e", "path": "b2b", "title": "Future intent", "questions": [
  Q("E1", "rating5", "How likely is your organisation to pilot with a vendor like Wastree in the next 12 months?", None, low="Very unlikely", high="Very likely"),
  Q("E2", "single", "Which would you pilot first?", opts(["Corporate gift kits", "Benches / outdoor furniture", "Segregation bin stations", "Tree guards", "Dry-waste collection service", "CSR package", "Brand take-back", "None"])),
  Q("E3", "single", "Likely size of a first pilot order", opts(["Below ₹50,000", "₹50,000-1,50,000", "₹1,50,001-5,00,000", "Above ₹5,00,000", "Don't know"]), required=False),
  Q("E4", "text", "What would stop your organisation from working with Wastree, or what should we offer?", None, required=False),
 ]},
]

def hq(q, label_hi): q["label_hi"] = label_hi; return q
collector = [
 {"id": "col_a", "path": "collector", "title": "Your work", "title_hi": "आपका काम", "questions": [
  hq(Q("C1", "single", "What best describes your work?", opts(["Kabadiwala / scrap shop owner", "Waste picker", "Member of a waste-picker collective or SHG", "Scrap aggregator / wholesaler", "Recycler", "Artisan or upcycling maker", "NGO working with waste workers", "Other"], hi=["कबाड़ीवाला / भंगार दुकान मालिक", "कचरा बीनने वाले", "कचरा बीनने वालों के समूह या SHG के सदस्य", "भंगार इकट्ठा करने वाले / थोक व्यापारी", "रीसाइक्लर", "कारीगर या अपसाइक्लिंग से चीज़ें बनाने वाले", "कचरा कर्मियों के साथ काम करने वाली संस्था (NGO)", "अन्य"])), "आपके काम का सबसे सही वर्णन क्या है?"),
  hq(Q("C2", "multi", "Which materials do you handle? Select all that apply", opts(["Paper / cardboard", "PET bottles", "Other plastic", "Glass bottles", "Metal / cans", "E-waste", "Textiles", "Tyres", "Other"], hi=["कागज़ / गत्ता", "PET बोतलें", "दूसरा प्लास्टिक", "कांच की बोतलें", "धातु / डिब्बे", "ई-कचरा", "कपड़ा", "टायर", "अन्य"])), "आप कौन-कौन सा सामान संभालते हैं? जितने लागू हों, सब चुनें"),
  hq(Q("C3", "single", "Approximately how much material do you handle per month?", opts(["Below 500 kg", "500 kg-2 tonnes", "2-10 tonnes", "Above 10 tonnes", "Don't know"], hi=["500 किलो से कम", "500 किलो से 2 टन", "2 से 10 टन", "10 टन से ज़्यादा", "पता नहीं"])), "आप हर महीने लगभग कितना सामान संभालते हैं?"),
  hq(Q("C4", "multi", "Your biggest problems. Select up to 3", opts(["Prices go up and down", "Late or uncertain payment", "Dirty / mixed material", "No fixed buyers", "Harassment or no ID card", "Health and safety", "No storage space", "Transport cost", "Other"], hi=["दाम ऊपर-नीचे होते रहते हैं", "पैसा देर से या पक्का नहीं मिलता", "गंदा / मिला-जुला सामान", "कोई पक्का खरीदार नहीं", "परेशान किया जाना या पहचान पत्र नहीं", "सेहत और सुरक्षा", "रखने की जगह नहीं", "ढुलाई का खर्च", "अन्य"]), max=3), "आपकी सबसे बड़ी परेशानियाँ। ज़्यादा से ज़्यादा 3 चुनें"),
 ]},
 {"id": "col_b", "path": "collector", "title": "Working with Wastree", "title_hi": "Wastree के साथ काम", "questions": [
  hq(Q("C5", "single", "If a buyer paid a higher, fixed rate for clean and sorted material, would you sort it more carefully?", opts(["Yes, definitely", "Maybe, depends on the rate", "No"], hi=["हाँ, ज़रूर", "शायद, रेट पर निर्भर है", "नहीं"])), "अगर कोई खरीदार साफ़ और छँटे हुए सामान का ज़्यादा और पक्का रेट दे, तो क्या आप ज़्यादा ध्यान से छँटाई करेंगे?"),
  hq(Q("C6", "single", "How do you prefer to get paid?", opts(["Cash", "UPI", "Bank transfer", "Any"], hi=["नकद", "UPI", "बैंक ट्रांसफ़र", "कोई भी"])), "आप पैसा किस तरह लेना पसंद करते हैं?"),
  hq(Q("C7", "single", "Would you be interested in becoming a Wastree Kabadi Point (fixed weekly pickup, posted rates, same-day UPI payment, co-branded board)?", opts(["Very interested", "Interested, want to know more", "Not interested"], hi=["बहुत रुचि है", "रुचि है, और जानना चाहते हैं", "रुचि नहीं है"])), "क्या आप Wastree कबाड़ी पॉइंट बनना चाहेंगे (हर हफ़्ते तय पिकअप, लिखे हुए रेट, उसी दिन UPI भुगतान, साझा ब्रांड वाला बोर्ड)?"),
  hq(Q("C8", "multi", "What support would help you most? Select up to 3", opts(["Occupational ID card", "Safety gear (PPE)", "Health insurance / Ayushman Bharat", "Accident insurance", "Fixed pickup schedule", "Better rates", "Loan or vehicle support", "Training", "Other"], hi=["पेशे का पहचान पत्र", "सुरक्षा का सामान (PPE)", "स्वास्थ्य बीमा / आयुष्मान भारत", "दुर्घटना बीमा", "तय पिकअप समय", "बेहतर रेट", "कर्ज़ या गाड़ी में मदद", "प्रशिक्षण", "अन्य"]), max=3), "आपको किस मदद से सबसे ज़्यादा फ़ायदा होगा? ज़्यादा से ज़्यादा 3 चुनें"),
 ]},
]

closing = [{"id": "z", "path": "all", "title": "Closing", "title_hi": "आख़िरी सवाल", "questions": [
  hq(Q("Z1", "single", "How did you get this survey?", opts(["WhatsApp", "LinkedIn", "Instagram", "Email", "Housing society group", "College / MBA group", "Office colleague", "Other"], hi=["WhatsApp", "LinkedIn", "Instagram", "ईमेल", "हाउसिंग सोसाइटी ग्रुप", "कॉलेज / MBA ग्रुप", "ऑफ़िस के साथी", "अन्य"])), "आपको यह सर्वे कैसे मिला?") | {"required": False},
  hq(Q("Z2", "text", "Anything else you would like to tell us?", None, required=False), "क्या आप हमें कुछ और बताना चाहेंगे?"),
]}]

segment = {"id": "S1", "type": "single", "label": "How are you answering this survey?", "required": True, "options": [
  {"code": "b2c", "label": "As an individual or for my household"},
  {"code": "b2b", "label": "On behalf of a business, institution, housing society or government body"},
  {"code": "collector", "label": "I work in waste collection, scrap trade, recycling or upcycling"}]}

out = {"version": "v1", "segment": segment, "sections": b2c + b2b + collector + closing,
       "ui_hi": {"next": "आगे", "back": "पीछे", "submit": "मेरे जवाब भेजें", "required": "ज़रूरी", "other": "कृपया लिखें", "optional": "वैकल्पिक"}}
json.dump(out, open("/app/frontend/src/survey/questions.json", "w"), ensure_ascii=False, indent=1)
print(sum(len(s["questions"]) for s in out["sections"]))
