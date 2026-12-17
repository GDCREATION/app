import { Activity, HeartPulse, Leaf, PawPrint, Pill, ShieldPlus, Stethoscope, Syringe, type LucideIcon } from "lucide-react";
import type { Category, StoreSettings } from "@/lib/types";

const U = "https://images.unsplash.com/";
const Q = "?auto=format&fit=crop&w=1400&q=80";
export const img = (id: string) => `${U}${id}${Q}`;

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Pill, Leaf, PawPrint, Stethoscope, HeartPulse, Syringe, Activity, ShieldPlus,
};
export const iconFor = (name: string): LucideIcon => CATEGORY_ICONS[name] ?? Pill;

// Shown when the backend is unreachable (static preview) — mirrors backend/models/settings.py defaults.
export const DEFAULT_SETTINGS: StoreSettings = {
  store_name: "Kumar Medical Store",
  years_of_service: "40+",
  phones: ["9305086164", "7376707650"],
  whatsapp: "9305086164",
  email: "",
  address: "140/1, Jawahar Nagar, Unnao, Uttar Pradesh, India",
  hours: "Monday to Sunday, 10:00 AM – 9:30 PM",
  gst: "09BROPJ5759B1ZG",
  drug_licenses: ["UP35210000831", "UP35200000831"],
  pharmacist_name: "Ashutosh Jaiswal",
  pharmacist_qualification: "D Pharma, B.B.A, M.B.A",
  pharmacist_reg: "REG/260522/0006152",
  pharmacist_photo: "https://customer-assets-0z36b82j.emergentagent.net/job_kumar-pharmacy-3--2yih0xhk/artifacts/1fdc09423f3320fd_WhatsApp%20Image%202026-12-17%20at%207.10.59%20PM.jpeg",
  map_query: "GFVM+6F Unnao, Uttar Pradesh",
  hero_headline: "Your Trusted Healthcare Partner for Over 40 Years",
  hero_subheadline: "Quality Medicines, Healthcare Products and Surgical Supplies – All Under One Roof.",
  hero_image: "https://customer-assets-0z36b82j.emergentagent.net/job_kumar-pharmacy-3--2yih0xhk/artifacts/1fdc09423f3320fd_WhatsApp%20Image%202026-12-17%20at%207.10.59%20PM.jpeg",
  notice:
    "Home delivery available across Unnao · Genuine medicines from licensed distributors · Prescription medicines dispensed only after pharmacist verification",
  delivery_areas: ["Jawahar Nagar", "Civil Lines", "Awas Vikas", "Lok Nagar", "Shuklaganj", "Gadankhera", "Moti Nagar", "Kabir Bagh"],
  banners: [],
  testimonials: [],
};

const cat = (slug: string, name: string, short_name: string, hindi_name: string, icon: string, image: string, description: string, sort_order: number): Category => ({
  id: slug, slug, name, short_name, hindi_name, icon, image: img(image), description, subcategories: [], sort_order, product_count: 0,
});

export const DEFAULT_CATEGORIES: Category[] = [
  cat("allopathic-medicines", "Allopathic Medicines", "Allopathic", "एलोपैथिक दवाइयां", "Pill", "photo-1577401132921-cb39bb0adcff", "Prescription and OTC medicines from India's most trusted manufacturers.", 0),
  cat("ayurvedic-medicines", "Ayurvedic Medicines", "Ayurvedic", "आयुर्वेदिक दवाइयां", "Leaf", "photo-1633509817627-5a29634475af", "Classical formulations, herbal tonics and immunity boosters.", 1),
  cat("veterinary-medicines", "Veterinary Medicines", "Veterinary", "पशु चिकित्सा दवाइयां", "PawPrint", "photo-1700665537650-1bf37979aae0", "Dewormers, feed supplements and pet care.", 2),
  cat("surgical-products", "Surgical Products & Medical Equipment", "Surgical", "सर्जिकल एवं मेडिकल उपकरण", "Stethoscope", "photo-1700832082200-af7deeb63d9b", "BP monitors, glucometers, nebulizers and patient care.", 3),
  cat("healthcare-products", "Healthcare & Personal Care", "Healthcare", "हेल्थकेयर एवं पर्सनल केयर", "HeartPulse", "photo-1718490953028-021d352b14fd", "Nutrition, vitamins, baby care and skin care.", 4),
  cat("medical-consumables", "Medical Consumables", "Consumables", "मेडिकल कंज्यूमेबल्स", "Syringe", "photo-1584707824245-f67bad2c62d5", "Syringes, gloves, masks, cotton and sanitizers.", 5),
];

export const PRODUCT_PLACEHOLDER = img("photo-1584308666744-24d5c474f2ae");

export const formatINR = (n: number | null | undefined) =>
  n == null ? "" : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n);

export const telHref = (phone: string) => `tel:+91${phone.replace(/\D/g, "").slice(-10)}`;
export const prettyPhone = (phone: string) => {
  const d = phone.replace(/\D/g, "").slice(-10);
  return d.length === 10 ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : phone;
};
export const mapsEmbed = (q: string) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
export const mapsLink = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
