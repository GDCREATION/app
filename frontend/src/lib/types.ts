// Hand-written mirrors of the Pydantic models in backend/models/*.py — keep in sync.

export interface CategoryIn {
  name: string;
  short_name: string;
  hindi_name: string;
  description: string;
  image: string;
  icon: string;
  subcategories: string[];
  sort_order: number;
}

export interface Category extends CategoryIn {
  id: string;
  slug: string;
  product_count: number;
}

export interface ProductIn {
  name: string;
  generic_name: string;
  manufacturer: string;
  category_slug: string;
  subcategory: string;
  description: string;
  uses: string;
  pack_size: string;
  mrp: number | null;
  product_code: string;
  quantity: number;
  rx_required: boolean;
  featured: boolean;
  popular: boolean;
  images: string[];
}

export interface Product extends ProductIn {
  id: string;
  slug: string;
  /** Derived on the server: quantity > 0 */
  in_stock: boolean;
  created_at: string;
  updated_at: string;
}

export type EnquiryKind = "cart" | "availability" | "prescription" | "delivery" | "contact";
export type EnquiryStatus = "new" | "contacted" | "fulfilled" | "cancelled";
export type DeliveryType = "home_delivery" | "store_pickup" | "";

export interface EnquiryItem {
  product_id: string;
  name: string;
  quantity: number;
  rx_required: boolean;
}

export interface EnquiryIn {
  kind: EnquiryKind;
  channel: "whatsapp" | "form";
  name: string;
  phone: string;
  email: string;
  address: string;
  delivery_type: DeliveryType;
  message: string;
  items: EnquiryItem[];
}

export interface Enquiry extends EnquiryIn {
  id: string;
  status: EnquiryStatus;
  admin_note: string;
  created_at: string;
}

export interface EnquiryUpdate {
  status?: EnquiryStatus;
  admin_note?: string;
}

export interface AdminStats {
  products: number;
  in_stock: number;
  out_of_stock: number;
  rx_products: number;
  categories: number;
  enquiries_total: number;
  enquiries_new: number;
  whatsapp_orders: number;
  recent_enquiries: Enquiry[];
  low_stock_threshold: number;
  low_stock_count: number;
  /** In stock but fewer than low_stock_threshold left, lowest first (max 50) */
  low_stock: Product[];
}

export interface UploadOut {
  id: string;
  url: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  cta_label: string;
  cta_link: string;
  active: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  text: string;
  rating: number;
}

export interface StoreSettings {
  store_name: string;
  years_of_service: string;
  phones: string[];
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  gst: string;
  drug_licenses: string[];
  pharmacist_name: string;
  pharmacist_qualification: string;
  pharmacist_reg: string;
  pharmacist_photo: string;
  map_query: string;
  hero_headline: string;
  hero_subheadline: string;
  hero_image: string;
  notice: string;
  delivery_areas: string[];
  banners: Banner[];
  testimonials: Testimonial[];
}

export interface Me {
  user_id: string;
  role: string;
  email: string;
  name: string;
}

export interface UserRow {
  user_id: string;
  role: string;
  email: string;
  name: string;
}

export interface UsersOut {
  roles: string[];
  users: UserRow[];
}

export interface RoleIn {
  role: string;
}

export interface QuantityIn {
  quantity: number;
}

export interface ImportRowError {
  row: number;
  message: string;
}

export interface ImportPreview {
  job_id: string;
  file_name: string;
  total_rows: number;
  valid_rows: number;
  to_add: number;
  to_update: number;
  to_mark_out: number;
  new_categories: string[];
  mark_out_names: string[];
  errors: ImportRowError[];
  error_count: number;
}

export interface ImportLog {
  id: string;
  file_name: string;
  uploaded_by: string;
  created_at: string;
  added: number;
  updated: number;
  marked_out: number;
  categories_created: string[];
  skipped_rows: number;
}
