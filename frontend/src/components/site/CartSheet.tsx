import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Minus, Plus, ShieldAlert, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { apiPost } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { PRODUCT_PLACEHOLDER } from "@/lib/constants";
import { useSettings } from "@/lib/queries";
import type { Enquiry, EnquiryIn } from "@/lib/types";
import { cartMessage, openWhatsApp, type Customer } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const PHONE_RE = /^[0-9+\-\s()]{6,20}$/;

export function CartSheet() {
  const cart = useCart();
  const s = useSettings();
  const [c, setC] = useState<Customer>({ name: "", phone: "", address: "", delivery_type: "home_delivery", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const log = useMutation({ mutationFn: (body: EnquiryIn) => apiPost<Enquiry>("/enquiries", body) });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (c.name.trim().length < 2) errs.name = "Please enter your name";
    if (!PHONE_RE.test(c.phone.trim()) || c.phone.replace(/\D/g, "").length < 10) errs.phone = "Enter a valid 10-digit mobile number";
    if (c.delivery_type === "home_delivery" && c.address.trim().length < 5) errs.address = "Address is needed for home delivery";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const customer = { ...c, name: c.name.trim(), phone: c.phone.trim(), address: c.address.trim(), message: c.message.trim() };
    // Open WhatsApp synchronously (inside the click) so pop-up blockers allow it; log the enquiry in parallel.
    openWhatsApp(s.whatsapp, cartMessage(cart.items, customer));
    log.mutate({
      kind: "cart", channel: "whatsapp", email: "", ...customer,
      items: cart.items.map((i) => ({ product_id: i.product_id, name: i.name, quantity: i.quantity, rx_required: false })),
    });
    toast.success("Your enquiry is ready in WhatsApp", { description: "Just press send — our pharmacist will confirm availability and price." });
    cart.clear();
    cart.setOpen(false);
  };

  const field = (k: keyof Customer) => ({
    value: c[k],
    onChange: (e: { target: { value: string } }) => setC((p) => ({ ...p, [k]: e.target.value })),
  });

  return (
    <Sheet open={cart.open} onOpenChange={cart.setOpen}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md" data-testid="cart-sheet">
        <SheetHeader className="border-b p-5">
          <SheetTitle className="flex items-center gap-2 font-heading text-lg text-navy"><ShoppingBag className="size-5 text-brand" /> Enquiry Cart</SheetTitle>
          <SheetDescription>Add products, share your details and send the list to us on WhatsApp.</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto">
          {cart.items.length === 0 ? (
            <div className="flex flex-col items-center px-8 py-16 text-center" data-testid="cart-empty-state">
              <div className="mb-4 grid size-16 place-items-center rounded-2xl bg-sky-50"><ShoppingBag className="size-7 text-brand" /></div>
              <p className="font-heading font-bold text-navy">Your enquiry cart is empty</p>
              <p className="mt-1 text-sm text-slate-500">Browse our catalogue and tap “Add to Enquiry” on any OTC product.</p>
              <Link to="/products" onClick={() => cart.setOpen(false)} className="mt-5 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy" data-testid="cart-browse-products">
                Browse Products
              </Link>
            </div>
          ) : (
            <form id="cart-form" onSubmit={submit} className="space-y-5 p-5">
              <ul className="space-y-3" data-testid="cart-items">
                {cart.items.map((i) => (
                  <li key={i.product_id} className="flex gap-3 rounded-2xl border border-slate-200 p-3" data-testid={`cart-item-${i.slug}`}>
                    <img src={i.image || PRODUCT_PLACEHOLDER} alt="" className="size-16 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy">{i.name}</p>
                      <p className="truncate text-xs text-slate-500">{i.generic_name}{i.pack_size ? ` · ${i.pack_size}` : ""}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center rounded-full border border-slate-200">
                          <button type="button" onClick={() => cart.setQuantity(i.product_id, i.quantity - 1)} className="grid size-7 place-items-center rounded-full hover:bg-slate-100" aria-label="Decrease quantity" data-testid={`cart-item-decrease-${i.slug}`}><Minus className="size-3" /></button>
                          <span className="w-8 text-center text-sm font-semibold" data-testid={`cart-item-qty-${i.slug}`}>{i.quantity}</span>
                          <button type="button" onClick={() => cart.setQuantity(i.product_id, i.quantity + 1)} className="grid size-7 place-items-center rounded-full hover:bg-slate-100" aria-label="Increase quantity" data-testid={`cart-item-increase-${i.slug}`}><Plus className="size-3" /></button>
                        </div>
                        <button type="button" onClick={() => cart.remove(i.product_id)} className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600" aria-label="Remove item" data-testid={`cart-item-remove-${i.slug}`}><Trash2 className="size-4" /></button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="flex gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                <ShieldAlert className="size-4 shrink-0" />
                Prescription (Rx) medicines can't be added here. Use “Enquire with Prescription” on the product so our pharmacist can verify it.
              </div>

              <div className="space-y-3">
                <p className="font-heading text-sm font-bold text-navy">Your details</p>
                <div className="grid grid-cols-2 gap-2 rounded-full bg-slate-100 p-1">
                  {(["home_delivery", "store_pickup"] as const).map((d) => (
                    <button key={d} type="button" onClick={() => setC((p) => ({ ...p, delivery_type: d }))}
                      className={cn("rounded-full py-2 text-xs font-semibold transition-colors", c.delivery_type === d ? "bg-white text-brand shadow-sm" : "text-slate-500")}
                      data-testid={`cart-delivery-${d}`}>
                      {d === "home_delivery" ? "Home Delivery" : "Store Pickup"}
                    </button>
                  ))}
                </div>
                <div>
                  <Label htmlFor="cart-name">Full name *</Label>
                  <Input id="cart-name" className="mt-1.5" {...field("name")} data-testid="cart-name-input" />
                  {errors.name && <p className="mt-1 text-xs text-red-600" data-testid="cart-name-error">{errors.name}</p>}
                </div>
                <div>
                  <Label htmlFor="cart-phone">Mobile number *</Label>
                  <Input id="cart-phone" inputMode="tel" className="mt-1.5" {...field("phone")} data-testid="cart-phone-input" />
                  {errors.phone && <p className="mt-1 text-xs text-red-600" data-testid="cart-phone-error">{errors.phone}</p>}
                </div>
                <div>
                  <Label htmlFor="cart-address">Delivery address {c.delivery_type === "home_delivery" && "*"}</Label>
                  <Input id="cart-address" className="mt-1.5" placeholder="House no., street, area, Unnao" {...field("address")} data-testid="cart-address-input" />
                  {errors.address && <p className="mt-1 text-xs text-red-600" data-testid="cart-address-error">{errors.address}</p>}
                </div>
                <div>
                  <Label htmlFor="cart-note">Note (optional)</Label>
                  <Textarea id="cart-note" rows={2} className="mt-1.5" placeholder="Any preferred brand, timing…" {...field("message")} data-testid="cart-note-input" />
                </div>
              </div>
            </form>
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="space-y-2 border-t bg-white p-5">
            <button type="submit" form="cart-form" className="flex w-full items-center justify-center gap-2 rounded-xl bg-whatsapp py-3.5 font-semibold text-white shadow-lg shadow-emerald-500/25 transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-whatsapp-dark" data-testid="cart-order-whatsapp-button">
              <WhatsAppIcon className="size-5" /> Order on WhatsApp ({cart.count} {cart.count === 1 ? "item" : "items"})
            </button>
            <button type="button" onClick={cart.clear} className="w-full py-1.5 text-xs font-semibold text-slate-500 hover:text-red-600" data-testid="cart-clear-button">Clear cart</button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
