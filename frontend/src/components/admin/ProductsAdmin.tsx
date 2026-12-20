import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FileSpreadsheet, Loader2, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ImportDialog } from "@/components/admin/ImportDialog";
import { RxBadge } from "@/components/site/ProductCard";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiDelete, apiPatch, apiPost, apiPut, errorMessage } from "@/lib/api";
import { PRODUCT_PLACEHOLDER, formatINR } from "@/lib/constants";
import { useCategories, useProducts } from "@/lib/queries";
import type { Category, Product, ProductIn } from "@/lib/types";
import { cn } from "@/lib/utils";

const EMPTY: ProductIn = {
  name: "", generic_name: "", manufacturer: "", category_slug: "", subcategory: "", description: "", uses: "",
  pack_size: "", mrp: null, product_code: "", quantity: 0, rx_required: false, featured: false, popular: false, images: [],
};

function useInvalidateCatalog() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: ["products"] });
    qc.invalidateQueries({ queryKey: ["product"] });
    qc.invalidateQueries({ queryKey: ["categories"] });
    qc.invalidateQueries({ queryKey: ["admin"] });
  };
}

export function ProductsAdmin() {
  const { categories } = useCategories();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const { data, isLoading } = useProducts({ q, category: cat === "all" ? "" : cat, limit: 500 });
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [importing, setImporting] = useState(false);
  const invalidate = useInvalidateCatalog();
  const del = useMutation({
    mutationFn: (p: Product) => apiDelete<void>(`/admin/products/${p.id}`),
    onSuccess: () => { invalidate(); toast.success("Product deleted"); setDeleting(null); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const catName = (slug: string) => categories.find((c) => c.slug === slug)?.short_name ?? slug;
  const products = data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by brand or generic name" className="h-10 pl-9" data-testid="admin-products-search" />
        </div>
        <Select value={cat} onValueChange={(v: string) => setCat(v)}>
          <SelectTrigger className="h-10 min-w-48" data-testid="admin-products-category-filter">
            <SelectValue>{(v) => (v === "all" ? "All categories" : catName(v as string))}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((c) => <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <button onClick={() => setImporting(true)} className="flex h-10 items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 text-sm font-semibold text-emerald-800 hover:bg-emerald-100" data-testid="admin-import-excel-button">
          <FileSpreadsheet className="size-4" /> Import from Excel
        </button>
        <button onClick={() => setEditing("new")} className="flex h-10 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-navy" data-testid="admin-add-product-button">
          <Plus className="size-4" /> Add Product
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="hidden grid-cols-[1fr_140px_100px_90px_130px_96px] gap-4 border-b bg-slate-50 px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500 md:grid">
          <span>Product</span><span>Category</span><span>MRP</span><span>Type</span><span>Quantity</span><span className="text-right">Actions</span>
        </div>
        {isLoading && <div className="flex justify-center p-10"><Loader2 className="size-5 animate-spin text-slate-400" /></div>}
        {!isLoading && products.length === 0 && <p className="p-10 text-center text-sm text-slate-500" data-testid="admin-products-empty">No products found.</p>}
        <ul className="divide-y" data-testid="admin-products-list">
          {products.map((p) => (
            <li key={p.id} className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 md:grid-cols-[1fr_140px_100px_90px_130px_96px] md:gap-4" data-testid={`admin-product-row-${p.slug}`}>
              <div className="flex min-w-0 items-center gap-3">
                <img src={p.images[0] || PRODUCT_PLACEHOLDER} alt="" className="size-11 shrink-0 rounded-lg object-cover" />
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-navy">{p.name} {p.featured && <Star className="size-3.5 shrink-0 fill-amber-400 text-amber-400" />}</p>
                  <p className="truncate text-xs text-slate-500">{p.product_code && <span className="mr-1.5 font-mono text-[10px] text-slate-400">{p.product_code}</span>}{p.generic_name}</p>
                </div>
              </div>
              <span className="hidden text-sm text-slate-600 md:block">{catName(p.category_slug)}</span>
              <span className="hidden text-sm font-medium text-navy md:block">{formatINR(p.mrp) || "—"}</span>
              <span className="hidden md:block"><RxBadge rx={p.rx_required} /></span>
              <span className="hidden md:block"><QuantityCell product={p} /></span>
              <div className="flex items-center justify-end gap-1">
                <span className="md:hidden"><QuantityCell product={p} compact /></span>
                <button onClick={() => setEditing(p)} className="rounded-lg p-2 text-slate-500 hover:bg-sky-50 hover:text-brand" aria-label="Edit" data-testid={`admin-product-edit-${p.slug}`}><Pencil className="size-4" /></button>
                <button onClick={() => setDeleting(p)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Delete" data-testid={`admin-product-delete-${p.slug}`}><Trash2 className="size-4" /></button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {importing && <ImportDialog onClose={() => setImporting(false)} />}
      {editing && <ProductFormDialog product={editing === "new" ? null : editing} categories={categories} onClose={() => setEditing(null)} />}

      <Dialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <DialogContent data-testid="admin-delete-product-dialog">
          <DialogHeader><DialogTitle>Delete “{deleting?.name}”?</DialogTitle></DialogHeader>
          <p className="text-sm text-slate-600">This removes the product from the website permanently. To hide it temporarily, mark it out of stock instead.</p>
          <DialogFooter>
            <button onClick={() => setDeleting(null)} className="rounded-lg border px-4 py-2 text-sm font-semibold" data-testid="admin-delete-cancel">Cancel</button>
            <button onClick={() => deleting && del.mutate(deleting)} disabled={del.isPending} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700" data-testid="admin-delete-confirm">Delete</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function QuantityCell({ product: p, compact }: { product: Product; compact?: boolean }) {
  const [value, setValue] = useState(String(p.quantity));
  const [prev, setPrev] = useState(p.quantity);
  if (prev !== p.quantity) { setPrev(p.quantity); setValue(String(p.quantity)); }
  const invalidate = useInvalidateCatalog();
  const save = useMutation({
    mutationFn: (quantity: number) => apiPatch<Product>(`/admin/products/${p.id}/quantity`, { quantity }),
    onSuccess: (r) => { invalidate(); toast.success(`${r.name}: ${r.quantity > 0 ? `${r.quantity} in stock` : "out of stock"}`); },
    onError: (e) => { setValue(String(p.quantity)); toast.error(errorMessage(e)); },
  });
  const commit = () => {
    const n = Number(value);
    if (value.trim() === "" || !Number.isInteger(n) || n < 0) { setValue(String(p.quantity)); return toast.error("Quantity must be a whole number 0 or more"); }
    if (n !== p.quantity) save.mutate(n);
  };
  const n = Number(value);
  return (
    <div className="flex items-center gap-1.5">
      <input
        value={value} inputMode="numeric" onChange={(e) => setValue(e.target.value.replace(/[^0-9]/g, ""))}
        onBlur={commit} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
        className={cn("h-8 rounded-lg border px-2 text-sm font-semibold outline-none transition-[border-color,box-shadow] focus:border-brand-bright focus:ring-2 focus:ring-sky-100", compact ? "w-14" : "w-20", n > 0 ? "border-emerald-200 text-emerald-800" : "border-slate-200 text-slate-500")}
        aria-label={`Quantity of ${p.name}`} data-testid={`admin-product-qty-${compact ? "mobile-" : ""}${p.slug}`}
      />
      {save.isPending ? <Loader2 className="size-3.5 animate-spin text-slate-400" /> : !compact && <span className={cn("text-[10px] font-semibold", n > 0 ? "text-emerald-600" : "text-slate-400")}>{n > 0 ? "In stock" : "Out"}</span>}
    </div>
  );
}

function ProductFormDialog({ product, categories, onClose }: { product: Product | null; categories: Category[]; onClose: () => void }) {
  const [f, setF] = useState<ProductIn>(() => (product ? { ...EMPTY, ...product } : { ...EMPTY, category_slug: categories[0]?.slug ?? "" }));
  const [mrp, setMrp] = useState(product?.mrp != null ? String(product.mrp) : "");
  const [qty, setQty] = useState(String(product?.quantity ?? 0));
  const invalidate = useInvalidateCatalog();
  const save = useMutation({
    mutationFn: (body: ProductIn) => (product ? apiPut<Product>(`/admin/products/${product.id}`, body) : apiPost<Product>("/admin/products", body)),
    onSuccess: (p) => { invalidate(); toast.success(product ? `${p.name} updated` : `${p.name} added`); onClose(); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const set = <K extends keyof ProductIn>(k: K, v: ProductIn[K]) => setF((p) => ({ ...p, [k]: v }));
  const text = (k: "name" | "generic_name" | "manufacturer" | "pack_size" | "description" | "uses" | "product_code") => ({ value: f[k], onChange: (e: { target: { value: string } }) => set(k, e.target.value) });
  const subcats = categories.find((c) => c.slug === f.category_slug)?.subcategories ?? [];

  const submit = () => {
    if (f.name.trim().length < 2) return toast.error("Please enter the product name");
    if (!f.category_slug) return toast.error("Please choose a category");
    const price = mrp.trim() === "" ? null : Number(mrp);
    if (price !== null && (Number.isNaN(price) || price < 0)) return toast.error("MRP must be a valid number");
    const quantity = Number(qty);
    if (qty.trim() === "" || !Number.isInteger(quantity) || quantity < 0) return toast.error("Quantity must be a whole number 0 or more");
    save.mutate({ ...f, name: f.name.trim(), product_code: f.product_code.trim(), mrp: price, quantity });
  };

  const flags: [keyof ProductIn, string, string][] = [
    ["rx_required", "Prescription required (Rx)", "Customers must share a prescription; can't be added to cart"],
    ["featured", "Featured", "Shown in “Featured products” on the homepage"],
    ["popular", "Popular", "Shown in “Most enquired” on the homepage"],
  ];

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl" data-testid="admin-product-form-dialog">
        <DialogHeader><DialogTitle className="font-heading text-xl">{product ? "Edit product" : "Add new product"}</DialogTitle></DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Label>Product / brand name *</Label><Input className="mt-1.5" {...text("name")} placeholder="e.g. Dolo 650 Tablet" data-testid="product-form-name" /></div>
          <div><Label>Generic name / composition</Label><Input className="mt-1.5" {...text("generic_name")} placeholder="e.g. Paracetamol 650 mg" data-testid="product-form-generic" /></div>
          <div><Label>Manufacturer</Label><Input className="mt-1.5" {...text("manufacturer")} data-testid="product-form-manufacturer" /></div>
          <div>
            <Label>Category *</Label>
            <Select value={f.category_slug} onValueChange={(v: string) => setF((p) => ({ ...p, category_slug: v, subcategory: "" }))}>
              <SelectTrigger className="mt-1.5 w-full" data-testid="product-form-category"><SelectValue>{(v) => categories.find((c) => c.slug === v)?.name ?? "Choose…"}</SelectValue></SelectTrigger>
              <SelectContent>{categories.map((c) => <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Subcategory</Label>
            <Select value={f.subcategory || "none"} onValueChange={(v: string) => set("subcategory", v === "none" ? "" : v)}>
              <SelectTrigger className="mt-1.5 w-full" data-testid="product-form-subcategory"><SelectValue>{(v) => (v === "none" ? "None" : (v as string))}</SelectValue></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {subcats.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div><Label>Pack size</Label><Input className="mt-1.5" {...text("pack_size")} placeholder="e.g. Strip of 15 tablets" data-testid="product-form-pack" /></div>
          <div><Label>MRP (₹)</Label><Input className="mt-1.5" inputMode="decimal" value={mrp} onChange={(e) => setMrp(e.target.value)} placeholder="Leave blank to hide" data-testid="product-form-mrp" /></div>
          <div><Label>Quantity in stock *</Label><Input className="mt-1.5" inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value.replace(/[^0-9]/g, ""))} data-testid="product-form-quantity" /><p className="mt-1 text-[11px] text-slate-500">0 shows “Out of stock” on the website</p></div>
          <div><Label>Product code (optional)</Label><Input className="mt-1.5" {...text("product_code")} placeholder="e.g. KMS-001" data-testid="product-form-code" /><p className="mt-1 text-[11px] text-slate-500">Used to match rows when importing from Excel</p></div>
          <div className="sm:col-span-2"><Label>Description</Label><Textarea className="mt-1.5" rows={3} {...text("description")} data-testid="product-form-description" /></div>
          <div className="sm:col-span-2"><Label>Commonly used for</Label><Input className="mt-1.5" {...text("uses")} data-testid="product-form-uses" /></div>
          <div className="sm:col-span-2">
            <Label>Product photos</Label>
            <div className="mt-1.5"><ImageUploader value={f.images} onChange={(v) => set("images", v)} max={6} testid="product-form-images" /></div>
          </div>
          <div className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
            {flags.map(([k, l, d]) => (
              <label key={k} className="flex cursor-pointer gap-3 rounded-xl border border-slate-200 p-3">
                <Checkbox checked={f[k] as boolean} onCheckedChange={(c) => set(k, !!c as never)} data-testid={`product-form-${k}`} />
                <span><span className="block text-sm font-semibold text-navy">{l}</span><span className="text-xs text-slate-500">{d}</span></span>
              </label>
            ))}
          </div>
        </div>
        <DialogFooter>
          <button onClick={onClose} className="rounded-lg border px-4 py-2 text-sm font-semibold" data-testid="product-form-cancel">Cancel</button>
          <button onClick={submit} disabled={save.isPending} className="flex items-center gap-2 rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-navy disabled:opacity-60" data-testid="product-form-save">
            {save.isPending && <Loader2 className="size-4 animate-spin" />} {product ? "Save changes" : "Add product"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
