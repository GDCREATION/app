# Excel Product Upload & Stock Quantities — Kumar Medical Store

The store owner uploads one Excel sheet to add or update the whole product catalogue (name, section, price, quantity, image link and other details). Every product then shows its live quantity on the website, and the owner can still edit any product by hand in the admin panel.

## Who it's for
- **Store admin (you, plus any staff you've made admin):** the only people who can upload sheets, change quantities or edit products. These tools sit inside the existing secure admin panel at /admin.
- **Customers:** can only view the result: updated products, prices and the exact quantity in stock. They never see the upload or editing tools.

## Core features and experience
1. **Download a ready-made Excel template** from the admin panel. Its columns are: Product Code (optional), Product Name, Generic Name / Composition, Manufacturer, Section (category), Subcategory, Pack Size, Price (MRP), Quantity, Prescription Required (Yes/No), Featured (Yes/No), Popular (Yes/No), Image URL (one or more links, separated by commas), Description and Uses. An example row is filled in.
2. **Upload the sheet** as a .xlsx or .csv file, with up to a few thousand rows in one go.
3. **Preview before saving.** Before anything changes, a summary shows:
   - how many products will be **added**, **updated** and **marked out of stock**
   - which new **categories will be created**
   - which rows have **errors**, such as a missing name or a price that isn't a number. These rows are listed with their row number and skipped.
   You then press **Confirm import** or **Cancel**.
4. **What the import does:**
   - **Matching products are updated.** A product counts as matching when it has the same Product Code, or the same name if there is no code. It is never duplicated.
   - **New products are added.**
   - **Website products not in the sheet are marked out of stock.** They stay listed as "Out of stock" and are not deleted.
   - **Unknown sections become new categories automatically,** such as "Baby Care". They appear in the website menu and category pages straight away.
   - **The import is saved in the database,** so the website shows the new data at once.
5. **Quantity on every product:**
   - Customers see the exact count, such as "23 in stock", on product cards and product pages.
   - A quantity of 0 automatically shows "Out of stock". A quantity above 0 automatically shows "In stock".
   - Out-of-stock products can't be added to the enquiry cart. The "Ask Availability" button on WhatsApp still works.
6. **Edit products by hand (admin only).** The existing product editor gains a **Quantity** field and an optional **Product Code**. The products table shows quantity as a column, and you can change it directly in the list without opening the full form.
7. **Import history.** A short log of the last uploads shows the date, file name, who uploaded it, and the counts added, updated and marked out of stock.

## User flow
1. Admin signs in, then goes to **Admin → Products → Import from Excel**.
2. Downloads the template, or reuses their own sheet with the same column headings, and fills in the stock.
3. Uploads the file and checks the preview: the counts, any new categories and any rows with errors.
4. Presses **Confirm import**. A success message shows the final counts.
5. Opens the website. The products, prices, images and quantities are all updated.
6. Later, uses the normal **Edit** button or the quantity column to fix one product.

## UI/UX feel
- The import lives in the existing admin panel, in the same look as everything else.
- It's a simple 3-step panel: **Download template → Upload file → Review & confirm.**
- The preview uses clear colour-coded counts: green for added, blue for updated, amber for marked out of stock, red for errors.
- On the public site, product cards get a small quantity label next to the stock badge, such as "23 in stock" or "Out of stock".
- Everything works on a phone, but large uploads are easiest on a computer.

## Implementation phases
**Phase 1 (MVP, built now):**
- downloadable Excel template
- .xlsx and .csv upload with preview, error report and confirm or cancel
- add, update and mark out of stock, with categories created automatically
- quantity saved for every product and shown to customers
- automatic in-stock or out-of-stock status from quantity
- Quantity and Product Code fields in the product editor, with quantity editable in the product list
- import history log
- admin-only access, enforced on the server

**Phase 2:**
- export the current catalogue to Excel, so you can edit and re-upload it
- low-stock warnings on the admin overview, such as quantity under 5
- undo the last import

**Phase 3:**
- quantity reduced automatically when an enquiry is marked Fulfilled
- batch number and expiry date tracking, with near-expiry alerts
- optional automatic sync from a Google Sheet

## Assumptions
- **Images can't be uploaded through Excel.** It only accepts image links (URLs). Photos can still be uploaded one by one in the product editor. Rows without an image link show a neat placeholder.
- **Matching is by Product Code first, then by Product Name** (ignoring capital letters and extra spaces). An existing product's web address stays the same when it's updated.
- **"Mark out of stock" applies to every website product missing from the sheet.** Each upload should therefore be the full stock list, not a partial one. The preview shows exactly how many products will be affected before you confirm.
- **The 39 sample products are treated like any others.** If they're not in your sheet, your first full upload will mark them out of stock. You can also delete them in bulk.
- **Empty cells don't wipe existing details.** For an existing product, a blank cell such as Description keeps the current value. Only filled cells overwrite.
- **Text entries are read flexibly.** "Prescription Required" accepts Yes/No, Y/N or True/False, and a blank cell means No. Price may be left blank, which shows "Ask for price". Quantity must be a whole number of 0 or more, and a blank cell counts as 0.
- **Sections are matched to existing categories by name.** Short names such as "Allopathic" or "Surgical" work too. Anything else creates a new category with a default icon and no banner, which you can edit later.
- **The upload limit is 5,000 rows and 10 MB per file.**
- **Prescription rules stay as they are.** Showing a quantity never makes a prescription medicine orderable without pharmacist verification.
- **Only signed-in admins can preview, import, download the template or edit quantities.** Customers and non-admin accounts are refused by the server, not just hidden in the screen.
