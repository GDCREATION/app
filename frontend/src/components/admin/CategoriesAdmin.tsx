import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiDelete, apiPost, apiPut, errorMessage } from "@/lib/api";
import { CATEGORY_ICONS, iconFor } from "@/lib/constants";
import { useCategories } from "@/lib/queries";
import type { Category, CategoryIn } from "@/lib/types";

export function CategoriesAdmin() {
  const { categories } = useCategories();
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const qc = useQueryClient();
  const del = useMutation({
    mutationFn: (c: Category) => apiDelete<void>(`/admin/categories/${c.id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["categories"] }); toast.success("Category deleted"); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{categories.length} categories · drag order is set by “Display order”.</p>
        <button onClick={() => setEditing("new")} className="flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-navy" data-testid="admin-add-category-button"><Plus className="size-4" /> Add Category</button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {categories.map((c) => {
          const Icon = iconFor(c.icon);
          return (
            <div key={c.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white" data-testid={`admin-category-card-${c.slug}`}>
              <div className="relative h-28">
                {c.image && <img src={c.image} alt="" className="h-full w-full object-cover" />}
                <div className="absolute inset-0 bg-gradient-to-t from-navy/80 to-transparent" />
                <span className="absolute bottom-3 left-3 flex items-center gap-2 font-heading font-bold text-white"><Icon className="size-4" /> {c.name}</span>
              </div>
              <div className="space-y-2 p-4">
                <p className="line-clamp-2 text-xs text-slate-500">{c.description}</p>
                <p className="text-xs text-slate-600"><b>{c.product_count}</b> products · {c.subcategories.length} subcategories</p>
                <div className="flex gap-2 pt-1">
                  <button onClick={() => setEditing(c)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold hover:bg-slate-50" data-testid={`admin-category-edit-${c.slug}`}><Pencil className="size-3.5" /> Edit</button>
                  <button onClick={() => { if (window.confirm(`Delete category "${c.name}"?`)) del.mutate(c); }} className="rounded-lg border px-3 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Delete category" data-testid={`admin-category-delete-${c.slug}`}><Trash2 className="size-3.5" /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {editing && <CategoryDialog category={editing === "new" ? null : editing} onClose={() => setEditing(null)} nextOrder={categories.length} />}
    </div>
  );
}

function CategoryDialog({ category, onClose, nextOrder }: { category: Category | null; onClose: () => void; nextOrder: number }) {
  const [f, setF] = useState<CategoryIn>(() => category
    ? { name: category.name, short_name: category.short_name, hindi_name: category.hindi_name, description: category.description, image: category.image, icon: category.icon, subcategories: category.subcategories, sort_order: category.sort_order }
    : { name: "", short_name: "", hindi_name: "", description: "", image: "", icon: "Pill", subcategories: [], sort_order: nextOrder });
  const [subs, setSubs] = useState(f.subcategories.join(", "));
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: (body: CategoryIn) => (category ? apiPut<Category>(`/admin/categories/${category.id}`, body) : apiPost<Category>("/admin/categories", body)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["categories"] }); toast.success("Category saved"); onClose(); },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const bind = (k: "name" | "short_name" | "hindi_name" | "description") => ({ value: f[k], onChange: (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value })) });

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl" data-testid="admin-category-dialog">
        <DialogHeader><DialogTitle className="font-heading text-xl">{category ? "Edit category" : "New category"}</DialogTitle></DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Label>Name *</Label><Input className="mt-1.5" {...bind("name")} data-testid="category-form-name" /></div>
          <div><Label>Short name (menu)</Label><Input className="mt-1.5" {...bind("short_name")} data-testid="category-form-short-name" /></div>
          <div><Label>Hindi name</Label><Input className="mt-1.5" {...bind("hindi_name")} data-testid="category-form-hindi-name" /></div>
          <div className="sm:col-span-2"><Label>Description</Label><Textarea className="mt-1.5" rows={2} {...bind("description")} data-testid="category-form-description" /></div>
          <div className="sm:col-span-2"><Label>Subcategories (comma separated)</Label><Input className="mt-1.5" value={subs} onChange={(e) => setSubs(e.target.value)} placeholder="Fever & Pain, Antibiotics" data-testid="category-form-subcategories" /></div>
          <div>
            <Label>Icon</Label>
            <Select value={f.icon} onValueChange={(v: string) => setF((p) => ({ ...p, icon: v }))}>
              <SelectTrigger className="mt-1.5 w-full" data-testid="category-form-icon"><SelectValue /></SelectTrigger>
              <SelectContent>{Object.keys(CATEGORY_ICONS).map((k) => { const I = CATEGORY_ICONS[k]; return <SelectItem key={k} value={k}><I className="size-4" /> {k}</SelectItem>; })}</SelectContent>
            </Select>
          </div>
          <div><Label>Display order</Label><Input className="mt-1.5" type="number" value={f.sort_order} onChange={(e) => setF((p) => ({ ...p, sort_order: Number(e.target.value) || 0 }))} data-testid="category-form-order" /></div>
          <div className="sm:col-span-2"><Label>Banner image</Label><div className="mt-1.5"><ImageUploader value={f.image ? [f.image] : []} onChange={(v) => setF((p) => ({ ...p, image: v[0] ?? "" }))} max={1} testid="category-form-image" /></div></div>
        </div>
        <DialogFooter>
          <button onClick={onClose} className="rounded-lg border px-4 py-2 text-sm font-semibold">Cancel</button>
          <button
            onClick={() => (f.name.trim().length < 2 ? toast.error("Please enter a name") : save.mutate({ ...f, name: f.name.trim(), subcategories: subs.split(",").map((s) => s.trim()).filter(Boolean) }))}
            disabled={save.isPending} className="flex items-center gap-2 rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-navy" data-testid="category-form-save">
            {save.isPending && <Loader2 className="size-4 animate-spin" />} Save
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
