import { Link } from "react-router-dom";
import { Clock, MapPin, Phone, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { mapsLink, prettyPhone, telHref } from "@/lib/constants";
import { useCategories, useSettings } from "@/lib/queries";
import { GENERAL_MESSAGE, waLink } from "@/lib/whatsapp";

export function Footer() {
  const s = useSettings();
  const { categories } = useCategories();
  return (
    <footer className="relative overflow-hidden bg-navy-deep text-slate-300" data-testid="site-footer">
      <div className="absolute -left-40 top-0 size-96 rounded-full bg-brand-bright/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-4">
          <Logo light />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">
            Serving the families of Unnao for {s.years_of_service} years with genuine medicines, honest advice and caring service — from allopathic and Ayurvedic to veterinary and surgical needs.
          </p>
          <div className="mt-5 flex gap-2">
            <a href={waLink(s.whatsapp, GENERAL_MESSAGE)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-full bg-whatsapp px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-whatsapp-dark" data-testid="footer-whatsapp-button">
              <WhatsAppIcon className="size-4" /> WhatsApp
            </a>
            <a href={telHref(s.phones[0] ?? "")} className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10" data-testid="footer-call-button">
              <Phone className="size-4" /> Call Now
            </a>
          </div>
        </div>
        <div className="lg:col-span-2">
          <h3 className="mb-4 text-sm font-bold uppercase tracking-widest text-white">Quick Links</h3>
          <ul className="space-y-2.5 text-sm">
            {[["/products", "All Products"], ["/home-delivery", "Home Delivery"], ["/about", "About Us"], ["/contact", "Contact Us"], ["/privacy-policy", "Privacy Policy"], ["/terms-and-conditions", "Terms & Conditions"]].map(([to, label]) => (
              <li key={to}><Link to={to} className="transition-colors hover:text-white" data-testid={`footer-link-${to.slice(1)}`}>{label}</Link></li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-3">
          <h3 className="mb-4 text-sm font-bold uppercase tracking-widest text-white">Categories</h3>
          <ul className="space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.slug}><Link to={`/category/${c.slug}`} className="transition-colors hover:text-white" data-testid={`footer-category-${c.slug}`}>{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div className="space-y-3 text-sm lg:col-span-3">
          <h3 className="mb-4 text-sm font-bold uppercase tracking-widest text-white">Visit Us</h3>
          <a href={mapsLink(s.map_query)} target="_blank" rel="noopener noreferrer" className="flex gap-2.5 hover:text-white" data-testid="footer-address"><MapPin className="mt-0.5 size-4 shrink-0 text-sky-400" /> {s.address}</a>
          <p className="flex gap-2.5"><Clock className="mt-0.5 size-4 shrink-0 text-sky-400" /> {s.hours}</p>
          {s.phones.map((p) => (
            <a key={p} href={telHref(p)} className="flex gap-2.5 hover:text-white" data-testid={`footer-phone-${p}`}><Phone className="mt-0.5 size-4 shrink-0 text-sky-400" /> {prettyPhone(p)}</a>
          ))}
          <p className="flex gap-2.5"><WhatsAppIcon className="mt-0.5 size-4 shrink-0 text-emerald-400" /> {prettyPhone(s.whatsapp)}</p>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="mx-auto grid max-w-7xl gap-3 px-4 py-5 text-xs text-slate-400 sm:px-6 md:grid-cols-3 lg:px-8" data-testid="footer-compliance">
          <p className="flex items-center gap-2"><ShieldCheck className="size-4 text-emerald-400" /> Drug Licence: {s.drug_licenses.join(", ")}</p>
          <p>GSTIN: {s.gst}</p>
          <p>Pharmacist: {s.pharmacist_name} ({s.pharmacist_qualification}) · Reg. {s.pharmacist_reg}</p>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} {s.store_name}, Unnao. All rights reserved.</p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span>Prescription medicines are dispensed only against a valid prescription.</span>
            <Link to="/admin" className="rounded-full border border-white/20 px-3 py-1 font-semibold text-slate-200 transition-colors hover:bg-white/10" data-testid="footer-admin-link">Admin Login</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
