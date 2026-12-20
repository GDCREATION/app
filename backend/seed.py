"""Idempotent seed: inserts categories and sample products only when missing (admin edits are kept).
Run: cd /app/backend && python seed.py"""

import asyncio

from lib.db import db, ensure_indexes
from lib.text import slugify
from models.catalog import Category, Product

U = "https://images.unsplash.com/"
Q = "?auto=format&fit=crop&w=900&q=80"
I = {k: f"{U}{v}{Q}" for k, v in {
    "blister": "photo-1584308666744-24d5c474f2ae", "pills_blue": "photo-1607077792448-17b60bcca65f",
    "blister_color": "photo-1577401132921-cb39bb0adcff", "white_pills": "photo-1544829894-eb023ba95a38",
    "herbs": "photo-1633509817627-5a29634475af", "herbs_dark": "photo-1606914469725-e398d2f1d7ee",
    "powder": "photo-1595414902678-862fe51c9f27", "scoop": "photo-1693996046865-19217d179161",
    "cow": "photo-1654119848146-6f698c3c5b43", "cow_tag": "photo-1654119938236-de0d8ed4641d",
    "vet_dog": "photo-1654895716780-b4664497420d", "vet_team": "photo-1700665537650-1bf37979aae0",
    "steth": "photo-1659019479789-4dd5dbdc2cb1", "bp": "photo-1700832082200-af7deeb63d9b",
    "bp2": "photo-1700832082152-0416a3ee5e60", "skincare": "photo-1718490953028-021d352b14fd",
    "skincare2": "photo-1631390179406-0bfe17e9f89d", "tools": "photo-1664902275922-9cd136203ba1",
    "gloves": "photo-1584820927498-cfe5211fd8bf", "syringe": "photo-1691935444200-1addcb8a1d66",
    "gloves2": "photo-1584819762556-68601d7f3a86", "capsule_bottle": "photo-1664786908163-85ca46f85138",
    "capsules": "photo-1664956618021-73c47736845e", "mask": "photo-1584707824245-f67bad2c62d5",
    "ir_thermo": "photo-1585417239725-00feea715e12", "sanitizer": "photo-1584744982491-665216d95f8b",
    "ear_thermo": "photo-1583947581879-41e4c88394c3",
}.items()}

CATEGORIES = [
    ("Allopathic Medicines", "Allopathic", "एलोपैथिक दवाइयां", "Pill", I["blister_color"],
     "Prescription and OTC medicines from India's most trusted manufacturers — Cipla, Sun Pharma, Mankind, Abbott, Alkem and more.",
     ["Fever & Pain", "Antibiotics", "Cardiac & BP", "Diabetes", "Gastro Care", "Cold & Cough"]),
    ("Ayurvedic Medicines", "Ayurvedic", "आयुर्वेदिक दवाइयां", "Leaf", I["herbs"],
     "Classical formulations, herbal tonics, churnas and immunity boosters from Dabur, Himalaya, Baidyanath, Zandu and Patanjali.",
     ["Immunity", "Liver Care", "Brain & Memory", "Stress & Vitality", "Digestion", "Cold & Cough"]),
    ("Veterinary Medicines", "Veterinary", "पशु चिकित्सा दवाइयां", "PawPrint", I["vet_team"],
     "Dewormers, calcium and feed supplements, tonics and pet care for cattle, poultry and household pets.",
     ["Dewormers", "Feed Supplements", "Pet Care"]),
    ("Surgical Products & Medical Equipment", "Surgical", "सर्जिकल एवं मेडिकल उपकरण", "Stethoscope", I["bp"],
     "BP monitors, glucometers, nebulizers, thermometers, supports and patient-care essentials with genuine warranty.",
     ["BP Monitors", "Diabetes Care", "Thermometers", "Respiratory Care", "Patient Care"]),
    ("Healthcare & Personal Care", "Healthcare", "हेल्थकेयर एवं पर्सनल केयर", "HeartPulse", I["skincare"],
     "Nutrition, vitamins, baby care, skin care, oral hygiene and antiseptics for the whole family.",
     ["Nutrition", "Vitamins & Supplements", "Baby Care", "Skin Care", "Oral Care", "Antiseptics"]),
    ("Medical Consumables", "Consumables", "मेडिकल कंज्यूमेबल्स", "Syringe", I["mask"],
     "Syringes, gloves, masks, cotton, tapes and sanitizers for homes, clinics and nursing homes.",
     ["Syringes & Needles", "Gloves", "Masks", "Cotton & Gauze", "Tapes & Dressings", "Sanitizers"]),
]
SLUGS = ["allopathic-medicines", "ayurvedic-medicines", "veterinary-medicines",
         "surgical-products", "healthcare-products", "medical-consumables"]

A, AY, V, S, H, C = SLUGS
# (name, generic, manufacturer, category, subcategory, pack, mrp, rx, featured, popular, image, description, uses)
PRODUCTS = [
    ("Dolo 650 Tablet", "Paracetamol 650 mg", "Micro Labs", A, "Fever & Pain", "Strip of 15 tablets", 33.6, True, True, True, "blister",
     "Widely prescribed analgesic and antipyretic for fever and mild to moderate pain.", "Fever, headache, body ache, toothache"),
    ("Crocin Advance 500", "Paracetamol 500 mg", "GSK", A, "Fever & Pain", "Strip of 15 tablets", 20.0, False, False, True, "white_pills",
     "Fast-absorbing paracetamol for quick relief from fever and everyday pain.", "Fever, headache, cold-related pain"),
    ("Azithral 500 Tablet", "Azithromycin 500 mg", "Alembic Pharma", A, "Antibiotics", "Strip of 5 tablets", 119.5, True, False, False, "pills_blue",
     "Macrolide antibiotic used for bacterial infections of the respiratory tract, skin and ear.", "Bacterial infections (as prescribed)"),
    ("Telma 40 Tablet", "Telmisartan 40 mg", "Glenmark", A, "Cardiac & BP", "Strip of 15 tablets", 245.0, True, True, False, "blister_color",
     "Angiotensin receptor blocker for managing high blood pressure.", "Hypertension"),
    ("Glycomet 500 SR", "Metformin 500 mg (SR)", "USV", A, "Diabetes", "Strip of 20 tablets", 34.0, True, False, True, "white_pills",
     "First-line medicine to control blood sugar levels in type 2 diabetes.", "Type 2 diabetes mellitus"),
    ("Pan 40 Tablet", "Pantoprazole 40 mg", "Alkem", A, "Gastro Care", "Strip of 15 tablets", 155.0, True, False, False, "pills_blue",
     "Proton pump inhibitor that reduces stomach acid.", "Acidity, GERD, peptic ulcer"),
    ("Atorva 10 Tablet", "Atorvastatin 10 mg", "Zydus", A, "Cardiac & BP", "Strip of 15 tablets", 98.0, True, False, False, "blister",
     "Statin used to lower cholesterol and protect heart health.", "High cholesterol"),
    ("Digene Acidity & Gas Relief Gel", "Magaldrate + Simethicone", "Abbott", A, "Gastro Care", "200 ml bottle (Mint)", 135.0, False, False, True, "capsule_bottle",
     "Antacid gel for fast relief from acidity, heartburn and gas.", "Acidity, gas, indigestion"),
    ("Electral ORS Powder", "Oral Rehydration Salts (WHO)", "FDC", A, "Gastro Care", "21.8 g sachet", 22.0, False, False, True, "powder",
     "WHO-formula ORS to restore fluids and electrolytes.", "Dehydration, diarrhoea, heat exhaustion"),
    ("Vicks VapoRub", "Menthol + Camphor + Eucalyptus Oil", "Procter & Gamble", A, "Cold & Cough", "50 ml jar", 160.0, False, False, False, "skincare2",
     "Topical ointment for relief from nasal congestion and cough.", "Blocked nose, cough, body ache"),

    ("Dabur Chyawanprash", "Amla-based herbal rasayana", "Dabur", AY, "Immunity", "1 kg jar", 405.0, False, True, True, "herbs_dark",
     "Classical Ayurvedic formulation with 40+ herbs to build immunity and strength.", "Immunity, stamina, seasonal wellness"),
    ("Himalaya Liv.52 Tablets", "Caper bush + Chicory (herbal)", "Himalaya", AY, "Liver Care", "Bottle of 100 tablets", 190.0, False, False, True, "capsules",
     "Trusted herbal liver tonic that supports healthy liver function.", "Liver protection, appetite"),
    ("Baidyanath Shankhpushpi Syrup", "Shankhpushpi (Convolvulus pluricaulis)", "Baidyanath", AY, "Brain & Memory", "450 ml bottle", 195.0, False, False, False, "herbs",
     "Ayurvedic brain tonic that supports memory and concentration.", "Memory, focus, mental calm"),
    ("Patanjali Ashwagandha Capsules", "Withania somnifera extract", "Patanjali", AY, "Stress & Vitality", "Bottle of 60 capsules", 150.0, False, True, False, "capsule_bottle",
     "Adaptogenic herb that helps manage stress and supports vitality.", "Stress, fatigue, strength"),
    ("Zandu Pancharishta", "Ayurvedic digestive tonic", "Zandu", AY, "Digestion", "450 ml bottle", 210.0, False, False, False, "herbs_dark",
     "Herbal tonic that improves digestion and appetite.", "Indigestion, bloating, weak appetite"),
    ("Dabur Honitus Cough Syrup", "Tulsi + Mulethi + Honey", "Dabur", AY, "Cold & Cough", "100 ml bottle", 115.0, False, False, True, "herbs",
     "Non-drowsy herbal cough syrup with honey and tulsi.", "Cough, sore throat"),

    ("Neomec Bolus", "Ivermectin 100 mg", "Intas Animal Health", V, "Dewormers", "Pack of 4 boluses", 180.0, True, False, False, "cow_tag",
     "Broad-spectrum antiparasitic for cattle and buffaloes. Dispensed on veterinary prescription.", "Internal & external parasites in cattle"),
    ("Calcium Gold Liquid", "Calcium + Phosphorus + Vitamin D3", "Vetcare", V, "Feed Supplements", "1 litre can", 280.0, False, True, True, "cow",
     "Oral calcium supplement for higher milk yield and stronger bones in dairy animals.", "Milk yield, bone strength, post-calving care"),
    ("Ruchamax Appetizer Powder", "Herbal digestive for livestock", "Indian Herbs", V, "Feed Supplements", "100 g pack", 145.0, False, False, False, "powder",
     "Herbal rumen stimulant that improves appetite and digestion in cattle.", "Poor appetite, indigestion in cattle"),
    ("Drontal Plus Dog Dewormer", "Praziquantel + Pyrantel + Febantel", "Elanco", V, "Dewormers", "Strip of 2 tablets", 155.0, True, False, False, "vet_dog",
     "Broad-spectrum dewormer for dogs. Requires veterinary advice.", "Roundworm, tapeworm, hookworm in dogs"),
    ("Himalaya Erina-EP Pet Shampoo", "Herbal anti-tick shampoo", "Himalaya", V, "Pet Care", "200 ml bottle", 260.0, False, False, False, "vet_team",
     "Gentle herbal shampoo that helps control ticks and fleas on pets.", "Ticks, fleas, pet hygiene"),

    ("Omron HEM-7120 BP Monitor", "Automatic upper-arm blood pressure monitor", "Omron", S, "BP Monitors", "1 unit (5-yr warranty)", 2850.0, False, True, True, "bp",
     "Clinically validated, one-touch BP monitor with IntelliSense technology.", "Home blood pressure monitoring"),
    ("Accu-Chek Active Glucometer Kit", "Blood glucose monitoring system", "Roche", S, "Diabetes Care", "Kit with 10 strips", 1299.0, False, True, False, "steth",
     "Accurate glucometer with large display and 5-second results.", "Blood sugar monitoring"),
    ("Accu-Chek Active Test Strips", "Glucose test strips", "Roche", S, "Diabetes Care", "Box of 50 strips", 1150.0, False, False, True, "bp2",
     "Test strips compatible with Accu-Chek Active meters.", "Blood sugar testing"),
    ("Dr Trust Digital Thermometer", "Digital clinical thermometer", "Dr Trust", S, "Thermometers", "1 unit", 299.0, False, False, False, "ear_thermo",
     "Fast, accurate digital thermometer with fever alarm.", "Body temperature check"),
    ("Omron NE-C101 Nebulizer", "Compressor nebulizer", "Omron", S, "Respiratory Care", "1 unit with mask kit", 2190.0, False, False, False, "steth",
     "Compact compressor nebulizer for asthma and respiratory care at home.", "Asthma, COPD, respiratory therapy"),
    ("Friends Adult Diapers (Large)", "Adult diapers", "Nobel Hygiene", S, "Patient Care", "Pack of 10", 499.0, False, False, False, "tools",
     "High-absorbency adult diapers with leak guards for all-day comfort.", "Incontinence, post-surgery care"),

    ("Dettol Antiseptic Liquid", "Chloroxylenol 4.8% w/v", "Reckitt", H, "Antiseptics", "550 ml bottle", 230.0, False, False, True, "sanitizer",
     "Trusted antiseptic for first aid, personal hygiene and household disinfection.", "Cuts, wounds, hygiene"),
    ("Ensure Nutrition Powder", "Complete balanced nutrition", "Abbott", H, "Nutrition", "400 g (Vanilla)", 735.0, False, True, False, "scoop",
     "Adult nutrition with 32 nutrients for strength and energy.", "Daily nutrition, recovery"),
    ("Revital H Capsules", "Multivitamin + Ginseng + Minerals", "Sun Pharma", H, "Vitamins & Supplements", "Bottle of 30 capsules", 340.0, False, False, True, "capsules",
     "Daily health supplement for energy, stamina and immunity.", "Fatigue, low energy"),
    ("Himalaya Baby Lotion", "Olive oil + Almond oil", "Himalaya", H, "Baby Care", "400 ml bottle", 365.0, False, False, False, "skincare2",
     "Gentle moisturising lotion for baby's delicate skin.", "Baby skin care"),
    ("Cetaphil Gentle Skin Cleanser", "Soap-free cleanser", "Galderma", H, "Skin Care", "125 ml bottle", 449.0, False, False, False, "skincare",
     "Dermatologist-recommended gentle cleanser for sensitive skin.", "Daily face & body cleansing"),
    ("Sensodyne Fresh Mint Toothpaste", "Potassium nitrate 5%", "Haleon", H, "Oral Care", "70 g tube", 125.0, False, False, False, "white_pills",
     "Toothpaste for long-lasting relief from tooth sensitivity.", "Sensitive teeth"),

    ("Dispovan Syringe 5 ml", "Disposable syringe with needle", "HMD", C, "Syringes & Needles", "Pack of 10", 75.0, False, False, False, "syringe",
     "Sterile, single-use syringes with 24G needle.", "Injections (clinical use)"),
    ("Nitrile Examination Gloves", "Powder-free nitrile gloves", "Supermax", C, "Gloves", "Box of 100 (Medium)", 450.0, False, False, True, "gloves",
     "Latex-free, puncture-resistant gloves for medical and home use.", "Examination, caregiving, hygiene"),
    ("3-Ply Surgical Face Masks", "Disposable surgical masks", "Medisafe", C, "Masks", "Box of 50", 150.0, False, False, False, "mask",
     "BFE ≥ 98% three-layer masks with nose clip and ear loops.", "Infection protection"),
    ("Absorbent Cotton Roll", "Surgical absorbent cotton", "Jaycot", C, "Cotton & Gauze", "400 g roll", 160.0, False, False, False, "tools",
     "Soft, highly absorbent cotton for wound cleaning and dressing.", "Dressing, cleaning"),
    ("Savlon Hand Sanitizer", "Ethyl alcohol 70% v/v", "ITC", C, "Sanitizers", "500 ml pump", 250.0, False, False, False, "sanitizer",
     "Germ-protection hand sanitizer that kills 99.9% germs.", "Hand hygiene"),
    ("3M Micropore Surgical Tape", "Paper surgical tape", "3M", C, "Tapes & Dressings", "1 inch x 9.1 m", 90.0, False, False, False, "gloves2",
     "Gentle, breathable tape for securing dressings.", "Dressings, IV lines"),
]


async def main() -> None:
    await ensure_indexes()
    for i, ((name, short, hindi, icon, image, desc, subs), slug) in enumerate(zip(CATEGORIES, SLUGS)):
        cat = Category(name=name, short_name=short, hindi_name=hindi, icon=icon, image=image,
                       description=desc, subcategories=subs, sort_order=i, slug=slug)
        await db.categories.update_one({"slug": slug}, {"$setOnInsert": cat.model_dump(exclude={"product_count"})}, upsert=True)
    for (name, generic, mfr, cat, sub, pack, mrp, rx, featured, popular, img, desc, uses) in PRODUCTS:
        slug = slugify(name)
        p = Product(name=name, generic_name=generic, manufacturer=mfr, category_slug=cat, subcategory=sub,
                    pack_size=pack, mrp=mrp, rx_required=rx, featured=featured, popular=popular,
                    images=[I[img]], description=desc, uses=uses, slug=slug,
                    quantity=25, in_stock=True)
        await db.products.update_one({"slug": slug}, {"$setOnInsert": p.model_dump()}, upsert=True)
    print("categories:", await db.categories.count_documents({}), "products:", await db.products.count_documents({}))


if __name__ == "__main__":
    asyncio.run(main())
