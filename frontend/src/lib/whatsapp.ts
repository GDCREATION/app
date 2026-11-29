import type { DeliveryType, Product } from "@/lib/types";

export const toIntl = (n: string) => {
  const d = n.replace(/\D/g, "");
  return d.length === 10 ? `91${d}` : d;
};

export const waLink = (number: string, text: string) => `https://wa.me/${toIntl(number)}?text=${encodeURIComponent(text)}`;

export const openWhatsApp = (number: string, text: string) => {
  window.open(waLink(number, text), "_blank", "noopener,noreferrer");
};

export const GENERAL_MESSAGE =
  "Hello Kumar Medical Store, I would like to enquire about some medicines. Please assist me.";

export const DELIVERY_MESSAGE =
  "Hello Kumar Medical Store, I would like to request home delivery of medicines in Unnao. Please share the details.";

export interface CartLine {
  product_id: string;
  slug: string;
  name: string;
  generic_name: string;
  pack_size: string;
  image: string;
  quantity: number;
}

export interface Customer {
  name: string;
  phone: string;
  address: string;
  delivery_type: DeliveryType;
  message: string;
}

export function cartMessage(items: CartLine[], c: Customer): string {
  const lines = items.map(
    (i, n) => `${n + 1}. ${i.name}${i.generic_name ? ` (${i.generic_name})` : ""}${i.pack_size ? ` – ${i.pack_size}` : ""} × ${i.quantity}`,
  );
  const delivery = c.delivery_type === "home_delivery" ? "Home Delivery" : c.delivery_type === "store_pickup" ? "Store Pickup" : "Not specified";
  return [
    "Hello Kumar Medical Store,",
    "I would like to enquire / order the following items:",
    "",
    "*Items:*",
    ...lines,
    "",
    "*Customer Details:*",
    `Name: ${c.name}`,
    `Phone: ${c.phone}`,
    c.address ? `Address: ${c.address}` : "",
    `Delivery: ${delivery}`,
    c.message ? `Note: ${c.message}` : "",
    "",
    "Please confirm availability and total price. Thank you!",
  ]
    .filter((l, i, arr) => l !== "" || (arr[i - 1] ?? "") !== "")
    .join("\n");
}

export function availabilityMessage(p: Pick<Product, "name" | "generic_name" | "pack_size">): string {
  return `Hello Kumar Medical Store, is "${p.name}"${p.generic_name ? ` (${p.generic_name})` : ""}${p.pack_size ? ` – ${p.pack_size}` : ""} available? Please confirm availability and price.`;
}

export function prescriptionMessage(p: Pick<Product, "name" | "generic_name">, name: string, phone: string): string {
  return [
    "Hello Kumar Medical Store,",
    `I would like to enquire about the prescription medicine: *${p.name}*${p.generic_name ? ` (${p.generic_name})` : ""}.`,
    "I am sharing my valid doctor's prescription in this chat for pharmacist verification.",
    "",
    `Name: ${name}`,
    `Phone: ${phone}`,
  ].join("\n");
}
