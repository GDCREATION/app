import { useQuery } from "@tanstack/react-query";
import { Boxes, Inbox, Layers, Loader2, PackageCheck, PackageX, ShieldAlert } from "lucide-react";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { KIND_LABELS, STATUS_LABELS, STATUS_STYLE } from "@/components/admin/EnquiriesAdmin";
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
