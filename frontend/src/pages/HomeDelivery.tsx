import { Clock, FileText, MapPin, PackageCheck, Phone, ShieldCheck, Wallet } from "lucide-react";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { PageHero, Reveal, SectionHeading } from "@/components/site/Section";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { img, prettyPhone, telHref } from "@/lib/constants";
import { useSettings } from "@/lib/queries";
import { useSeo } from "@/lib/seo";
import { DELIVERY_MESSAGE, waLink } from "@/lib/whatsapp";

const STEPS = [
  { icon: FileText, title: "Share your list or prescription", text: "Send medicine names, or a clear photo of your doctor's prescription, on WhatsApp." },
  { icon: ShieldCheck, title: "Pharmacist verification", text: "Our registered pharmacist verifies prescriptions and checks stock, batch and expiry." },
  { icon: Wallet, title: "Confirm price & time", text: "We confirm the bill amount and a delivery time slot with you." },
  { icon: PackageCheck, title: "Delivered to your door", text: "Receive sealed medicines with a GST invoice. Pay by cash or UPI on delivery." },
];

export default function HomeDelivery() {
  const s = useSettings();
  useSeo({ title: "Medicine Home Delivery in Unnao", description: "Medicines delivered to your doorstep in Unnao. Order on WhatsApp or call Kumar Medical Store, Jawahar Nagar for convenient medicine home delivery." });

  return (
    <>
      <PageHero eyebrow="Home delivery · Unnao" title="Medicines Delivered to Your Doorstep" subtitle="Customers in Unnao can contact us for convenient medicine home delivery. Just send your list or prescription on WhatsApp, or give us a call." image={img("photo-1580281657527-47f249e8f4df")}>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={waLink(s.whatsapp, DELIVERY_MESSAGE)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl bg-whatsapp px-6 py-3.5 font-semibold text-white shadow-lg shadow-emerald-600/30 transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-whatsapp-dark" data-testid="delivery-whatsapp-button">
            <WhatsAppIcon className="size-5" /> Order on WhatsApp
          </a>
          {s.phones.map((p) => (
            <a key={p} href={telHref(p)} className="flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 py-3.5 font-semibold text-white backdrop-blur transition-colors hover:bg-white/15" data-testid={`delivery-call-${p}`}>
              <Phone className="size-4" /> {prettyPhone(p)}
            </a>
          ))}
        </div>
      </PageHero>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal><SectionHeading eyebrow="How delivery works" title="Simple, safe and reliable" /></Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((st, i) => (
            <Reveal key={st.title} delay={i * 0.06}>
              <div className="h-full rounded-2xl border border-slate-200 p-6" data-testid={`delivery-step-${i + 1}`}>
                <span className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand"><st.icon className="size-5" /></span>
                <p className="mt-4 text-xs font-bold text-herbal">STEP {i + 1}</p>
                <h3 className="mt-1 font-heading text-lg font-bold text-navy">{st.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{st.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-slate-50/80 py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-5 lg:px-8">
          <div className="space-y-6 lg:col-span-2">
            <SectionHeading eyebrow="Coverage" title="Areas we deliver to" subtitle="We deliver across Unnao town. Not sure if we reach you? Just ask on WhatsApp." />
            <div className="flex flex-wrap gap-2" data-testid="delivery-areas">
              {s.delivery_areas.map((a) => (
                <span key={a} className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700"><MapPin className="size-3.5 text-brand" /> {a}</span>
              ))}
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
              <p className="flex items-center gap-2 font-semibold text-navy"><Clock className="size-4 text-brand" /> Delivery hours</p>
              <p className="mt-1">{s.hours}</p>
              <p className="mt-3 text-xs text-slate-500">Prescription medicines are delivered only after the pharmacist has verified a valid prescription.</p>
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-3">
            <h2 className="font-heading text-2xl font-extrabold text-navy">Request a home delivery</h2>
            <p className="mt-1 text-sm text-slate-500">Fill in your details — we'll call you back to confirm, or send it straight to WhatsApp.</p>
            <div className="mt-6"><EnquiryForm mode="delivery" testid="delivery" /></div>
          </div>
        </div>
      </section>
    </>
  );
}
