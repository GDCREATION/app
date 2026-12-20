import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, ChevronRight, FileText, Minus, PackageX, Phone, Plus, ShieldAlert, ShoppingBag, Truck } from "lucide-react";
import { ProductCard, RxBadge, useAddToCart } from "@/components/site/ProductCard";
import { RxDialog } from "@/components/site/RxDialog";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { apiGet } from "@/lib/api";
import { PRODUCT_PLACEHOLDER, formatINR, prettyPhone, telHref } from "@/lib/constants";
import { useCategories, useProducts, useSettings } from "@/lib/queries";
import { useSeo } from "@/lib/seo";
import type { Product } from "@/lib/types";
import { availabilityMessage, waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export default function ProductDetail() {
  const { slug = "" } = useParams();
  const s = useSettings();
  const { categories } = useCategories();
  const { data: p, isLoading, isError } = useQuery({ queryKey: ["product", slug], queryFn: () => apiGet<Product>(`/products/${slug}`) });
  const related = useProducts({ category: p?.category_slug, limit: 5 }, !!p);
  const add = useAddToCart();
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);
  const [rxOpen, setRxOpen] = useState(false);

  useSeo({
    title: p ? `${p.name}${p.generic_name ? ` (${p.generic_name})` : ""} – Available in Unnao` : "Product",
    description: p ? `${p.name} by ${p.manufacturer}. ${p.description} Enquire at Kumar Medical Store, Unnao.`.slice(0, 160) : "Product details at Kumar Medical Store, Unnao.",
  });

  if (isLoading) {
    return (
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="aspect-square animate-pulse rounded-3xl bg-slate-100" />
        <div className="space-y-4"><div className="h-8 w-2/3 animate-pulse rounded bg-slate-100" /><div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" /><div className="h-32 animate-pulse rounded bg-slate-100" /></div>
      </div>
    );
  }

  if (isError || !p) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center" data-testid="product-not-found">
        <PackageX className="size-12 text-slate-300" />
        <h1 className="mt-4 text-2xl font-extrabold text-navy">Product not found</h1>
        <p className="mt-2 text-slate-500">This product may have been removed, or the catalogue is temporarily unavailable. Ask us directly — we'll help.</p>
        <div className="mt-6 flex gap-3">
          <Link to="/products" className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white" data-testid="product-not-found-browse">Browse products</Link>
          <a href={waLink(s.whatsapp, `Hello, I'm looking for a medicine (${slug.replace(/-/g, " ")}).`)} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-whatsapp px-5 py-2.5 text-sm font-semibold text-white">Ask on WhatsApp</a>
        </div>
      </div>
    );
  }

  const cat = categories.find((c) => c.slug === p.category_slug);
  const images = p.images.length ? p.images : [PRODUCT_PLACEHOLDER];

  return (
    <div className="bg-white">
      <div className="border-b border-slate-100 bg-slate-50/60">
        <nav className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-4 py-3 text-xs text-slate-500 sm:px-6 lg:px-8" aria-label="Breadcrumb" data-testid="product-breadcrumb">
          <Link to="/" className="hover:text-brand">Home</Link><ChevronRight className="size-3" />
          <Link to="/products" className="hover:text-brand">Products</Link><ChevronRight className="size-3" />
          {cat && (<><Link to={`/category/${cat.slug}`} className="whitespace-nowrap hover:text-brand">{cat.short_name || cat.name}</Link><ChevronRight className="size-3" /></>)}
          <span className="truncate font-medium text-slate-700">{p.name}</span>
        </nav>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:px-8">
        <div>
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
            <img src={images[active]} alt={`${p.name} – ${p.generic_name}`} className="aspect-square w-full object-cover" data-testid="product-main-image" />
            {!p.in_stock && <span className="absolute left-4 top-4 rounded-lg bg-slate-900/80 px-3 py-1 text-xs font-semibold text-white">Currently out of stock</span>}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {images.map((src, i) => (
                <button key={src + i} onClick={() => setActive(i)} className={cn("size-20 overflow-hidden rounded-xl border-2 transition-colors", i === active ? "border-brand" : "border-transparent")} data-testid={`product-thumb-${i}`}>
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <RxBadge rx={p.rx_required} />
            {p.subcategory && <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-brand">{p.subcategory}</span>}
            <span className={cn("rounded-md px-2 py-0.5 text-[11px] font-semibold", p.in_stock ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600")} data-testid="product-stock-status">{p.in_stock ? `${p.quantity} in stock` : "Out of stock"}</span>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold text-navy sm:text-4xl" data-testid="product-name">{p.name}</h1>
          {p.generic_name && <p className="mt-2 text-lg text-slate-600" data-testid="product-generic-name">{p.generic_name}</p>}
          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 p-5 text-sm">
            <div><dt className="text-xs text-slate-500">Manufacturer</dt><dd className="mt-0.5 font-semibold text-navy">{p.manufacturer || "—"}</dd></div>
            <div><dt className="text-xs text-slate-500">Pack size</dt><dd className="mt-0.5 font-semibold text-navy">{p.pack_size || "—"}</dd></div>
            <div><dt className="text-xs text-slate-500">Category</dt><dd className="mt-0.5 font-semibold text-navy">{cat?.name ?? p.category_slug}</dd></div>
            <div><dt className="text-xs text-slate-500">MRP</dt><dd className="mt-0.5 font-heading text-lg font-extrabold text-navy" data-testid="product-mrp">{p.mrp != null ? formatINR(p.mrp) : "Ask for price"}</dd></div>
          </dl>

          {p.rx_required ? (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50/60 p-5" data-testid="product-rx-notice">
              <p className="flex items-center gap-2 font-heading font-bold text-red-800"><ShieldAlert className="size-5" /> Prescription required</p>
              <p className="mt-1.5 text-sm text-red-900/80">This medicine is not sold online. Share a valid doctor's prescription on WhatsApp — our registered pharmacist will verify it before dispensing, as required by Indian pharmacy law.</p>
              <button onClick={() => setRxOpen(true)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-navy py-3.5 font-semibold text-white transition-colors hover:bg-brand" data-testid="product-rx-enquire-button">
                <FileText className="size-4" /> Enquire with Prescription
              </button>
              <RxDialog product={p} open={rxOpen} onOpenChange={setRxOpen} />
            </div>
          ) : (
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              {p.in_stock && (
                <>
                  <div className="flex h-12 items-center rounded-xl border border-slate-200">
                    <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-full w-11 place-items-center hover:bg-slate-50" aria-label="Decrease quantity" data-testid="product-qty-decrease"><Minus className="size-4" /></button>
                    <span className="w-10 text-center font-semibold" data-testid="product-qty-value">{qty}</span>
                    <button onClick={() => setQty((q) => Math.min(Math.max(1, Math.min(999, p.quantity)), q + 1))} className="grid h-full w-11 place-items-center hover:bg-slate-50" aria-label="Increase quantity" data-testid="product-qty-increase"><Plus className="size-4" /></button>
                  </div>
                  <button onClick={() => { add(p, qty); setQty(1); }} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand font-semibold text-white transition-colors hover:bg-navy" data-testid="product-add-to-cart-button">
                    <ShoppingBag className="size-4" /> Add to Enquiry Cart
                  </button>
                </>
              )}
            </div>
          )}

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <a href={waLink(s.whatsapp, availabilityMessage(p))} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-xl bg-whatsapp font-semibold text-white transition-colors hover:bg-whatsapp-dark" data-testid="product-ask-availability-button">
              <WhatsAppIcon className="size-4" /> Ask Availability
            </a>
            <a href={telHref(s.phones[0] ?? "")} className="flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 font-semibold text-navy transition-colors hover:bg-slate-50" data-testid="product-call-button">
              <Phone className="size-4" /> Call {prettyPhone(s.phones[0] ?? "")}
            </a>
          </div>

          <div className="mt-8 space-y-5">
            {p.description && <div><h2 className="font-heading text-lg font-bold text-navy">About this product</h2><p className="mt-2 leading-relaxed text-slate-600" data-testid="product-description">{p.description}</p></div>}
            {p.uses && <div><h2 className="font-heading text-lg font-bold text-navy">Commonly used for</h2><p className="mt-2 text-slate-600" data-testid="product-uses">{p.uses}</p></div>}
            <p className="rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-500">Information is for general awareness only and is not medical advice. Always use medicines as directed by your doctor or pharmacist.</p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
            <p className="flex items-center gap-2 rounded-xl border border-slate-200 p-3 font-medium text-slate-600"><BadgeCheck className="size-4 text-herbal" /> Genuine, GST-billed</p>
            <p className="flex items-center gap-2 rounded-xl border border-slate-200 p-3 font-medium text-slate-600"><Truck className="size-4 text-brand" /> Home delivery in Unnao</p>
          </div>
        </div>
      </div>

      {(related.data?.filter((r) => r.id !== p.id).length ?? 0) > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8" data-testid="related-products">
          <h2 className="text-2xl font-extrabold text-navy">More from {cat?.short_name || "this category"}</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.data!.filter((r) => r.id !== p.id).slice(0, 4).map((r) => <ProductCard key={r.id} product={r} />)}
          </div>
        </section>
      )}
    </div>
  );
}
