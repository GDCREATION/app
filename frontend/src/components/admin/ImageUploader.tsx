import { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { apiUpload, errorMessage } from "@/lib/api";
import type { UploadOut } from "@/lib/types";

export function ImageUploader({ value, onChange, max = 6, testid }: { value: string[]; onChange: (v: string[]) => void; max?: number; testid: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    const added: string[] = [];
    try {
      for (const file of Array.from(files).slice(0, max - value.length)) {
        const form = new FormData();
        form.append("file", file);
        const res = await apiUpload<UploadOut>("/admin/uploads", form);
        added.push(res.url);
      }
      onChange([...value, ...added]);
      toast.success(added.length === 1 ? "Photo uploaded" : `${added.length} photos uploaded`);
    } catch (e) {
      if (added.length) onChange([...value, ...added]);
      toast.error(errorMessage(e, "Upload failed"));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  const addUrl = () => {
    const u = url.trim();
    if (!/^https?:\/\//.test(u)) return toast.error("Paste a full image link starting with https://");
    onChange([...value, u]);
    setUrl("");
  };

  return (
    <div className="space-y-3" data-testid={testid}>
      <div className="flex flex-wrap gap-3">
        {value.map((src, i) => (
          <div key={src + i} className="group relative size-20 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <img src={src} alt="" className="h-full w-full object-cover" />
            {i === 0 && max > 1 && <span className="absolute bottom-1 left-1 rounded bg-navy/80 px-1 text-[9px] font-bold text-white">MAIN</span>}
            <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-white/90 text-red-600 shadow" aria-label="Remove image" data-testid={`${testid}-remove-${i}`}>
              <X className="size-3" />
            </button>
          </div>
        ))}
        {value.length < max && (
          <button type="button" onClick={() => input.current?.click()} disabled={busy} className="grid size-20 place-items-center rounded-xl border-2 border-dashed border-slate-300 text-slate-400 transition-colors hover:border-brand hover:text-brand" data-testid={`${testid}-upload-button`}>
            {busy ? <Loader2 className="size-5 animate-spin" /> : <span className="flex flex-col items-center gap-1 text-[10px] font-semibold"><ImagePlus className="size-5" /> Upload</span>}
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple={max > 1} className="hidden" onChange={(e) => upload(e.target.files)} data-testid={`${testid}-file-input`} />
      {value.length < max && (
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Link2 className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…or paste an image link" className="h-9 w-full rounded-lg border border-slate-200 pl-8 pr-2 text-xs outline-none focus:border-brand-bright" data-testid={`${testid}-url-input`} />
          </div>
          <button type="button" onClick={addUrl} className="rounded-lg border border-slate-200 px-3 text-xs font-semibold text-navy hover:bg-slate-50" data-testid={`${testid}-url-add`}>Add</button>
        </div>
      )}
    </div>
  );
}
