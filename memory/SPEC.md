# Kumar Medical Store — SPEC

Premium pharmacy website for Kumar Medical Store, 140/1 Jawahar Nagar, Unnao, UP. Catalogue + enquiry (NOT online checkout), WhatsApp ordering (number 9305086164), admin CMS.

## Stack
FastAPI + Mongo (backend/), Vite React 19 TS + Tailwind v4 + shadcn (frontend/). All routes under /api.

## Data model (Mongo collections)
- `categories`: id, slug (fixed after create), name, short_name, hindi_name, description, image, icon, subcategories[], sort_order. 6 seeded: allopathic-medicines, ayurvedic-medicines, veterinary-medicines, surgical-products, healthcare-products, medical-consumables.
- `products`: id, slug, name (brand), generic_name, manufacturer, category_slug, subcategory, description, uses, pack_size, mrp, rx_required, in_stock, featured, popular, images[], created_at, updated_at. 39 seeded (backend/seed.py, idempotent $setOnInsert). Rx examples: dolo-650-tablet, azithral-500-tablet, telma-40-tablet. OTC examples: crocin-advance-500, dabur-chyawanprash, omron-hem-7120-bp-monitor.
- `enquiries`: id, kind (cart|availability|prescription|delivery|contact), channel (whatsapp|form), name, phone, email, address, delivery_type, message, items[{product_id,name,quantity,rx_required}], status (new|contacted|fulfilled|cancelled), admin_note, created_at.
- `settings` (single doc id="store"): store info, hero text/image, notice ticker, banners[], testimonials[], delivery_areas. GET returns defaults (models/settings.py) when absent.
- `images`: uploaded photos (binary, ≤5MB, jpg/png/webp/gif) served at GET /api/images/{id}.
- `users`: user_id (Clerk), role (admin|member), env, email, name.

## API
Public: GET /api/products?q&category&subcategory&type=rx|otc&featured&popular&in_stock&sort&limit; GET /api/products/{slug}; GET /api/categories, /api/categories/{slug}; POST /api/enquiries; GET /api/settings; GET /api/images/{id}; GET /api/sitemap.xml; GET /api/clerk/config.
Admin (Bearer Clerk token, role admin): POST/PUT/DELETE /api/admin/products[/{id}], PATCH /api/admin/products/{id}/availability, POST/PUT/DELETE /api/admin/categories[/{id}] (delete 409 if has products), GET /api/admin/enquiries, PATCH/DELETE /api/admin/enquiries/{id}, GET /api/admin/stats, PUT /api/admin/settings, POST /api/admin/uploads (multipart file). Signed-in: GET /api/me. Admin: GET /api/users, PATCH /api/users/{id}/role.

## Key flows
- Search (header with live suggestions → /products?q=), category pages /category/{slug}, product page /product/{slug}.
- OTC: "Add to Enquiry" → enquiry cart (localStorage) → sheet with qty + customer form → "Order on WhatsApp" opens wa.me/919305086164 with prefilled items/qty/details AND logs enquiry (kind cart, channel whatsapp).
- Rx: no cart; "Enquire with Prescription" dialog → name+phone → opens WhatsApp asking to attach prescription; logs kind=prescription.
- Contact form (/contact) and delivery request (/home-delivery) → POST /api/enquiries (form) or WhatsApp.
- Floating WhatsApp button on every public page; call buttons use 9305086164 / 7376707650.
- Admin /admin (tabs via ?tab=overview|products|categories|enquiries|whatsapp|content|store|users). Non-admin signed-in users see "No admin access".

## Auth
Clerk (Emergent-managed), email+password + Google. /sign-in, /sign-up. First admin by verified email in ADMIN_EMAIL (ashutoshjai85@gmail.com). Clerk only wraps /admin, /sign-in, /sign-up (public site never waits on Clerk).

## SEO
Per-page title/description/canonical via useSeo; Pharmacy JSON-LD in index.html; public/robots.txt + public/sitemap.xml (static pages) + /api/sitemap.xml (dynamic incl. products).
