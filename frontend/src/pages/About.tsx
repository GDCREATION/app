import { Award, BadgeCheck, GraduationCap, HeartHandshake, ShieldCheck, Stethoscope, Users } from "lucide-react";
import { PageHero, Reveal, SectionHeading } from "@/components/site/Section";
import { img } from "@/lib/constants";
import { useSettings } from "@/lib/queries";
import { useSeo } from "@/lib/seo";

const TIMELINE = [
  { era: "The beginning", text: "Kumar Medical Store opens its doors in Unnao with a simple promise — genuine medicines and honest advice for every family." },
  { era: "Growing with Unnao", text: "The store expands into Ayurvedic and veterinary medicines, serving farmers, households and clinics across the district." },
  { era: "Modern pharmacy", text: "Surgical equipment, medical consumables and healthcare products join the range, with a registered pharmacist overseeing every prescription." },
  { era: "Today", text: "40+ years on, we combine the warmth of a neighbourhood chemist with WhatsApp ordering and home delivery across Unnao." },
];

export default function About() {
  const s = useSettings();
  useSeo({ title: "About Us – 40+ Years of Trusted Pharmacy Service in Unnao", description: "Learn about Kumar Medical Store, Jawahar Nagar, Unnao — a licensed pharmacy serving families for over 40 years with registered pharmacist Ashutosh Jaiswal." });

  return (
    <>
      <PageHero eyebrow="About Kumar Medical Store" title="Four decades of caring for Unnao's health" subtitle={`For more than ${s.years_of_service} years, families in Unnao have trusted us for genuine medicines, careful dispensing and advice they can rely on.`} image={img("photo-1580281657529-557a6abb6387")} />

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
        <Reveal>
          <SectionHeading eyebrow="Our story" title="A family pharmacy, built on trust" />
          <div className="mt-6 space-y-4 leading-relaxed text-slate-600">
            <p>What began as a small neighbourhood chemist in Jawahar Nagar has grown into one of Unnao's most trusted pharmacies. Generations of customers have walked through our doors — and many of them now send their children and grandchildren to us.</p>
            <p>We stock a complete range of allopathic, Ayurvedic and veterinary medicines, surgical products and medical equipment, healthcare and personal care products, and medical consumables — all sourced from authorised distributors and billed with GST.</p>
            <p>Every prescription medicine is dispensed only after verification by our registered pharmacist, in line with the Drugs &amp; Cosmetics Act and pharmacy regulations in India.</p>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-4">
            {[[Award, `${s.years_of_service} years`, "of service"], [Users, "Generations", "of families"], [ShieldCheck, "100%", "genuine stock"]].map(([Icon, a, b], i) => {
              const I = Icon as typeof Award;
              return (
                <div key={i} className="rounded-2xl border border-slate-200 p-4">
                  <I className="size-5 text-brand" />
                  <p className="mt-3 font-heading text-lg font-extrabold text-navy">{a as string}</p>
                  <p className="text-xs text-slate-500">{b as string}</p>
                </div>
              );
            })}
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <ol className="relative space-y-8 border-l-2 border-sky-100 pl-8" data-testid="about-timeline">
            {TIMELINE.map((t, i) => (
              <li key={t.era} className="relative">
                <span className="absolute -left-[41px] top-0.5 grid size-5 place-items-center rounded-full bg-white ring-4 ring-sky-100"><span className="size-2.5 rounded-full bg-brand" /></span>
                <p className="text-xs font-bold uppercase tracking-widest text-herbal">0{i + 1} · {t.era}</p>
                <p className="mt-2 leading-relaxed text-slate-600">{t.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <section className="bg-slate-50/80 py-20">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
          <Reveal className="lg:col-span-2">
            <div className="flex h-full flex-col gap-6 rounded-3xl bg-navy p-8 text-white sm:flex-row sm:items-center sm:p-10" data-testid="about-pharmacist-card">
              {s.pharmacist_photo ? (
                <img src={s.pharmacist_photo} alt={`Registered pharmacist ${s.pharmacist_name}`} className="size-32 shrink-0 rounded-3xl object-cover object-top ring-4 ring-white/10 sm:size-40" data-testid="about-pharmacist-photo" />
              ) : (
                <span className="grid size-24 shrink-0 place-items-center rounded-3xl bg-gradient-to-br from-brand-bright to-herbal-bright"><Stethoscope className="size-10" /></span>
              )}
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">Registered Pharmacist</p>
                <h2 className="mt-2 text-3xl font-extrabold">{s.pharmacist_name}</h2>
                <p className="mt-2 flex items-center gap-2 text-slate-300"><GraduationCap className="size-4" /> {s.pharmacist_qualification}</p>
                <p className="mt-1 flex items-center gap-2 text-slate-300"><BadgeCheck className="size-4" /> Registration No: {s.pharmacist_reg}</p>
                <p className="mt-4 max-w-lg text-sm text-slate-400">Personally verifies prescriptions, checks batch and expiry, and counsels customers on correct dosage and use.</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="h-full rounded-3xl border border-slate-200 bg-white p-8" data-testid="about-licences-card">
              <ShieldCheck className="size-8 text-herbal" />
              <h3 className="mt-4 font-heading text-xl font-bold text-navy">Licences & registration</h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div><dt className="text-xs text-slate-500">Drug Licence No.</dt><dd className="font-semibold text-navy">{s.drug_licenses.join(", ")}</dd></div>
                <div><dt className="text-xs text-slate-500">GSTIN</dt><dd className="font-semibold text-navy">{s.gst}</dd></div>
                <div><dt className="text-xs text-slate-500">Address</dt><dd className="font-semibold text-navy">{s.address}</dd></div>
              </dl>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Our values" title="What we stand for" align="center" />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            [BadgeCheck, "Genuine, always", "Only authorised sources, proper storage and GST invoices — no compromises."],
            [HeartHandshake, "Care that's personal", "We know many customers by name, and we take time to explain every medicine."],
            [ShieldCheck, "Responsible dispensing", "Prescription medicines only against valid prescriptions, verified by our pharmacist."],
          ].map(([Icon, t, d], i) => {
            const I = Icon as typeof Award;
            return (
              <Reveal key={i} delay={i * 0.06}>
                <div className="h-full rounded-2xl border border-slate-200 p-7">
                  <span className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand"><I className="size-6" /></span>
                  <h3 className="mt-4 font-heading text-lg font-bold text-navy">{t as string}</h3>
                  <p className="mt-2 text-sm text-slate-600">{d as string}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>
    </>
  );
}
