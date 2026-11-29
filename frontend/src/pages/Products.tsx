import { useMemo, useState, type FormEvent } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { PackageSearch, Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard, ProductCardSkeleton } from "@/components/site/ProductCard";
import { PageHero } from "@/components/site/Section";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { iconFor, img } from "@/lib/constants";
import { useCategories, useProducts, useSettings } from "@/lib/queries";
import { useSeo } from "@/lib/seo";
import { GENERAL_MESSAGE, waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const SEO: Record<string, { title: string; description: string }> = {
  "allopathic-medicines": { title: "Allopathic Medicines in Unnao", description: "Buy genuine allopathic medicines in Unnao — fever, BP, diabetes, antibiotics and more. Enquire on WhatsApp at Kumar Medical Store, Jawahar Nagar." },
  "ayurvedic-medicines": { title: "Ayurvedic Medicines in Unnao", description: "Dabur, Himalaya, Baidyanath, Zandu and Patanjali Ayurvedic medicines at Kumar Medical Store, Unnao. Genuine stock, WhatsApp enquiry." },
  "veterinary-medicines": { title: "Veterinary Medicines in Unnao", description: "Veterinary medicines in Unnao for cattle, poultry and pets — dewormers, calcium and feed supplements at Kumar Medical Store." },
  "surgical-products": { title: "Surgical Store in Unnao – Medical Equipment", description: "Surgical store in Unnao: BP monitors, glucometers, nebulizers, thermometers and patient care products at Kumar Medical Store." },
  "healthcare-products": { title: "Healthcare & Personal Care Products in Unnao", description: "Nutrition, vitamins, baby care, skin care and antiseptics at Kumar Medical Store, Unnao. Home delivery available." },
  "medical-consumables": { title: "Medical Consumables in Unnao", description: "Syringes, gloves, masks, cotton, tapes and sanitizers for homes and clinics — Kumar Medical Store, Unnao." },
};

type RxType = "" | "rx" | "otc";
const TYPE_LABELS: Record<string, string> = { all: "All products", otc: "OTC only", rx: "Prescription (Rx)" };
const SORT_LABELS: Record<string, string> = { name: "Name (A–Z)", newest: "Newest first" };

export default function Products() {
  const { slug = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const s = useSettings();
  const { categories } = useCategories();
  const category = categories.find((c) => c.slug === slug);

  const q = params.get("q") ?? "";
  const sub = params.get("sub") ?? "";
  const type = (params.get("type") ?? "") as RxType;
  const inStock = params.get("stock") === "1";
  const sort = (params.get("sort") ?? "name") as "name" | "newest";
  const [draft, setDraft] = useState(q);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const { data, isLoading, isError } = useProducts({
    q, category: slug, subcategory: sub, type, in_stock: inStock || undefined, sort,
  });

  const seo = slug ? SEO[slug] ?? { title: category?.name ?? "Products", description: category?.description ?? "" } : {
    title: "All Products – Online Medicine Enquiry in Unnao",
    description: "Search medicines by brand or generic name. Allopathic, Ayurvedic, veterinary, surgical and healthcare products at Kumar Medical Store, Unnao. Online medicine enquiry on WhatsApp.",
  };
  useSeo(seo);

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    update({ q: draft.trim() });
  };

  const subcats = useMemo(() => category?.subcategories ?? [], [category]);
  const products = isError ? [] : (data ?? []);
  const hasFilters = !!(q || sub || type || inStock);

  return (
    <>
      <PageHero
        eyebrow={slug ? "Category" : "Product catalogue"}
        title={category?.name ?? (slug ? "Category" : "All Products")}
        subtitle={category?.description ?? "Search by brand or generic name, filter by category and enquire instantly on WhatsApp. Prescription medicines are supplied only after pharmacist verification."}
        image={category?.image ?? img("photo-1642055514517-7b52288890ec")}
      >
        {category?.hindi_name && <p className="mt-3 text-sm font-medium text-emerald-300">{category.hindi_name}</p>}
      </PageHero>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          {/* Sidebar */}
          <aside className={cn("space-y-6 lg:block", filtersOpen ? "block" : "hidden")} data-testid="catalogue-filters">
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">Categories</p>
              <nav className="space-y-1">
                <Link to={`/products${q ? `?q=${encodeURIComponent(q)}` : ""}`} className={cn("flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors", !slug ? "bg-brand-soft text-brand" : "text-slate-700 hover:bg-slate-50")} data-testid="filter-category-all">
                  All Products
                </Link>
                {categories.map((c) => {
                  const Icon = iconFor(c.icon);
                  return (
                    <Link key={c.slug} to={`/category/${c.slug}`} className={cn("flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors", slug === c.slug ? "bg-brand-soft font-semibold text-brand" : "text-slate-700 hover:bg-slate-50")} data-testid={`filter-category-${c.slug}`}>
                      <Icon className="size-4 shrink-0" /> <span className="flex-1">{c.short_name || c.name}</span>
                      {c.product_count > 0 && <span className="text-xs text-slate-400">{c.product_count}</span>}
                    </Link>
                  );
                })}
              </nav>
            </div>
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">Medicine type</p>
              <Select value={type || "all"} onValueChange={(v: string) => update({ type: v === "all" ? "" : v })}>
                <SelectTrigger className="w-full" data-testid="filter-type-select"><SelectValue>{(v) => TYPE_LABELS[v as string]}</SelectValue></SelectTrigger>
                <SelectContent>
                  {Object.entries(TYPE_LABELS).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700">
              <Checkbox checked={inStock} onCheckedChange={(c) => update({ stock: c ? "1" : "" })} data-testid="filter-in-stock-checkbox" /> In stock only
            </label>
            <div className="rounded-2xl bg-navy p-5 text-white">
              <p className="font-heading font-bold">Can't find a medicine?</p>
              <p className="mt-1 text-sm text-slate-300">Ask us — we can usually arrange it within a day.</p>
              <a href={waLink(s.whatsapp, GENERAL_MESSAGE)} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-whatsapp py-2.5 text-sm font-semibold" data-testid="catalogue-sidebar-whatsapp">
                <WhatsAppIcon className="size-4" /> Ask on WhatsApp
              </a>
            </div>
          </aside>

          {/* Results */}
          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <form onSubmit={submitSearch} className="relative flex-1" data-testid="catalogue-search-form">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Search by brand or generic name (e.g. Dolo, Paracetamol)" className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-4 text-sm outline-none transition-[border-color,box-shadow] focus:border-brand-bright focus:ring-4 focus:ring-sky-100" data-testid="catalogue-search-input" />
              </form>
              <div className="flex gap-2">
                <button onClick={() => setFiltersOpen((o) => !o)} className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-navy lg:hidden" data-testid="catalogue-toggle-filters">
                  <SlidersHorizontal className="size-4" /> Filters
                </button>
                <Select value={sort} onValueChange={(v: string) => update({ sort: v === "name" ? "" : v })}>
                  <SelectTrigger className="h-11 min-w-40" data-testid="catalogue-sort-select"><SelectValue>{(v) => SORT_LABELS[v as string]}</SelectValue></SelectTrigger>
                  <SelectContent>
                    {Object.entries(SORT_LABELS).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {subcats.length > 0 && (
              <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1" data-testid="subcategory-chips">
                {["", ...subcats].map((sc) => (
                  <button key={sc || "all"} onClick={() => update({ sub: sc })} className={cn("shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors", sub === sc ? "border-brand bg-brand text-white" : "border-slate-200 text-slate-600 hover:border-sky-300 hover:text-brand")} data-testid={`subcategory-chip-${sc || "all"}`}>
                    {sc || "All"}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <span data-testid="catalogue-result-count">{isLoading ? "Loading products…" : `${products.length} product${products.length === 1 ? "" : "s"}`}</span>
              {q && <span className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">“{q}” <button onClick={() => { setDraft(""); update({ q: "" }); }} aria-label="Clear search" data-testid="catalogue-clear-search"><X className="size-3" /></button></span>}
              {hasFilters && <button onClick={() => { setDraft(""); setParams({}, { replace: true }); }} className="text-xs font-semibold text-brand hover:underline" data-testid="catalogue-clear-filters">Clear all</button>}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3" data-testid="catalogue-grid">
              {isLoading && Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)}
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>

            {!isLoading && products.length === 0 && (
              <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-slate-300 px-6 py-16 text-center" data-testid="catalogue-empty-state">
                <PackageSearch className="size-10 text-slate-300" />
                <p className="mt-4 font-heading text-lg font-bold text-navy">{isError ? "Catalogue is temporarily unavailable" : "No products match your search"}</p>
                <p className="mt-1 max-w-md text-sm text-slate-500">We stock many more items than listed here. Send us the medicine name on WhatsApp and we'll confirm availability.</p>
                <a href={waLink(s.whatsapp, q ? `Hello Kumar Medical Store, do you have "${q}" available?` : GENERAL_MESSAGE)} target="_blank" rel="noopener noreferrer" className="mt-5 flex items-center gap-2 rounded-xl bg-whatsapp px-5 py-2.5 text-sm font-semibold text-white" data-testid="catalogue-empty-whatsapp">
                  <WhatsAppIcon className="size-4" /> Ask about {q ? `“${q}”` : "a medicine"}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
