import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Boxes, CheckCircle2, Inbox, Layers, Loader2, PackageCheck, PackageX, ShieldAlert } from "lucide-react";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { KIND_LABELS, STATUS_LABELS, STATUS_STYLE } from "@/components/admin/EnquiriesAdmin";
import { QuantityCell } from "@/components/admin/ProductsAdmin";
import { PRODUCT_PLACEHOLDER } from "@/lib/constants";
import { apiGet } from "@/lib/api";
import type { AdminStats } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Overview({ go }: { go: (tab: string) => void }) {
  const { data, isLoading } = useQuery({ queryKey: ["admin", "stats"], queryFn: () => apiGet<AdminStats>("/admin/stats") });
  if (isLoading || !data) return <div className="flex justify-center p-10"><Loader2 className="size-5 animate-spin text-slate-400" /></div>;

  const kpis = [
    { label: "Total products", value: data.products, icon: Boxes, tone: "bg-brand-soft text-brand", tab: "products" },
    { label: "In stock", value: data.in_stock, icon: PackageCheck, tone: "bg-herbal-soft text-herbal", tab: "products" },
    { label: "Out of stock", value: data.out_of_stock, icon: PackageX, tone: "bg-slate-100 text-slate-600", tab: "products" },
    { label: "Rx products", value: data.rx_products, icon: ShieldAlert, tone: "bg-red-50 text-red-600", tab: "products" },
    { label: "Categories", value: data.categories, icon: Layers, tone: "bg-amber-50 text-amber-700", tab: "categories" },
    { label: "New enquiries", value: data.enquiries_new, icon: Inbox, tone: "bg-sky-50 text-sky-700", tab: "enquiries" },
    { label: "WhatsApp orders", value: data.whatsapp_orders, icon: WhatsAppIcon, tone: "bg-emerald-50 text-emerald-700", tab: "whatsapp" },
    { label: "All enquiries", value: data.enquiries_total, icon: Inbox, tone: "bg-slate-100 text-navy", tab: "enquiries" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <button key={k.label} onClick={() => go(k.tab)} className="rounded-2xl border border-slate-200 bg-white p-5 text-left transition-[border-color,box-shadow] hover:border-sky-300 hover:shadow-md" data-testid={`admin-kpi-${k.label.toLowerCase().replace(/\s+/g, "-")}`}>
            <span className={cn("grid size-10 place-items-center rounded-xl", k.tone)}><k.icon className="size-5" /></span>
            <p className="mt-4 font-heading text-3xl font-extrabold text-navy">{k.value}</p>
            <p className="text-xs font-medium text-slate-500">{k.label}</p>
          </button>
        ))}
      </div>
      <section className={cn("rounded-2xl border bg-white", data.low_stock_count > 0 ? "border-amber-200" : "border-slate-200")} data-testid="admin-low-stock-panel">
        <div className={cn("flex flex-wrap items-center justify-between gap-2 border-b px-5 py-4", data.low_stock_count > 0 ? "border-amber-100 bg-amber-50/60" : "border-slate-100")}>
          <h3 className="flex items-center gap-2 font-heading font-bold text-navy">
            {data.low_stock_count > 0 ? <AlertTriangle className="size-4 text-amber-600" /> : <CheckCircle2 className="size-4 text-herbal" />}
            Low stock — fewer than {data.low_stock_threshold} left
            <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", data.low_stock_count > 0 ? "bg-amber-500 text-white" : "bg-slate-100 text-slate-500")} data-testid="admin-low-stock-count">{data.low_stock_count}</span>
          </h3>
          <p className="text-xs text-slate-500">Type the new quantity after restocking and press Enter</p>
        </div>
        {data.low_stock_count === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500" data-testid="admin-low-stock-empty">All in-stock products have {data.low_stock_threshold} or more left.</p>
        ) : (
          <ul className="max-h-[420px] divide-y overflow-y-auto">
            {data.low_stock.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-5 py-3" data-testid={`admin-low-stock-row-${p.slug}`}>
                <img src={p.images[0] || PRODUCT_PLACEHOLDER} alt="" className="size-10 shrink-0 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-navy">{p.name}</p>
                  <p className="truncate text-xs text-slate-500">{p.product_code && <span className="mr-1.5 font-mono text-[10px]">{p.product_code}</span>}{p.manufacturer || p.generic_name}</p>
                </div>
                <span className="hidden rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800 sm:inline" data-testid={`admin-low-stock-left-${p.slug}`}>{p.quantity} left</span>
                <QuantityCell product={p} compact />
              </li>
            ))}
          </ul>
        )}
        {data.low_stock_count > data.low_stock.length && (
          <button onClick={() => go("products")} className="w-full border-t px-5 py-3 text-xs font-semibold text-brand" data-testid="admin-low-stock-more">
            +{data.low_stock_count - data.low_stock.length} more — view all products
          </button>
        )}
      </section>

      <div className="rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h3 className="font-heading font-bold text-navy">Recent enquiries</h3>
          <button onClick={() => go("enquiries")} className="text-xs font-semibold text-brand" data-testid="admin-overview-view-enquiries">View all</button>
        </div>
        {data.recent_enquiries.length === 0 && <p className="p-8 text-center text-sm text-slate-500">No enquiries yet.</p>}
        <ul className="divide-y">
          {data.recent_enquiries.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm">
              <div>
                <p className="font-semibold text-navy">{e.name} <span className="font-normal text-slate-400">· {e.phone}</span></p>
                <p className="text-xs text-slate-500">{KIND_LABELS[e.kind]} · {e.items.length ? `${e.items.length} item(s)` : e.message.slice(0, 60)} · {new Date(e.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
              </div>
              <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-semibold", STATUS_STYLE[e.status])}>{STATUS_LABELS[e.status]}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
