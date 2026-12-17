import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiGet, apiPut, errorMessage } from "@/lib/api";
import type { Banner, StoreSettings, Testimonial } from "@/lib/types";

type Section = "content" | "store";
const LIST_FIELDS = ["phones", "drug_licenses", "delivery_areas"] as const;
type ListField = (typeof LIST_FIELDS)[number];

export function SettingsAdmin({ section }: { section: Section }) {
  const { data, isLoading, isError } = useQuery({ queryKey: ["settings"], queryFn: () => apiGet<StoreSettings>("/settings") });
  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="size-5 animate-spin text-slate-400" /></div>;
  if (isError || !data) return <p className="text-sm text-red-600">Could not load settings. Please refresh.</p>;
  return <SettingsForm key={section} initial={data} section={section} />;
}

const newId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));

function SettingsForm({ initial, section }: { initial: StoreSettings; section: Section }) {
  const [f, setF] = useState<StoreSettings>(initial);
  const [lists, setLists] = useState<Record<ListField, string>>({
    phones: initial.phones.join(", "), drug_licenses: initial.drug_licenses.join(", "), delivery_areas: initial.delivery_areas.join(", "),
  });
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: (body: StoreSettings) => apiPut<StoreSettings>("/admin/settings", body),
    onSuccess: (d) => { qc.setQueryData(["settings"], d); toast.success("Changes saved — the website is updated"); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const text = (k: keyof StoreSettings) => ({ value: f[k] as string, onChange: (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value })) });
  const split = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
  const submit = () => save.mutate({ ...f, phones: split(lists.phones), drug_licenses: split(lists.drug_licenses), delivery_areas: split(lists.delivery_areas) });

  const setBanner = (i: number, patch: Partial<Banner>) => setF((p) => ({ ...p, banners: p.banners.map((b, k) => (k === i ? { ...b, ...patch } : b)) }));
  const setTesti = (i: number, patch: Partial<Testimonial>) => setF((p) => ({ ...p, testimonials: p.testimonials.map((t, k) => (k === i ? { ...t, ...patch } : t)) }));

  const card = "rounded-2xl border border-slate-200 bg-white p-5 sm:p-6";
  return (
    <div className="space-y-5 pb-20">
      {section === "content" ? (
        <>
          <div className={card}>
            <h3 className="font-heading text-lg font-bold text-navy">Homepage hero</h3>
            <div className="mt-4 grid gap-4">
              <div><Label>Headline</Label><Input className="mt-1.5" {...text("hero_headline")} data-testid="settings-hero-headline" /></div>
              <div><Label>Subheadline</Label><Textarea className="mt-1.5" rows={2} {...text("hero_subheadline")} data-testid="settings-hero-subheadline" /></div>
              <div><Label>Hero image</Label><div className="mt-1.5"><ImageUploader value={f.hero_image ? [f.hero_image] : []} onChange={(v) => setF((p) => ({ ...p, hero_image: v[0] ?? "" }))} max={1} testid="settings-hero-image" /></div></div>
              <div><Label>Scrolling notice (separate messages with ·)</Label><Textarea className="mt-1.5" rows={2} {...text("notice")} data-testid="settings-notice" /></div>
            </div>
          </div>

          <div className={card}>
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-navy">Promotional banners</h3>
              <button onClick={() => setF((p) => ({ ...p, banners: [...p.banners, { id: newId(), title: "New offer", subtitle: "", image: "", cta_label: "Shop now", cta_link: "/products", active: true }] }))} className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-slate-50" data-testid="settings-add-banner"><Plus className="size-3.5" /> Add banner</button>
            </div>
            <div className="mt-4 space-y-4">
              {f.banners.length === 0 && <p className="text-sm text-slate-500">No banners. Add one to show it on the homepage.</p>}
              {f.banners.map((b, i) => (
                <div key={b.id} className="grid gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-2" data-testid={`settings-banner-${i}`}>
                  <div><Label>Title</Label><Input className="mt-1 bg-white" value={b.title} onChange={(e) => setBanner(i, { title: e.target.value })} data-testid={`settings-banner-title-${i}`} /></div>
                  <div><Label>Subtitle</Label><Input className="mt-1 bg-white" value={b.subtitle} onChange={(e) => setBanner(i, { subtitle: e.target.value })} /></div>
                  <div><Label>Button text</Label><Input className="mt-1 bg-white" value={b.cta_label} onChange={(e) => setBanner(i, { cta_label: e.target.value })} /></div>
                  <div><Label>Button link (e.g. /category/ayurvedic-medicines)</Label><Input className="mt-1 bg-white" value={b.cta_link} onChange={(e) => setBanner(i, { cta_link: e.target.value })} /></div>
                  <div className="sm:col-span-2"><ImageUploader value={b.image ? [b.image] : []} onChange={(v) => setBanner(i, { image: v[0] ?? "" })} max={1} testid={`settings-banner-image-${i}`} /></div>
                  <div className="flex items-center justify-between sm:col-span-2">
                    <label className="flex items-center gap-2 text-sm font-medium"><Checkbox checked={b.active} onCheckedChange={(c) => setBanner(i, { active: !!c })} data-testid={`settings-banner-active-${i}`} /> Show on homepage</label>
                    <button onClick={() => setF((p) => ({ ...p, banners: p.banners.filter((_, k) => k !== i) }))} className="flex items-center gap-1 text-xs font-semibold text-red-600" data-testid={`settings-banner-remove-${i}`}><Trash2 className="size-3.5" /> Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={card}>
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-navy">Customer testimonials</h3>
              <button onClick={() => setF((p) => ({ ...p, testimonials: [...p.testimonials, { id: newId(), name: "Customer name", location: "Unnao", text: "Great service!", rating: 5 }] }))} className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-slate-50" data-testid="settings-add-testimonial"><Plus className="size-3.5" /> Add testimonial</button>
            </div>
            <div className="mt-4 space-y-4">
              {f.testimonials.map((t, i) => (
                <div key={t.id} className="grid gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-3" data-testid={`settings-testimonial-${i}`}>
                  <div><Label>Name</Label><Input className="mt-1 bg-white" value={t.name} onChange={(e) => setTesti(i, { name: e.target.value })} /></div>
                  <div><Label>Location</Label><Input className="mt-1 bg-white" value={t.location} onChange={(e) => setTesti(i, { location: e.target.value })} /></div>
                  <div><Label>Rating (1–5)</Label><Input className="mt-1 bg-white" type="number" min={1} max={5} value={t.rating} onChange={(e) => setTesti(i, { rating: Math.max(1, Math.min(5, Number(e.target.value) || 5)) })} /></div>
                  <div className="sm:col-span-3"><Label>Review</Label><Textarea className="mt-1 bg-white" rows={2} value={t.text} onChange={(e) => setTesti(i, { text: e.target.value })} /></div>
                  <button onClick={() => setF((p) => ({ ...p, testimonials: p.testimonials.filter((_, k) => k !== i) }))} className="flex w-fit items-center gap-1 text-xs font-semibold text-red-600"><Trash2 className="size-3.5" /> Remove</button>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          <div className={card}>
            <h3 className="font-heading text-lg font-bold text-navy">Store details</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div><Label>Store name</Label><Input className="mt-1.5" {...text("store_name")} data-testid="settings-store-name" /></div>
              <div><Label>Years of service</Label><Input className="mt-1.5" {...text("years_of_service")} /></div>
              <div><Label>Phone numbers (comma separated)</Label><Input className="mt-1.5" value={lists.phones} onChange={(e) => setLists((l) => ({ ...l, phones: e.target.value }))} data-testid="settings-phones" /></div>
              <div><Label>WhatsApp number (orders)</Label><Input className="mt-1.5" {...text("whatsapp")} data-testid="settings-whatsapp" /></div>
              <div><Label>Email (optional)</Label><Input className="mt-1.5" {...text("email")} /></div>
              <div><Label>Business hours</Label><Input className="mt-1.5" {...text("hours")} data-testid="settings-hours" /></div>
              <div className="sm:col-span-2"><Label>Address</Label><Input className="mt-1.5" {...text("address")} data-testid="settings-address" /></div>
              <div className="sm:col-span-2"><Label>Google Maps search text</Label><Input className="mt-1.5" {...text("map_query")} /></div>
              <div className="sm:col-span-2"><Label>Home delivery areas (comma separated)</Label><Textarea className="mt-1.5" rows={2} value={lists.delivery_areas} onChange={(e) => setLists((l) => ({ ...l, delivery_areas: e.target.value }))} data-testid="settings-delivery-areas" /></div>
            </div>
          </div>
          <div className={card}>
            <h3 className="font-heading text-lg font-bold text-navy">Licences & pharmacist</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div><Label>GST number</Label><Input className="mt-1.5" {...text("gst")} /></div>
              <div><Label>Drug licence numbers (comma separated)</Label><Input className="mt-1.5" value={lists.drug_licenses} onChange={(e) => setLists((l) => ({ ...l, drug_licenses: e.target.value }))} /></div>
              <div><Label>Pharmacist name</Label><Input className="mt-1.5" {...text("pharmacist_name")} /></div>
              <div><Label>Qualification</Label><Input className="mt-1.5" {...text("pharmacist_qualification")} /></div>
              <div><Label>Registration no.</Label><Input className="mt-1.5" {...text("pharmacist_reg")} /></div>
              <div className="sm:col-span-2"><Label>Pharmacist photo</Label><div className="mt-1.5"><ImageUploader value={f.pharmacist_photo ? [f.pharmacist_photo] : []} onChange={(v) => setF((p) => ({ ...p, pharmacist_photo: v[0] ?? "" }))} max={1} testid="settings-pharmacist-photo" /></div></div>
            </div>
          </div>
        </>
      )}
      <div className="sticky bottom-4 flex justify-end">
        <button onClick={submit} disabled={save.isPending} className="flex items-center gap-2 rounded-xl bg-brand px-6 py-3 font-semibold text-white shadow-xl shadow-sky-900/20 hover:bg-navy disabled:opacity-60" data-testid="settings-save-button">
          {save.isPending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Save changes
        </button>
      </div>
    </div>
  );
}
