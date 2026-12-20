import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, FileText, Plus, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { RxDialog } from "@/components/site/RxDialog";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { useCart } from "@/lib/cart";
import { PRODUCT_PLACEHOLDER, formatINR } from "@/lib/constants";
import { useSettings } from "@/lib/queries";
import type { Product } from "@/lib/types";
import { availabilityMessage, waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export function RxBadge({ rx, className }: { rx: boolean; className?: string }) {
  return rx ? (
    <span className={cn("inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-700", className)} data-testid="rx-badge">
      <ShieldAlert className="size-3" /> Rx Required
    </span>
  ) : (
    <span className={cn("inline-flex items-center rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700", className)} data-testid="otc-badge">
      OTC
    </span>
  );
}

export function StockLabel({ product: p, className }: { product: Pick<Product, "in_stock" | "quantity" | "slug">; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[11px] font-semibold", p.in_stock ? "text-emerald-700" : "text-slate-500", className)} data-testid={`stock-label-${p.slug}`}>
      <span className={cn("size-1.5 rounded-full", p.in_stock ? "bg-emerald-500" : "bg-slate-400")} />
      {p.in_stock ? `${p.quantity} in stock` : "Out of stock"}
    </span>
  );
}

export function useAddToCart() {
  const cart = useCart();
  return (p: Product, quantity = 1) => {
    cart.add({ product_id: p.id, slug: p.slug, name: p.name, generic_name: p.generic_name, pack_size: p.pack_size, image: p.images[0] ?? "" }, quantity);
    toast.success(`${p.name} added to enquiry cart`, { action: { label: "View cart", onClick: () => cart.setOpen(true) } });
  };
}

export function ProductCard({ product: p, className }: { product: Product; className?: string }) {
  const s = useSettings();
  const cart = useCart();
  const add = useAddToCart();
  const [rxOpen, setRxOpen] = useState(false);
  const inCart = cart.has(p.id);

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-sky-300 hover:shadow-xl hover:shadow-sky-900/5",
        className,
      )}
      data-testid={`product-card-${p.slug}`}
    >
      <Link to={`/product/${p.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-slate-50" data-testid={`product-card-link-${p.slug}`}>
        <img src={p.images[0] || PRODUCT_PLACEHOLDER} alt={`${p.name} – ${p.generic_name}`} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <RxBadge rx={p.rx_required} className="bg-white/95 backdrop-blur" />
        </div>
        {!p.in_stock && (
          <span className="absolute right-3 top-3 rounded-md bg-slate-900/80 px-2 py-0.5 text-[11px] font-semibold text-white" data-testid="out-of-stock-badge">Out of stock</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{p.manufacturer}</p>
        <Link to={`/product/${p.slug}`} className="mt-1 font-heading text-[15px] font-bold leading-snug text-navy transition-colors hover:text-brand" data-testid={`product-card-name-${p.slug}`}>
          {p.name}
        </Link>
        <p className="mt-1 line-clamp-1 text-xs text-slate-500">{p.generic_name}</p>
        <StockLabel product={p} className="mt-2" />
        <div className="mt-2 flex items-end justify-between gap-2">
          <span className="text-xs text-slate-500">{p.pack_size}</span>
          {p.mrp != null && <span className="text-sm font-bold text-navy" data-testid={`product-card-mrp-${p.slug}`}>MRP {formatINR(p.mrp)}</span>}
        </div>
        <div className="mt-auto flex gap-2 pt-4">
          {p.rx_required ? (
            <button onClick={() => setRxOpen(true)} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 py-2.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100" data-testid={`product-card-rx-enquire-${p.slug}`}>
              <FileText className="size-3.5" /> Enquire with Prescription
            </button>
          ) : p.in_stock ? (
            <button onClick={() => add(p)} className={cn("flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition-colors", inCart ? "bg-herbal-soft text-herbal" : "bg-brand text-white hover:bg-navy")} data-testid={`product-card-add-${p.slug}`}>
              {inCart ? <Check className="size-3.5" /> : <Plus className="size-3.5" />} {inCart ? "Added · Add more" : "Add to Enquiry"}
            </button>
          ) : (
            <a href={waLink(s.whatsapp, availabilityMessage(p))} target="_blank" rel="noopener noreferrer" className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-navy hover:bg-slate-50" data-testid={`product-card-ask-availability-${p.slug}`}>
              Ask Availability
            </a>
          )}
          <a href={waLink(s.whatsapp, availabilityMessage(p))} target="_blank" rel="noopener noreferrer" aria-label={`Ask about ${p.name} on WhatsApp`} className="grid w-10 place-items-center rounded-xl bg-emerald-50 text-whatsapp-dark transition-colors hover:bg-whatsapp hover:text-white" data-testid={`product-card-whatsapp-${p.slug}`}>
            <WhatsAppIcon className="size-4" />
          </a>
        </div>
      </div>
      {p.rx_required && <RxDialog product={p} open={rxOpen} onOpenChange={setRxOpen} />}
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="aspect-[4/3] animate-pulse bg-slate-100" />
      <div className="space-y-2 p-4">
        <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
        <div className="mt-4 h-9 animate-pulse rounded-xl bg-slate-100" />
      </div>
    </div>
  );
}
