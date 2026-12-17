import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowRight, Award, BadgeCheck, Bike, ClipboardList, Clock, HeartHandshake, MapPin, MessageCircle, Phone, Quote,
  ShieldCheck, Star, Stethoscope, Truck, Boxes, Navigation,
} from "lucide-react";
import { ProductCard, ProductCardSkeleton } from "@/components/site/ProductCard";
import { Reveal, SectionHeading } from "@/components/site/Section";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { iconFor, img, mapsEmbed, mapsLink, prettyPhone, telHref } from "@/lib/constants";
import { useCategories, useProducts, useSettings } from "@/lib/queries";
import { useSeo } from "@/lib/seo";
import { DELIVERY_MESSAGE, GENERAL_MESSAGE, waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const WHY = [
  { icon: Award, title: "40+ Years of Experience", text: "Four decades of serving Unnao families with care, consistency and trust." },
  { icon: ShieldCheck, title: "Trusted Pharmaceutical Service", text: "Licensed pharmacy with a registered pharmacist verifying every prescription." },
  { icon: Boxes, title: "Wide Range of Medicines", text: "Allopathic, Ayurvedic, veterinary, surgical and healthcare — under one roof." },
  { icon: BadgeCheck, title: "Genuine Healthcare Products", text: "Sourced only from authorised distributors, with proper GST billing." },
  { icon: Truck, title: "Convenient Home Delivery in Unnao", text: "Order on WhatsApp or call — we deliver medicines to your doorstep." },
];

const STEPS = [
  { icon: ClipboardList, title: "Choose or share", text: "Add OTC products to your enquiry cart, or keep your prescription ready." },
  { icon: MessageCircle, title: "Send on WhatsApp", text: "Tap “Order on WhatsApp” — your list and details are pre-filled for you." },
  { icon: Stethoscope, title: "Pharmacist confirms", text: "We verify prescriptions, check stock and confirm the price with you." },
  { icon: Bike, title: "Pickup or delivery", text: "Collect from the store or get it delivered at home. Pay by cash or UPI." },
];

export default function Home() {
  const s = useSettings();
  const { categories } = useCategories();
  const featured = useProducts({ featured: true, limit: 8 });
  const popular = useProducts({ popular: true, limit: 12 });
  useSeo({
    title: "Kumar Medical Store – Trusted Medical Store & Pharmacy in Unnao | 40+ Years",
    description: "Medical store in Unnao for 40+ years: allopathic, Ayurvedic & veterinary medicines, surgical products and healthcare essentials. Online medicine enquiry, WhatsApp ordering and home delivery in Unnao.",
  });

  const banners = s.banners.filter((b) => b.active);
  const testimonials = s.testimonials;

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sky-50/70 via-white to-white" data-testid="home-hero">
        <div className="absolute -left-32 top-10 size-[420px] rounded-full bg-sky-200/40 blur-3xl" />
        <div className="absolute -right-20 bottom-0 size-[380px] rounded-full bg-emerald-200/40 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 md:pt-16 lg:grid-cols-12 lg:px-8 lg:pb-24">
          <motion.div className="lg:col-span-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900" data-testid="hero-years-badge">
              <Award className="size-3.5" /> Serving Unnao for {s.years_of_service} years · Licensed Pharmacy
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] text-navy sm:text-5xl lg:text-[56px]" data-testid="hero-headline">
              {s.hero_headline}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600" data-testid="hero-subheadline">{s.hero_subheadline}</p>
            <div className="mt-8 flex flex-wrap gap-3 [&>*]:px-5 xl:[&>*]:px-6 max-sm:[&>*]:w-full max-sm:[&>*]:justify-center">
              <Link to="/products" className="group flex items-center gap-2 rounded-xl bg-brand px-6 py-3.5 font-semibold text-white shadow-lg shadow-sky-700/20 transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-navy" data-testid="hero-explore-products-button">
                Explore Products <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a href={waLink(s.whatsapp, GENERAL_MESSAGE)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl bg-whatsapp px-6 py-3.5 font-semibold text-white shadow-lg shadow-emerald-600/20 transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-whatsapp-dark" data-testid="hero-order-whatsapp-button">
                <WhatsAppIcon className="size-5" /> Order on WhatsApp
              </a>
              <Link to="/contact" className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 font-semibold text-navy transition-[border-color,background-color] hover:border-brand-bright hover:bg-sky-50" data-testid="hero-contact-button">
                <Phone className="size-4" /> Contact Us
              </Link>
            </div>
            <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-slate-200 pt-6">
              {[["40+", "Years of trust"], ["6", "Product categories"], ["7 days", "Open every week"]].map(([n, l]) => (
                <div key={l}>
                  <p className="font-heading text-2xl font-extrabold text-navy">{n}</p>
                  <p className="text-xs font-medium text-slate-500">{l}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div className="relative lg:col-span-6" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.1 }}>
            <div className="relative overflow-hidden rounded-[2rem] shadow-2xl shadow-sky-900/15 ring-1 ring-slate-900/5">
              <img src={s.hero_image} alt={`${s.pharmacist_name}, registered pharmacist at Kumar Medical Store, Unnao`} className="aspect-[4/3] w-full object-cover object-[center_22%] sm:aspect-[5/4]" fetchPriority="high" data-testid="hero-image" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/40 via-transparent to-transparent" />
            </div>
            <div className="absolute -left-4 bottom-8 max-w-[260px] animate-float-slow rounded-2xl border border-white/60 bg-white/85 p-3 shadow-xl backdrop-blur-xl sm:-left-8" data-testid="hero-pharmacist-card">
              <div className="flex items-center gap-3">
                {s.pharmacist_photo ? (
                  <img src={s.pharmacist_photo} alt={`Pharmacist ${s.pharmacist_name}`} className="size-14 shrink-0 rounded-xl object-cover object-top ring-2 ring-white" data-testid="hero-pharmacist-photo" />
                ) : (
                  <span className="grid size-10 place-items-center rounded-xl bg-herbal-soft text-herbal"><Stethoscope className="size-5" /></span>
                )}
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Registered Pharmacist</p>
                  <p className="font-heading text-sm font-bold text-navy">{s.pharmacist_name}</p>
                </div>
              </div>
              <p className="mt-2 text-[11px] text-slate-500">{s.pharmacist_qualification}</p>
            </div>
            <div className="absolute -right-2 top-6 rounded-2xl border border-white/60 bg-white/85 px-4 py-3 shadow-xl backdrop-blur-xl sm:-right-6">
              <p className="flex items-center gap-1.5 text-xs font-bold text-herbal"><ShieldCheck className="size-4" /> 100% Genuine</p>
              <p className="mt-0.5 text-[11px] text-slate-500">DL {s.drug_licenses[0]}</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* NOTICE TICKER */}
      {s.notice && (
        <div className="overflow-hidden bg-navy py-3 text-sm text-slate-200" data-testid="home-notice-ticker">
          <div className="flex w-max animate-marquee gap-12 whitespace-nowrap">
            {[0, 1].map((k) => (
              <span key={k} className="flex gap-12">
                {s.notice.split("·").map((t) => (
                  <span key={t} className="flex items-center gap-3"><span className="size-1.5 rounded-full bg-emerald-400" /> {t.trim()}</span>
                ))}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8" data-testid="home-categories">
        <Reveal>
          <SectionHeading eyebrow="Shop by category" title="Everything your family's health needs" subtitle="From everyday medicines to surgical equipment and veterinary care — browse our six specialised departments."
            action={<Link to="/products" className="flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-navy" data-testid="categories-view-all">View all products <ArrowRight className="size-4" /></Link>} />
        </Reveal>
        <div className="mt-10 grid auto-rows-[220px] gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c, i) => {
            const Icon = iconFor(c.icon);
            return (
              <Reveal key={c.slug} delay={i * 0.05} className={cn(i === 0 && "sm:col-span-2 lg:row-span-2", i === 3 && "lg:col-span-2")}>
                <Link to={`/category/${c.slug}`} className="group relative block h-full overflow-hidden rounded-3xl" data-testid={`home-category-card-${c.slug}`}>
                  <img src={c.image} alt={c.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/55 to-navy/5" />
                  <div className="relative flex h-full flex-col justify-end p-6">
                    <span className="mb-auto grid size-11 place-items-center rounded-xl bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-md"><Icon className="size-5" /></span>
                    <p className="text-xs font-medium text-emerald-300">{c.hindi_name}</p>
                    <h3 className={cn("mt-1 font-heading font-bold text-white", i === 0 ? "text-2xl sm:text-3xl" : "text-lg")}>{c.name}</h3>
                    {i === 0 && <p className="mt-2 max-w-md text-sm text-slate-200">{c.description}</p>}
                    <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-white/90">
                      {c.product_count > 0 ? `${c.product_count} products` : "Explore"} <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                    </p>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* FEATURED */}
      <section className="bg-slate-50/80 py-20" data-testid="home-featured-products">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading eyebrow="Featured" title="Featured healthcare products" subtitle="Hand-picked essentials our customers trust most."
              action={<Link to="/products" className="flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-navy" data-testid="featured-view-all">Browse catalogue <ArrowRight className="size-4" /></Link>} />
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {featured.isLoading && Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            {!featured.isError && featured.data?.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
          {featured.isError && <p className="mt-6 text-sm text-slate-500">Products will appear here shortly. You can also <a className="font-semibold text-brand" href={waLink(s.whatsapp, GENERAL_MESSAGE)}>ask us on WhatsApp</a>.</p>}
        </div>
      </section>

      {/* BANNERS */}
      {banners.length > 0 && (
        <section className="mx-auto grid max-w-7xl gap-5 px-4 py-16 sm:px-6 md:grid-cols-2 lg:px-8" data-testid="home-banners">
          {banners.map((b, i) => (
            <Reveal key={b.id} delay={i * 0.08}>
              <div className="group relative h-64 overflow-hidden rounded-3xl" data-testid={`home-banner-${i}`}>
                {b.image && <img src={b.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />}
                <div className={cn("absolute inset-0", i % 2 === 0 ? "bg-gradient-to-r from-brand via-brand/85 to-transparent" : "bg-gradient-to-r from-herbal via-herbal/85 to-transparent")} />
                <div className="relative flex h-full max-w-sm flex-col justify-center p-8">
                  <h3 className="font-heading text-2xl font-extrabold text-white">{b.title}</h3>
                  {b.subtitle && <p className="mt-2 text-sm text-white/85">{b.subtitle}</p>}
                  {b.cta_label && b.cta_link && (
                    <Link to={b.cta_link} className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-navy transition-transform hover:-translate-y-0.5" data-testid={`home-banner-cta-${i}`}>
                      {b.cta_label} <ArrowRight className="size-4" />
                    </Link>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </section>
      )}

      {/* POPULAR */}
      <section className="py-16" data-testid="home-popular-products">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal><SectionHeading eyebrow="Popular in Unnao" title="Most enquired products" /></Reveal>
        </div>
        <div className="no-scrollbar mx-auto mt-8 flex max-w-7xl snap-x gap-4 overflow-x-auto px-4 pb-4 sm:px-6 lg:px-8">
          {popular.isLoading && Array.from({ length: 4 }).map((_, i) => <div key={i} className="w-64 shrink-0"><ProductCardSkeleton /></div>)}
          {!popular.isError && popular.data?.map((p) => (
            <div key={p.id} className="w-[220px] shrink-0 snap-start sm:w-64"><ProductCard product={p} /></div>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8" data-testid="home-why-choose">
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <SectionHeading eyebrow="Why Kumar Medical Store" title="Why choose Kumar Medical Store?" subtitle="A neighbourhood pharmacy with the standards of an established healthcare brand." />
            <div className="relative mt-8 overflow-hidden rounded-3xl">
              <img src={img("photo-1642055514517-7b52288890ec")} alt="Well-stocked medicine shelves" loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-white/90 p-4 backdrop-blur-xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Licensed & Registered</p>
                <p className="mt-1 text-sm font-semibold text-navy">DL: {s.drug_licenses.join(", ")} · GSTIN {s.gst}</p>
              </div>
            </div>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7 lg:pt-24">
            {WHY.map((w, i) => (
              <Reveal key={w.title} delay={i * 0.06} className={cn(i === 4 && "sm:col-span-2")}>
                <div className="group h-full rounded-2xl border border-slate-200 bg-white p-6 transition-[border-color,box-shadow,transform] hover:-translate-y-1 hover:border-sky-200 hover:shadow-lg hover:shadow-sky-900/5" data-testid={`why-item-${i}`}>
                  <span className={cn("grid size-12 place-items-center rounded-xl", i % 2 === 0 ? "bg-brand-soft text-brand" : "bg-herbal-soft text-herbal")}><w.icon className="size-6" /></span>
                  <h3 className="mt-4 font-heading text-lg font-bold text-navy">{w.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{w.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* HOME DELIVERY */}
      <section className="px-4 sm:px-6 lg:px-8" data-testid="home-delivery-section">
        <Reveal className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand via-[#075985] to-herbal p-8 sm:p-12 lg:p-16">
          <div className="absolute -right-16 -top-16 size-72 rounded-full bg-white/10 blur-2xl" />
          <div className="relative grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-200">Home Delivery in Unnao</p>
              <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">Medicines Delivered to Your Doorstep</h2>
              <p className="mt-4 max-w-lg text-white/85">Customers across Unnao can contact us for convenient medicine home delivery. Send your list or prescription on WhatsApp and we'll take care of the rest.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href={waLink(s.whatsapp, DELIVERY_MESSAGE)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-navy transition-transform hover:-translate-y-0.5" data-testid="home-delivery-whatsapp-button">
                  <WhatsAppIcon className="size-5 text-whatsapp-dark" /> Order on WhatsApp
                </a>
                <a href={telHref(s.phones[0] ?? "")} className="flex items-center gap-2 rounded-xl border border-white/30 px-5 py-3 font-semibold text-white transition-colors hover:bg-white/10" data-testid="home-delivery-call-button">
                  <Phone className="size-4" /> {prettyPhone(s.phones[0] ?? "")}
                </a>
                <Link to="/home-delivery" className="flex items-center gap-1.5 px-2 py-3 text-sm font-semibold text-white/90 hover:text-white" data-testid="home-delivery-learn-more">Learn more <ArrowRight className="size-4" /></Link>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {s.delivery_areas.map((a) => (
                <span key={a} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-sm font-medium text-white ring-1 ring-white/20 backdrop-blur"><MapPin className="size-3.5" /> {a}</span>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* HOW TO ORDER */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8" data-testid="home-how-to-order">
        <Reveal><SectionHeading eyebrow="Simple process" title="How to order" subtitle="Four easy steps — no app download needed." /></Reveal>
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((st, i) => (
            <Reveal key={st.title} delay={i * 0.07}>
              <li className="relative h-full rounded-2xl border border-slate-200 bg-white p-6" data-testid={`how-step-${i + 1}`}>
                <span className="absolute right-5 top-4 font-heading text-5xl font-extrabold text-slate-100">{String(i + 1).padStart(2, "0")}</span>
                <span className="relative grid size-12 place-items-center rounded-xl bg-navy text-white"><st.icon className="size-5" /></span>
                <h3 className="relative mt-5 font-heading text-lg font-bold text-navy">{st.title}</h3>
                <p className="relative mt-1.5 text-sm text-slate-600">{st.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="bg-slate-50/80 py-20" data-testid="home-testimonials">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal><SectionHeading eyebrow="Testimonials" title="Trusted by generations in Unnao" /></Reveal>
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {testimonials.map((t, i) => (
                <Reveal key={t.id} delay={i * 0.06} className={cn(i % 2 === 1 && "lg:translate-y-8")}>
                  <figure className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" data-testid={`testimonial-${i}`}>
                    <Quote className="size-7 text-sky-200" />
                    <div className="mt-3 flex gap-0.5">{Array.from({ length: t.rating }).map((_, k) => <Star key={k} className="size-4 fill-amber-400 text-amber-400" />)}</div>
                    <blockquote className="mt-3 text-sm leading-relaxed text-slate-700">“{t.text}”</blockquote>
                    <figcaption className="mt-5 border-t border-slate-100 pt-4">
                      <p className="font-heading text-sm font-bold text-navy">{t.name}</p>
                      <p className="text-xs text-slate-500">{t.location}</p>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* LOCATION */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8" data-testid="home-location">
        <Reveal><SectionHeading eyebrow="Visit our store" title="Find us in Jawahar Nagar, Unnao" /></Reveal>
        <div className="mt-10 grid gap-5 lg:grid-cols-5">
          <div className="overflow-hidden rounded-3xl border border-slate-200 lg:col-span-3">
            <iframe title="Kumar Medical Store location on Google Maps" src={mapsEmbed(s.map_query)} className="h-[360px] w-full lg:h-full lg:min-h-[420px]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" data-testid="home-google-map" />
          </div>
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-3xl bg-navy p-7 text-white">
              <h3 className="font-heading text-xl font-bold">{s.store_name}</h3>
              <p className="mt-3 flex gap-2.5 text-sm text-slate-300"><MapPin className="mt-0.5 size-4 shrink-0 text-sky-300" /> {s.address}</p>
              <p className="mt-3 flex gap-2.5 text-sm text-slate-300"><Clock className="mt-0.5 size-4 shrink-0 text-sky-300" /> {s.hours}</p>
              <a href={mapsLink(s.map_query)} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/20 transition-colors hover:bg-white/20" data-testid="home-directions-button">
                <Navigation className="size-4" /> Get Directions
              </a>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {s.phones.map((p) => (
                <a key={p} href={telHref(p)} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4 transition-colors hover:border-sky-300 hover:bg-sky-50" data-testid={`home-call-${p}`}>
                  <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand"><Phone className="size-4" /></span>
                  <span><span className="block text-xs text-slate-500">Call us</span><span className="font-semibold text-navy">{prettyPhone(p)}</span></span>
                </a>
              ))}
              <a href={waLink(s.whatsapp, GENERAL_MESSAGE)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 transition-colors hover:bg-emerald-100" data-testid="home-location-whatsapp">
                <span className="grid size-10 place-items-center rounded-xl bg-whatsapp text-white"><WhatsAppIcon className="size-4" /></span>
                <span><span className="block text-xs text-slate-500">WhatsApp orders</span><span className="font-semibold text-navy">{prettyPhone(s.whatsapp)}</span></span>
              </a>
            </div>
            <p className="flex items-center gap-2 px-1 text-xs text-slate-500"><HeartHandshake className="size-4 text-herbal" /> Pharmacist {s.pharmacist_name} · Reg. {s.pharmacist_reg}</p>
          </div>
        </div>
      </section>
    </>
  );
}
