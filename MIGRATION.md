# Migration and release checklist

The repository includes the frontend, backend, and original storefront photo. The app still needs MongoDB, Clerk, and the external services linked by the storefront. Historical files under `.emergent/` and the original template are separate from the build and runtime.

## Prepare staging

1. Confirm who controls the source MongoDB, Clerk application, and public domain. Provision equivalents you control wherever access depends on Emergent. Use the local setup in [README.md](README.md).
2. Back up all required MongoDB collections, including settings, products, categories, images, enquiries, and users. Restore the relevant data into a staging database and compare collection counts, index creation, sample products and stock quantities, settings, enquiry history, and uploaded images. Use synthetic customer data for routine tests. Keep real enquiry records and database dumps private.
3. Inspect restored settings and catalog image URLs. If Hero Image or Pharmacist Photo still uses the old Emergent asset, clear that dependency by saving the bundled photo through Settings (upload `frontend/public/pharmacist.jpeg`), or update the stored path to `/pharmacist.jpeg`. Move any other Emergent-hosted product or branding assets into storage you control and verify they load from staging.
4. If you keep the same Clerk instance, verify you control its keys and domain settings. If you replace it, decide how users will move and how they will regain account access. The app stores roles against Clerk user IDs. Use the verified `ADMIN_EMAIL` to bootstrap an admin in the new instance and verify each staff role against the new IDs. Test email verification, password recovery, Google sign-in if enabled, and the Clerk relay with live keys on the intended HTTPS domain.

## Verify customer and admin flows

Record the actual result for each row on desktop and mobile where applicable. Run write and delete checks only against staging fixtures.

| Area | Passing result |
| --- | --- |
| Public navigation | Home, category, catalog, product, About, Home Delivery, Contact, legal, and 404 routes render. Direct links and refresh work. Mobile menu and Admin Login work. No broken images or overflowing layout. |
| Catalog | Search matches product name/code as supported by the UI. Category, sorting, and stock filters combine correctly. Search with no matches and missing product URLs show appropriate empty states. Product price, quantity status, photos, and Rx indications agree with admin data. |
| Cart and WhatsApp | Add, remove, change quantities, reload, and clear the cart. Verify unavailable items and form validation. Check pickup and delivery WhatsApp drafts for the correct store number, items, quantities, and customer data. Use test data and stop before sending to a real number. |
| Enquiries | Test Contact, Home Delivery, availability, prescription, and cart submissions. Check invalid phone and empty inputs. Verify valid requests appear exactly once in Admin Enquiries with the right kind, channel, and details. For prescription enquiries, verify the WhatsApp handoff. |
| Sign-in and roles | Signed-out requests get 401 and the Admin link opens sign-in. A normal member gets 403 on admin APIs and cannot use the dashboard. Verify admin sign-in, sign-out, session expiry, promoting and demoting a test account, and protection of the final admin. |
| Catalog administration | Create, update, change stock for, and remove test products and categories. Check duplicates, linked products when changing or deleting a category, zero stock, low stock, featured/popular flags, and that updates appear on the public site. |
| Bulk import | Download the template. Preview an XLSX and CSV, including an existing product, a new product, a duplicate, and an invalid row. Verify validation and selected actions. Cancel one preview, confirm another, verify created/updated/skipped counts and import history, and check the resulting stock and category. Test the real workbook on staging only. |
| Uploads and settings | Upload and remove a test image from the UI, verify it appears on the storefront after a refresh, reject unsupported and oversized uploads, and test settings for hero/photo, hours, address, phone, WhatsApp, and store content. |
| Enquiry administration | Filter and search, update status and notes, refresh to confirm persistence, then delete a test enquiry and check dashboard counts. |
| Production routing | Verify HTTPS, direct SPA links, API responses and expected errors, login redirects and callbacks, uploaded images, robots directives, and sitemap URLs on the new domain. Check there are no live requests to Emergent hosts. |

## Cut over

Once staging passes, restore a fresh backup into the production database you control, confirm counts, and repeat key customer and admin checks on the new domain. If the original app accepts writes, coordinate a final sync or pause writes before the last export so enquiries and stock changes are preserved. Keep the old deployment and sign-in available until the new site, admin access, and backup restore have been verified.
