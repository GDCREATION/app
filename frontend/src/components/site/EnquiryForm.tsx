import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { apiPost, errorMessage } from "@/lib/api";
import { useSettings } from "@/lib/queries";
import type { Enquiry, EnquiryIn } from "@/lib/types";
import { openWhatsApp } from "@/lib/whatsapp";

type Mode = "contact" | "delivery";

export function EnquiryForm({ mode, testid }: { mode: Mode; testid: string }) {
  const s = useSettings();
  const [f, setF] = useState({ name: "", phone: "", email: "", address: "", message: "" });
  const [error, setError] = useState("");
  const send = useMutation({
    mutationFn: (body: EnquiryIn) => apiPost<Enquiry>("/enquiries", body),
    onSuccess: () => {
      toast.success(mode === "contact" ? "Thank you! We'll get back to you shortly." : "Delivery request received!");
      setF({ name: "", phone: "", email: "", address: "", message: "" });
    },
    onError: (e) => setError(errorMessage(e)),
  });

  const validate = () => {
    if (f.name.trim().length < 2) return "Please enter your name.";
    if (f.phone.replace(/\D/g, "").length < 10) return "Please enter a valid 10-digit mobile number.";
    if (mode === "delivery" && f.address.trim().length < 5) return "Please enter your delivery address in Unnao.";
    if (mode === "contact" && f.message.trim().length < 3) return "Please write your message.";
    return "";
  };

  const body = (channel: "form" | "whatsapp"): EnquiryIn => ({
    kind: mode, channel, name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim(), address: f.address.trim(),
    delivery_type: mode === "delivery" ? "home_delivery" : "", message: f.message.trim(), items: [],
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err = validate();
    setError(err);
    if (!err) send.mutate(body("form"));
  };

  const viaWhatsApp = () => {
    const err = validate();
    setError(err);
    if (err) return;
    const text = [
      `Hello ${s.store_name},`,
      mode === "delivery" ? "I would like to request home delivery of medicines." : "I have an enquiry.",
      "", `Name: ${f.name.trim()}`, `Phone: ${f.phone.trim()}`,
      f.address.trim() ? `Address: ${f.address.trim()}` : "",
      f.message.trim() ? `Details: ${f.message.trim()}` : "",
    ].filter(Boolean).join("\n");
    openWhatsApp(s.whatsapp, text);
    send.mutate(body("whatsapp"));
  };

  const bind = (k: keyof typeof f) => ({ value: f[k], onChange: (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value })) });

  return (
    <form onSubmit={submit} className="space-y-4" data-testid={`${testid}-form`} noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor={`${testid}-name`}>Full name *</Label>
          <Input id={`${testid}-name`} className="mt-1.5 h-11" {...bind("name")} data-testid={`${testid}-name-input`} />
        </div>
        <div>
          <Label htmlFor={`${testid}-phone`}>Mobile number *</Label>
          <Input id={`${testid}-phone`} inputMode="tel" className="mt-1.5 h-11" {...bind("phone")} data-testid={`${testid}-phone-input`} />
        </div>
      </div>
      {mode === "contact" ? (
        <div>
          <Label htmlFor={`${testid}-email`}>Email (optional)</Label>
          <Input id={`${testid}-email`} type="email" className="mt-1.5 h-11" {...bind("email")} data-testid={`${testid}-email-input`} />
        </div>
      ) : (
        <div>
          <Label htmlFor={`${testid}-address`}>Delivery address in Unnao *</Label>
          <Input id={`${testid}-address`} className="mt-1.5 h-11" placeholder="House no., street, area" {...bind("address")} data-testid={`${testid}-address-input`} />
        </div>
      )}
      <div>
        <Label htmlFor={`${testid}-message`}>{mode === "contact" ? "Your message *" : "Medicines needed / details"}</Label>
        <Textarea id={`${testid}-message`} rows={4} className="mt-1.5" placeholder={mode === "contact" ? "Ask about a medicine, availability, timings…" : "List the medicines you need, or say you'll share a prescription on WhatsApp"} {...bind("message")} data-testid={`${testid}-message-input`} />
      </div>
      {error && <p className="text-sm text-red-600" data-testid={`${testid}-error`}>{error}</p>}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={send.isPending} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand py-3 font-semibold text-white transition-colors hover:bg-navy disabled:opacity-60" data-testid={`${testid}-submit-button`}>
          {send.isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} {mode === "contact" ? "Send Message" : "Request Delivery"}
        </button>
        <button type="button" onClick={viaWhatsApp} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-whatsapp py-3 font-semibold text-white transition-colors hover:bg-whatsapp-dark" data-testid={`${testid}-whatsapp-button`}>
          <WhatsAppIcon className="size-4" /> Send via WhatsApp
        </button>
      </div>
    </form>
  );
}
