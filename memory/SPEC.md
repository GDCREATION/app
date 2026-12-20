# Kumar Medical Store — SPEC

Premium pharmacy website for Kumar Medical Store, 140/1 Jawahar Nagar, Unnao, UP. Catalogue + enquiry (NOT online checkout), WhatsApp ordering (number 9305086164), admin CMS.

## Stack
FastAPI + Mongo (backend/), Vite React 19 TS + Tailwind v4 + shadcn (frontend/). All routes under /api.

## Data model (Mongo collections)
- `categories`: id, slug (fixed after create), name, short_name, hindi_name, description, image, icon, subcategories[], sort_order. 6 seeded: allopathic-medicines, ayurvedic-medicines, veterinary-medicines, surgical-products, healthcare-products, medical-consumables.
- `products`: id, slug, name (brand), product_code (optional, unique case-insensitive), generic_name, manufacturer, category_slug, subcategory, description, uses, pack_size, mrp, quantity (int ≥0), in_stock (DERIVED server-side = quantity > 0; never sent by client), rx_required, featured, popular, images[], created_at, updated_at. Startup backfill: legacy products without quantity get 25 if in_stock else 0. 39 seeded (backend/seed.py, idempotent $setOnInsert). Rx examples: dolo-650-tablet, azithral-500-tablet, telma-40-tablet. OTC examples: crocin-advance-500, dabur-chyawanprash, omron-hem-7120-bp-monitor.
- `enquiries`: id, kind (cart|availability|prescription|delivery|contact), channel (whatsapp|form), name, phone, email, address, delivery_type, message, items[{product_id,name,quantity,rx_required}], status (new|contacted|fulfilled|cancelled), admin_note, created_at.
- `settings` (single doc id="store"): store info, hero text/image, notice ticker, banners[], testimonials[], delivery_areas. GET returns defaults (models/settings.py) when absent.
- `images`: uploaded photos (binary, ≤5MB, jpg/png/webp/gif) served at GET /api/images/{id}.
- `import_jobs`: pending previews {id, file_name, status pending|running|done|cancelled|expired, rows[], errors[], error_keys[], created_by}. Rows are $unset when finished (soft, no hard deletes).
- `import_logs`: ImportLog {id, file_name, uploaded_by, created_at, added, updated, marked_out, categories_created[], skipped_rows}.
- `users`: user_id (Clerk), role (admin|member), env, email, name.

## API
Public: GET /api/products?q&category&subcategory&type=rx|otc&featured&popular&in_stock&sort&limit; GET /api/products/{slug}; GET /api/categories, /api/categories/{slug}; POST /api/enquiries; GET /api/settings; GET /api/images/{id}; GET /api/sitemap.xml; GET /api/clerk/config.
Admin (Bearer Clerk token, role admin): POST/PUT/DELETE /api/admin/products[/{id}], PATCH /api/admin/products/{id}/quantity {quantity}, POST/PUT/DELETE /api/admin/categories[/{id}] (delete 409 if has products), GET /api/admin/enquiries, PATCH/DELETE /api/admin/enquiries/{id}, GET /api/admin/stats, PUT /api/admin/settings, POST /api/admin/uploads (multipart file). Excel import: GET /api/admin/imports/template (xlsx), POST /api/admin/imports/preview (multipart file .xlsx/.csv, ≤10MB, ≤5000 rows → ImportPreview), POST /api/admin/imports/{job_id}/confirm (→ ImportLog; 404 if not pending), DELETE /api/admin/imports/{job_id} (cancel), GET /api/admin/imports (last 20 logs). Signed-in: GET /api/me. Admin: GET /api/users, PATCH /api/users/{id}/role.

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

## Excel import rules (lib/product_import.py)
- Headings matched by alias (Product Name required). Match by Product Code, else by normalized name. Matching → update (blank cells keep current value; Quantity blank = 0). No match → add (Section required). Unknown Section → new category (icon Pill). Unknown subcategory appended to its category.
- Website products not in the sheet → quantity 0 / out of stock (never deleted). Products referenced by an error row are protected from mark-out. Duplicate rows → error.
- Plan is recomputed against the live catalogue at confirm time. Booleans accept Yes/No/Y/N/True/False/1/0.
- Public: product cards + detail show "N in stock" / "Out of stock"; OTC out-of-stock can't be added to cart. Rx rules unchanged.

## Low stock alerts
- GET /api/admin/stats also returns low_stock_threshold (5, constant LOW_STOCK_THRESHOLD in routers/enquiries.py), low_stock_count, low_stock (Product[] with 0 < quantity < 5, lowest first, max 50).
- Admin Overview shows a "Low stock — fewer than 5 left" panel with inline quantity input (QuantityCell); restocking to ≥5 removes the row. Out-of-stock (0) items are counted in the "Out of stock" KPI, not in this list.
