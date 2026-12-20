import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, History, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ApiError, apiDelete, apiDownload, apiGet, apiPost, apiUpload, errorMessage } from "@/lib/api";
import type { ImportLog, ImportPreview } from "@/lib/types";
import { cn } from "@/lib/utils";

const MAX_MB = 10;

function Step({ n, title, active, done, children }: { n: number; title: string; active: boolean; done: boolean; children: React.ReactNode }) {
  return (
    <section className={cn("rounded-2xl border p-4 transition-colors sm:p-5", active ? "border-sky-200 bg-white" : "border-slate-200 bg-slate-50/60")} data-testid={`import-step-${n}`}>
      <p className="flex items-center gap-2.5 font-heading font-bold text-navy">
        <span className={cn("grid size-6 place-items-center rounded-full text-xs", done ? "bg-herbal text-white" : active ? "bg-brand text-white" : "bg-slate-200 text-slate-600")}>
          {done ? <CheckCircle2 className="size-4" /> : n}
        </span>
        {title}
      </p>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Count({ label, value, tone, testid }: { label: string; value: number; tone: string; testid: string }) {
  return (
    <div className={cn("rounded-xl border p-3", tone)} data-testid={testid}>
      <p className="font-heading text-2xl font-extrabold">{value}</p>
      <p className="text-[11px] font-semibold uppercase tracking-wide opacity-80">{label}</p>
    </div>
  );
}

export function ImportDialog({ onClose }: { onClose: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [downloading, setDownloading] = useState(false);
  const history = useQuery({ queryKey: ["admin", "imports"], queryFn: () => apiGet<ImportLog[]>("/admin/imports") });

  const upload = useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append("file", file);
      return apiUpload<ImportPreview>("/admin/imports/preview", form);
    },
    onSuccess: setPreview,
    onError: (e) => toast.error(errorMessage(e, "Couldn't read the file")),
  });

  const confirm = useMutation({
    mutationFn: (jobId: string) => apiPost<ImportLog>(`/admin/imports/${jobId}/confirm`),
    onSuccess: (r) => {
      ["products", "product", "categories", "admin"].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      toast.success(`Import complete: ${r.added} added, ${r.updated} updated, ${r.marked_out} marked out of stock`);
      setPreview(null);
    },
    onError: (e) => {
      toast.error(errorMessage(e));
      if (e instanceof ApiError && e.status === 404) setPreview(null);
    },
  });

  const cancel = () => {
    if (preview) apiDelete<void>(`/admin/imports/${preview.job_id}`).catch(() => {});
    setPreview(null);
  };

  const pick = (files: FileList | null) => {
    const file = files?.[0];
    if (input.current) input.current.value = "";
    if (!file) return;
    if (!/\.(xlsx|xlsm|csv)$/i.test(file.name)) return toast.error("Please choose an Excel (.xlsx) or CSV (.csv) file");
    if (file.size > MAX_MB * 1024 * 1024) return toast.error(`The file is larger than ${MAX_MB} MB`);
    setPreview(null);
    upload.mutate(file);
  };

  const downloadTemplate = async () => {
    setDownloading(true);
    try {
      await apiDownload("/admin/imports/template", "kumar-medical-products-template.xlsx");
    } catch (e) {
      toast.error(errorMessage(e, "Couldn't download the template"));
    } finally {
      setDownloading(false);
    }
  };

  const nothingToDo = preview && preview.to_add + preview.to_update + preview.to_mark_out === 0;

  return (
    <Dialog open onOpenChange={(o) => !o && !confirm.isPending && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl" data-testid="import-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-heading text-xl"><FileSpreadsheet className="size-5 text-herbal" /> Import products from Excel</DialogTitle>
          <DialogDescription>Upload your full stock list. Matching products are updated, new ones added, and products missing from the sheet are marked out of stock.</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <Step n={1} title="Download the template" active={!preview} done={false}>
            <p className="text-sm text-slate-600">Columns: Product Code, Product Name, Generic Name, Manufacturer, Section, Subcategory, Pack Size, Price (MRP), Quantity, Prescription Required, Featured, Popular, Image URL, Description, Uses.</p>
            <button onClick={downloadTemplate} disabled={downloading} className="mt-3 flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold text-navy hover:bg-slate-50" data-testid="import-download-template">
              {downloading ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />} Download Excel template
            </button>
          </Step>

          <Step n={2} title="Upload your file" active={!preview} done={!!preview}>
            <button
              onClick={() => input.current?.click()} disabled={upload.isPending}
              onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files); }}
              className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 px-4 py-6 text-center transition-colors hover:border-brand hover:bg-sky-50/40"
              data-testid="import-upload-button"
            >
              {upload.isPending ? <Loader2 className="size-6 animate-spin text-brand" /> : <Upload className="size-6 text-slate-400" />}
              <span className="text-sm font-semibold text-navy">{upload.isPending ? "Reading your file…" : preview ? `Uploaded: ${preview.file_name} — choose another` : "Choose or drop a .xlsx / .csv file"}</span>
              <span className="text-xs text-slate-500">Up to 5,000 products · {MAX_MB} MB</span>
            </button>
            <input ref={input} type="file" accept=".xlsx,.xlsm,.csv" className="hidden" onChange={(e) => pick(e.target.files)} data-testid="import-file-input" />
          </Step>

          <Step n={3} title="Review & confirm" active={!!preview} done={false}>
            {!preview ? (
              <p className="text-sm text-slate-500">A summary appears here before anything changes.</p>
            ) : (
              <div className="space-y-4" data-testid="import-preview">
                <p className="text-sm text-slate-600"><b>{preview.total_rows}</b> rows read from <b>{preview.file_name}</b>.</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <Count label="Will be added" value={preview.to_add} tone="border-emerald-200 bg-emerald-50 text-emerald-800" testid="import-count-add" />
                  <Count label="Will be updated" value={preview.to_update} tone="border-sky-200 bg-sky-50 text-sky-800" testid="import-count-update" />
                  <Count label="Marked out of stock" value={preview.to_mark_out} tone="border-amber-200 bg-amber-50 text-amber-800" testid="import-count-markout" />
                  <Count label="Rows with errors" value={preview.error_count} tone="border-red-200 bg-red-50 text-red-700" testid="import-count-errors" />
                </div>
                {preview.new_categories.length > 0 && (
                  <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700" data-testid="import-new-categories"><b>New sections will be created:</b> {preview.new_categories.join(", ")}</p>
                )}
                {preview.to_mark_out > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-sm text-amber-900" data-testid="import-markout-list">
                    <p className="flex items-center gap-1.5 font-semibold"><AlertTriangle className="size-4" /> {preview.to_mark_out} website product(s) are not in this sheet and will show “Out of stock”:</p>
                    <p className="mt-1 text-xs">{preview.mark_out_names.join(", ")}{preview.to_mark_out > preview.mark_out_names.length ? `, and ${preview.to_mark_out - preview.mark_out_names.length} more` : ""}</p>
                  </div>
                )}
                {preview.error_count > 0 && (
                  <div className="rounded-xl border border-red-200" data-testid="import-errors">
                    <p className="border-b border-red-100 bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">These rows will be skipped — fix them and upload again if needed:</p>
                    <ul className="max-h-48 divide-y overflow-y-auto text-xs">
                      {preview.errors.map((e, i) => (
                        <li key={`${e.row}-${i}`} className="flex gap-3 px-3 py-2"><span className="w-14 shrink-0 font-semibold text-red-700">Row {e.row}</span><span className="text-slate-700">{e.message}</span></li>
                      ))}
                    </ul>
                    {preview.error_count > preview.errors.length && <p className="px-3 py-2 text-xs text-slate-500">…and {preview.error_count - preview.errors.length} more</p>}
                  </div>
                )}
                <div className="flex flex-wrap justify-end gap-2">
                  <button onClick={cancel} disabled={confirm.isPending} className="rounded-lg border px-4 py-2 text-sm font-semibold" data-testid="import-cancel-button">Cancel</button>
                  <button onClick={() => confirm.mutate(preview.job_id)} disabled={confirm.isPending || !!nothingToDo} className="flex items-center gap-2 rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-navy disabled:opacity-50" data-testid="import-confirm-button">
                    {confirm.isPending && <Loader2 className="size-4 animate-spin" />} Confirm import
                  </button>
                </div>
              </div>
            )}
          </Step>

          <section className="rounded-2xl border border-slate-200 p-4 sm:p-5" data-testid="import-history">
            <p className="flex items-center gap-2 font-heading font-bold text-navy"><History className="size-4" /> Import history</p>
            {history.isLoading && <Loader2 className="mt-3 size-4 animate-spin text-slate-400" />}
            {history.data?.length === 0 && <p className="mt-2 text-sm text-slate-500">No imports yet.</p>}
            <ul className="mt-2 divide-y text-sm">
              {history.data?.map((h) => (
                <li key={h.id} className="py-2.5" data-testid={`import-history-row-${h.id}`}>
                  <p className="font-semibold text-navy">{h.file_name}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(h.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} · {h.uploaded_by}
                  </p>
                  <p className="mt-0.5 text-xs">
                    <span className="text-emerald-700">{h.added} added</span> · <span className="text-sky-700">{h.updated} updated</span> · <span className="text-amber-700">{h.marked_out} out of stock</span>
                    {h.skipped_rows > 0 && <> · <span className="text-red-600">{h.skipped_rows} skipped</span></>}
                    {h.categories_created.length > 0 && <> · new sections: {h.categories_created.join(", ")}</>}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
