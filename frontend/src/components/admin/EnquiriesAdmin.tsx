import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Inbox, Loader2, MapPin, Phone, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiDelete, apiGet, apiPatch, errorMessage } from "@/lib/api";
import { telHref } from "@/lib/constants";
import type { Enquiry, EnquiryStatus, EnquiryUpdate } from "@/lib/types";
import { waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export const KIND_LABELS: Record<string, string> = {
  all: "All types", cart: "Cart order", prescription: "Prescription", delivery: "Home delivery", contact: "Contact form", availability: "Availability",
};
export const STATUS_LABELS: Record<string, string> = { all: "All statuses", new: "New", contacted: "Contacted", fulfilled: "Fulfilled", cancelled: "Cancelled" };
const CHANNEL_LABELS: Record<string, string> = { all: "All channels", whatsapp: "WhatsApp orders", form: "Website forms" };
export const STATUS_STYLE: Record<string, string> = {
  new: "bg-sky-50 text-sky-700 border-sky-200", contacted: "bg-amber-50 text-amber-800 border-amber-200",
  fulfilled: "bg-emerald-50 text-emerald-700 border-emerald-200", cancelled: "bg-slate-100 text-slate-600 border-slate-200",
};

export function EnquiriesAdmin({ initialChannel = "all" }: { initialChannel?: string }) {
  const [status, setStatus] = useState("all");
  const [kind, setKind] = useState("all");
  const [channel, setChannel] = useState(initialChannel);
  const [q, setQ] = useState("");
  const params = new URLSearchParams();
  if (status !== "all") params.set("status", status);
  if (kind !== "all") params.set("kind", kind);
  if (channel !== "all") params.set("channel", channel);
  if (q.trim()) params.set("q", q.trim());
  const qs = params.toString();
  const { data, isLoading } = useQuery({ queryKey: ["admin", "enquiries", qs], queryFn: () => apiGet<Enquiry[]>(`/admin/enquiries${qs ? `?${qs}` : ""}`) });
  const qc = useQueryClient();

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: EnquiryUpdate }) => apiPatch<Enquiry>(`/admin/enquiries/${id}`, body),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin"] }); toast.success("Enquiry updated"); },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const del = useMutation({
    mutationFn: (id: string) => apiDelete<void>(`/admin/enquiries/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin"] }); toast.success("Enquiry deleted"); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const filter = (value: string, set: (v: string) => void, labels: Record<string, string>, testid: string) => (
    <Select value={value} onValueChange={(v: string) => set(v)}>
      <SelectTrigger className="h-10 min-w-40" data-testid={testid}><SelectValue>{(v) => labels[v as string]}</SelectValue></SelectTrigger>
      <SelectContent>{Object.entries(labels).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
    </Select>
  );

  const list = data ?? [];
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone or product" className="h-10 pl-9" data-testid="admin-enquiries-search" />
        </div>
        <div className="flex flex-wrap gap-2">
          {filter(channel, setChannel, CHANNEL_LABELS, "admin-enquiries-channel-filter")}
          {filter(kind, setKind, KIND_LABELS, "admin-enquiries-kind-filter")}
          {filter(status, setStatus, STATUS_LABELS, "admin-enquiries-status-filter")}
        </div>
      </div>

      {isLoading && <div className="flex justify-center p-10"><Loader2 className="size-5 animate-spin text-slate-400" /></div>}
      {!isLoading && list.length === 0 && (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center" data-testid="admin-enquiries-empty">
          <Inbox className="size-8 text-slate-300" /><p className="mt-3 font-semibold text-navy">No enquiries yet</p><p className="text-sm text-slate-500">Customer enquiries and WhatsApp orders will appear here.</p>
        </div>
      )}
      <div className="space-y-3" data-testid="admin-enquiries-list">
        {list.map((e) => (
          <article key={e.id} className="rounded-2xl border border-slate-200 bg-white p-5" data-testid={`admin-enquiry-${e.id}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-navy px-2 py-0.5 text-[11px] font-semibold text-white">{KIND_LABELS[e.kind]}</span>
                  {e.channel === "whatsapp" && <span className="flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700"><WhatsAppIcon className="size-3" /> WhatsApp</span>}
                  {e.delivery_type && <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-brand">{e.delivery_type === "home_delivery" ? "Home delivery" : "Store pickup"}</span>}
                  <span className="text-xs text-slate-400">{new Date(e.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
                </div>
                <p className="mt-2 font-heading text-lg font-bold text-navy" data-testid={`admin-enquiry-name-${e.id}`}>{e.name}</p>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                  <a href={telHref(e.phone)} className="flex items-center gap-1.5 hover:text-brand"><Phone className="size-3.5" /> {e.phone}</a>
                  {e.email && <span>{e.email}</span>}
                  {e.address && <span className="flex items-center gap-1.5"><MapPin className="size-3.5" /> {e.address}</span>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Select value={e.status} onValueChange={(v: string) => update.mutate({ id: e.id, body: { status: v as EnquiryStatus } })}>
                  <SelectTrigger className={cn("h-9 min-w-32 border text-xs font-semibold", STATUS_STYLE[e.status])} data-testid={`admin-enquiry-status-${e.id}`}><SelectValue>{(v) => STATUS_LABELS[v as string]}</SelectValue></SelectTrigger>
                  <SelectContent>{["new", "contacted", "fulfilled", "cancelled"].map((s) => <SelectItem key={s} value={s}>{STATUS_LABELS[s]}</SelectItem>)}</SelectContent>
                </Select>
                <a href={waLink(e.phone, `Hello ${e.name}, this is Kumar Medical Store regarding your enquiry.`)} target="_blank" rel="noopener noreferrer" className="grid size-9 place-items-center rounded-lg bg-whatsapp text-white" aria-label="Reply on WhatsApp" data-testid={`admin-enquiry-reply-${e.id}`}><WhatsAppIcon className="size-4" /></a>
                <button onClick={() => { if (window.confirm("Delete this enquiry?")) del.mutate(e.id); }} className="grid size-9 place-items-center rounded-lg border text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Delete enquiry" data-testid={`admin-enquiry-delete-${e.id}`}><Trash2 className="size-4" /></button>
              </div>
            </div>
            {e.items.length > 0 && (
              <ul className="mt-4 divide-y rounded-xl border border-slate-100 bg-slate-50/60 text-sm">
                {e.items.map((i, k) => (
                  <li key={k} className="flex justify-between px-3 py-2"><span className="text-navy">{i.name} {i.rx_required && <span className="ml-1 rounded bg-red-50 px-1 text-[10px] font-bold text-red-700">Rx</span>}</span><span className="font-semibold">× {i.quantity}</span></li>
                ))}
              </ul>
            )}
            {e.message && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">{e.message}</p>}
          </article>
        ))}
      </div>
    </div>
  );
}
