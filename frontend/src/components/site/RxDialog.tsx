import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { FileText, Phone, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { apiPost } from "@/lib/api";
import { prettyPhone, telHref } from "@/lib/constants";
import { useSettings } from "@/lib/queries";
import type { Enquiry, EnquiryIn, Product } from "@/lib/types";
import { openWhatsApp, prescriptionMessage } from "@/lib/whatsapp";

export function RxDialog({ product, open, onOpenChange }: { product: Product; open: boolean; onOpenChange: (o: boolean) => void }) {
  const s = useSettings();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const log = useMutation({ mutationFn: (body: EnquiryIn) => apiPost<Enquiry>("/enquiries", body) });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || phone.replace(/\D/g, "").length < 10) {
      setError("Please enter your name and a valid 10-digit mobile number.");
      return;
    }
    setError("");
    openWhatsApp(s.whatsapp, prescriptionMessage(product, name.trim(), phone.trim()));
    log.mutate({
      kind: "prescription", channel: "whatsapp", name: name.trim(), phone: phone.trim(), email: "", address: "", delivery_type: "",
      message: "Customer will share prescription on WhatsApp for verification.",
      items: [{ product_id: product.id, name: product.name, quantity: 1, rx_required: true }],
    });
    toast.success("WhatsApp opened", { description: "Attach a clear photo of your prescription and press send." });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" data-testid="rx-dialog">
        <DialogHeader>
          <span className="mb-1 inline-flex w-fit items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-bold text-red-700"><ShieldAlert className="size-3.5" /> Rx – Prescription Required</span>
          <DialogTitle className="font-heading text-xl text-navy">{product.name}</DialogTitle>
          <DialogDescription>
            This is a prescription medicine. In line with the Drugs &amp; Cosmetics Act, we dispense it only after our registered pharmacist verifies a valid doctor's prescription.
          </DialogDescription>
        </DialogHeader>
        <ol className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          <li className="flex gap-2"><span className="font-bold text-brand">1.</span> Enter your details below and tap “Send Prescription on WhatsApp”.</li>
          <li className="flex gap-2"><span className="font-bold text-brand">2.</span> Attach a clear photo of your valid prescription in the chat.</li>
          <li className="flex gap-2"><span className="font-bold text-brand">3.</span> Pharmacist {s.pharmacist_name} (Reg. {s.pharmacist_reg}) verifies it and confirms availability.</li>
        </ol>
        {s.pharmacist_photo && (
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3" data-testid="rx-pharmacist">
            <img src={s.pharmacist_photo} alt={`Pharmacist ${s.pharmacist_name}`} className="size-12 rounded-lg object-cover object-top" />
            <div className="text-xs text-slate-600">
              <p className="font-heading text-sm font-bold text-navy">{s.pharmacist_name}</p>
              <p>{s.pharmacist_qualification} · Reg. {s.pharmacist_reg}</p>
            </div>
          </div>
        )}
        <form onSubmit={submit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="rx-name">Your name *</Label>
              <Input id="rx-name" className="mt-1.5" value={name} onChange={(e) => setName(e.target.value)} data-testid="rx-name-input" />
            </div>
            <div>
              <Label htmlFor="rx-phone">Mobile number *</Label>
              <Input id="rx-phone" inputMode="tel" className="mt-1.5" value={phone} onChange={(e) => setPhone(e.target.value)} data-testid="rx-phone-input" />
            </div>
          </div>
          {error && <p className="text-xs text-red-600" data-testid="rx-error">{error}</p>}
          <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-whatsapp py-3 font-semibold text-white transition-colors hover:bg-whatsapp-dark" data-testid="rx-send-whatsapp-button">
            <WhatsAppIcon className="size-5" /> <FileText className="size-4" /> Send Prescription on WhatsApp
          </button>
          <a href={telHref(s.phones[0] ?? "")} className="flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold text-navy hover:bg-slate-50" data-testid="rx-call-button">
            <Phone className="size-4" /> Or call the pharmacist: {prettyPhone(s.phones[0] ?? "")}
          </a>
        </form>
      </DialogContent>
    </Dialog>
  );
}
