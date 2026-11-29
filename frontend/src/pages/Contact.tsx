import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { PageHero } from "@/components/site/Section";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { img, mapsEmbed, mapsLink, prettyPhone, telHref } from "@/lib/constants";
import { useSettings } from "@/lib/queries";
import { useSeo } from "@/lib/seo";
import { GENERAL_MESSAGE, waLink } from "@/lib/whatsapp";

export default function Contact() {
  const s = useSettings();
  useSeo({ title: "Contact Us – Pharmacy in Jawahar Nagar, Unnao", description: "Contact Kumar Medical Store, 140/1 Jawahar Nagar, Unnao. Call 9305086164 / 7376707650 or WhatsApp 9956082496. Open Monday to Sunday, 10 AM – 9:30 PM." });

  const cards = [
    { icon: Phone, label: "Call us", lines: s.phones.map(prettyPhone), href: telHref(s.phones[0] ?? ""), testid: "contact-card-call" },
    { icon: WhatsAppIcon, label: "WhatsApp orders", lines: [prettyPhone(s.whatsapp)], href: waLink(s.whatsapp, GENERAL_MESSAGE), testid: "contact-card-whatsapp", external: true },
    { icon: MapPin, label: "Visit the store", lines: [s.address], href: mapsLink(s.map_query), testid: "contact-card-address", external: true },
    { icon: Clock, label: "Business hours", lines: [s.hours], testid: "contact-card-hours" },
  ];

  return (
    <>
      <PageHero eyebrow="Contact us" title="We're here to help" subtitle="Ask about a medicine, check availability or request home delivery — call, WhatsApp or send us a message." image={img("photo-1580281657529-557a6abb6387")} />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => {
            const inner = (
              <>
                <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand"><c.icon className="size-5" /></span>
                <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">{c.label}</p>
                {c.lines.map((l) => <p key={l} className="mt-1 font-semibold text-navy">{l}</p>)}
              </>
            );
            return c.href ? (
              <a key={c.label} href={c.href} target={c.external ? "_blank" : undefined} rel={c.external ? "noopener noreferrer" : undefined} className="rounded-2xl border border-slate-200 p-6 transition-[border-color,transform,box-shadow] hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg hover:shadow-sky-900/5" data-testid={c.testid}>{inner}</a>
            ) : (
              <div key={c.label} className="rounded-2xl border border-slate-200 p-6" data-testid={c.testid}>{inner}</div>
            );
          })}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 p-6 sm:p-8">
            <h2 className="font-heading text-2xl font-extrabold text-navy">Send us a message</h2>
            <p className="mt-1 text-sm text-slate-500">We usually reply within store hours on the same day.</p>
            <div className="mt-6"><EnquiryForm mode="contact" testid="contact" /></div>
          </div>
          <div className="flex flex-col overflow-hidden rounded-3xl border border-slate-200">
            <iframe title="Kumar Medical Store on Google Maps" src={mapsEmbed(s.map_query)} className="min-h-[380px] w-full flex-1" loading="lazy" referrerPolicy="no-referrer-when-downgrade" data-testid="contact-google-map" />
            <div className="flex flex-wrap items-center justify-between gap-3 bg-navy p-5 text-white">
              <div>
                <p className="font-heading font-bold">{s.store_name}</p>
                <p className="text-sm text-slate-300">{s.address}</p>
              </div>
              <a href={mapsLink(s.map_query)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-navy" data-testid="contact-directions-button">
                <Navigation className="size-4" /> Directions
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-3 rounded-2xl bg-slate-50 p-6 text-sm text-slate-600 md:grid-cols-3" data-testid="contact-compliance">
          <p><span className="block text-xs text-slate-400">Drug Licence No.</span><span className="font-semibold text-navy">{s.drug_licenses.join(", ")}</span></p>
          <p><span className="block text-xs text-slate-400">GSTIN</span><span className="font-semibold text-navy">{s.gst}</span></p>
          <p><span className="block text-xs text-slate-400">Registered Pharmacist</span><span className="font-semibold text-navy">{s.pharmacist_name} · {s.pharmacist_reg}</span></p>
        </div>
      </section>
    </>
  );
}
