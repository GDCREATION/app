"""Excel/CSV product import: parse a sheet into ImportRows, plan the changes against the DB, apply them."""

import csv
import io
import re
from datetime import datetime, timezone

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Font, PatternFill
from pymongo import InsertOne, UpdateOne

from lib.db import db
from lib.text import slugify
from models.catalog import Category, Product
from models.imports import ImportRow, ImportRowError

MAX_ROWS = 5000
MAX_BYTES = 10 * 1024 * 1024

# (field, template heading, accepted heading aliases — compared after stripping non-alphanumerics)
COLUMNS: list[tuple[str, str, tuple[str, ...]]] = [
    ("product_code", "Product Code", ("productcode", "code", "sku", "itemcode")),
    ("name", "Product Name", ("productname", "name", "product", "brandname", "itemname")),
    ("generic_name", "Generic Name / Composition", ("genericnamecomposition", "genericname", "composition", "generic", "salt")),
    ("manufacturer", "Manufacturer", ("manufacturer", "company", "mfr", "brand")),
    ("section", "Section", ("section", "category", "sectioncategory")),
    ("subcategory", "Subcategory", ("subcategory", "subsection")),
    ("pack_size", "Pack Size", ("packsize", "pack")),
    ("mrp", "Price (MRP)", ("pricemrp", "price", "mrp", "rate")),
    ("quantity", "Quantity", ("quantity", "qty", "stock", "stockquantity")),
    ("rx_required", "Prescription Required", ("prescriptionrequired", "rxrequired", "rx", "prescription")),
    ("featured", "Featured", ("featured",)),
    ("popular", "Popular", ("popular",)),
    ("images", "Image URL", ("imageurl", "imageurls", "image", "images", "imagelink", "photo")),
    ("description", "Description", ("description",)),
    ("uses", "Uses", ("uses", "commonlyusedfor")),
]
LIMITS = {"product_code": 60, "name": 140, "generic_name": 200, "manufacturer": 120, "section": 80,
          "subcategory": 80, "pack_size": 80, "description": 3000, "uses": 1000}
YES = {"yes", "y", "true", "1"}
NO = {"no", "n", "false", "0"}


class ImportFileError(ValueError):
    """The whole file is unusable (wrong format, no name column, too many rows)."""


def norm(value: str) -> str:
    return re.sub(r"[^a-z0-9]", "", value.lower())


def name_key(value: str) -> str:
    return re.sub(r"\s+", " ", value.strip().lower())


# ---------- Template ----------
def build_template(category_names: list[str]) -> bytes:
    wb = Workbook()
    ws = wb.active
    ws.title = "Products"
    ws.append([heading for _, heading, _ in COLUMNS])
    ws.append(["KMS-001", "Dolo 650 Tablet", "Paracetamol 650 mg", "Micro Labs", "Allopathic Medicines", "Fever & Pain",
               "Strip of 15 tablets", 33.5, 120, "Yes", "No", "Yes",
               "https://example.com/dolo-650.jpg", "Used for fever and mild to moderate pain.", "Fever, headache, body ache"])
    head = PatternFill("solid", fgColor="0F2942")
    for cell in ws[1]:
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = head
        cell.alignment = Alignment(vertical="center", wrap_text=True)
    for col, width in zip("ABCDEFGHIJKLMNO", (14, 28, 28, 18, 24, 18, 20, 12, 10, 14, 10, 10, 40, 40, 30)):
        ws.column_dimensions[col].width = width
    ws.freeze_panes = "A2"

    help_ws = wb.create_sheet("How to fill")
    lines = [
        ["How to fill the Products sheet"],
        [""],
        ["Product Name is required. Every other column is optional."],
        ["Products are matched by Product Code first, then by Product Name (capitals and extra spaces ignored)."],
        ["Matching products are updated, new ones are added. Website products NOT in the sheet are marked out of stock."],
        ["Upload your FULL stock list each time. Blank cells keep the current value of an existing product."],
        ["Quantity: whole number 0 or more (blank = 0). 0 shows 'Out of stock' on the website."],
        ["Price (MRP): number, or blank to show 'Ask for price'."],
        ["Prescription Required / Featured / Popular: Yes or No (Y/N, True/False also work)."],
        ["Image URL: full link starting with https:// — separate several links with commas."],
        ["Section: one of the sections below. A new name creates a new section on the website."],
        [""],
        ["Current sections:"],
        *[[n] for n in category_names],
    ]
    for line in lines:
        help_ws.append(line)
    help_ws["A1"].font = Font(bold=True, size=14)
    help_ws.column_dimensions["A"].width = 110

    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()


# ---------- Parsing ----------
def _read_table(data: bytes, file_name: str) -> list[list]:
    lower = file_name.lower()
    if lower.endswith(".csv"):
        try:
            text = data.decode("utf-8-sig")
        except UnicodeDecodeError:
            text = data.decode("latin-1")
        return [row for row in csv.reader(io.StringIO(text))]
    if lower.endswith((".xlsx", ".xlsm")):
        try:
            wb = load_workbook(io.BytesIO(data), read_only=True, data_only=True)
        except Exception as exc:  # corrupt or not really an Excel file
            raise ImportFileError("This file couldn't be opened as an Excel sheet. Please save it as .xlsx and try again.") from exc
        ws = wb["Products"] if "Products" in wb.sheetnames else wb.worksheets[0]
        rows = [list(r) for r in ws.iter_rows(values_only=True)]
        wb.close()
        return rows
    raise ImportFileError("Please upload an Excel (.xlsx) or CSV (.csv) file.")


def _cell_text(value) -> str:
    if value is None:
        return ""
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    return str(value).strip()


def parse_sheet(data: bytes, file_name: str) -> tuple[list[ImportRow], list[ImportRowError], int, list[list[str]]]:
    """Returns (valid rows, row errors, total non-empty data rows, [code, name] of each error row)."""
    if len(data) > MAX_BYTES:
        raise ImportFileError("The file is larger than 10 MB. Please split it into smaller files.")
    table = _read_table(data, file_name)
    header_idx = next((i for i, r in enumerate(table[:10]) if any(_cell_text(c) for c in r)), None)
    if header_idx is None:
        raise ImportFileError("The file is empty.")
    alias = {a: field for field, _, aliases in COLUMNS for a in aliases}
    colmap: dict[str, int] = {}
    for i, h in enumerate(table[header_idx]):
        field = alias.get(norm(_cell_text(h)))
        if field and field not in colmap:
            colmap[field] = i
    if "name" not in colmap:
        raise ImportFileError("Couldn't find a 'Product Name' column. Please use the template's column headings.")

    rows: list[ImportRow] = []
    errors: list[ImportRowError] = []
    error_keys: list[list[str]] = []
    seen: dict[str, int] = {}
    total = 0
    for offset, raw in enumerate(table[header_idx + 1:]):
        line = header_idx + 2 + offset  # 1-based sheet row number
        cells = {f: _cell_text(raw[i]) if i < len(raw) else "" for f, i in colmap.items()}
        if not any(cells.values()):
            continue
        total += 1
        if total > MAX_ROWS:
            raise ImportFileError(f"The file has more than {MAX_ROWS} products. Please split it into smaller files.")
        problems: list[str] = []
        vals: dict = {"row": line}

        for f, limit in LIMITS.items():
            if f in cells:
                v = cells[f]
                if len(v) > limit:
                    problems.append(f"{f.replace('_', ' ').title()} is longer than {limit} characters")
                vals[f] = v if v else (None if f not in ("product_code",) else "")
        name = cells.get("name", "")
        if len(name) < 2:
            problems.append("Product Name is missing")
        vals["name"] = name

        price = cells.get("mrp", "")
        if price:
            try:
                p = float(price.replace(",", "").replace("₹", "").strip())
                if p < 0 or p > 1_000_000:
                    raise ValueError
                vals["mrp"] = round(p, 2)
            except ValueError:
                problems.append(f"Price '{price}' is not a valid number")

        qty = cells.get("quantity", "")
        if qty:
            try:
                q = float(qty.replace(",", ""))
                if q < 0 or not q.is_integer() or q > 1_000_000:
                    raise ValueError
                vals["quantity"] = int(q)
            except ValueError:
                problems.append(f"Quantity '{qty}' must be a whole number 0 or more")

        for f, label in (("rx_required", "Prescription Required"), ("featured", "Featured"), ("popular", "Popular")):
            v = cells.get(f, "").lower()
            if v in YES:
                vals[f] = True
            elif v in NO:
                vals[f] = False
            elif v:
                problems.append(f"{label} must be Yes or No (got '{cells[f]}')")

        if cells.get("images"):
            links = [u.strip() for u in re.split(r"[,\n]+", cells["images"]) if u.strip()]
            bad = [u for u in links if not re.match(r"^https?://\S+$", u)]
            if bad:
                problems.append("Image URL must start with http:// or https://")
            vals["images"] = links[:8]

        key = f"code:{norm(vals.get('product_code') or '')}" if vals.get("product_code") else f"name:{name_key(name)}"
        if not problems and key in seen:
            problems.append(f"Duplicate of row {seen[key]}")
        if problems:
            errors.append(ImportRowError(row=line, message="; ".join(problems)))
            error_keys.append([cells.get("product_code", ""), name])
            continue
        seen[key] = line
        rows.append(ImportRow(**vals))
    return rows, errors, total, error_keys


# ---------- Planning & applying ----------
async def _catalog():
    cats = await db.categories.find({}, {"_id": 0}).to_list(500)
    products = await db.products.find({}, {"_id": 0, "id": 1, "slug": 1, "name": 1, "product_code": 1,
                                           "quantity": 1, "in_stock": 1, "category_slug": 1}).to_list(None)
    return cats, products


def _category_lookup(cats: list[dict]) -> dict[str, dict]:
    look: dict[str, dict] = {}
    for c in cats:
        for v in (c.get("name", ""), c.get("short_name", ""), c.get("slug", "")):
            if v:
                look.setdefault(norm(v), c)
    return look


def _match(row: ImportRow, by_code: dict, by_name: dict):
    if row.product_code:
        hit = by_code.get(norm(row.product_code))
        if hit:
            return hit
    hit = by_name.get(name_key(row.name))
    if hit and (not row.product_code or not hit.get("product_code") or norm(hit["product_code"]) == norm(row.product_code)):
        return hit
    return None


async def plan_import(rows: list[ImportRow], errors: list[ImportRowError], error_keys: list[list[str]]) -> dict:
    """Pure planning — no writes. Returns counts plus everything apply_import needs."""
    cats, products = await _catalog()
    by_code = {norm(p["product_code"]): p for p in products if p.get("product_code")}
    by_name: dict[str, dict] = {}
    for p in products:
        by_name.setdefault(name_key(p["name"]), p)
    cat_look = _category_lookup(cats)

    matched_ids: set[str] = set()
    adds: list[ImportRow] = []
    updates: list[tuple[ImportRow, dict]] = []
    new_cats: dict[str, str] = {}  # norm -> display name
    row_errors = list(errors)
    for row in rows:
        hit = _match(row, by_code, by_name)
        if hit:
            if hit["id"] in matched_ids:
                row_errors.append(ImportRowError(row=row.row, message="Matches the same product as an earlier row"))
                continue
            matched_ids.add(hit["id"])
            updates.append((row, hit))
        elif not row.section:
            row_errors.append(ImportRowError(row=row.row, message="Section is required for a new product"))
            continue
        else:
            adds.append(row)
        if row.section and norm(row.section) not in cat_look and norm(row.section) not in new_cats:
            new_cats[norm(row.section)] = row.section.strip()

    # Products an error row points at are left alone, so a typo never zeroes real stock.
    protected = set(matched_ids)
    for code, name in error_keys:
        hit = (by_code.get(norm(code)) if code else None) or (by_name.get(name_key(name)) if name else None)
        if hit:
            protected.add(hit["id"])
    mark_out = [p for p in products if p["id"] not in protected and (p.get("quantity", 0) > 0 or p.get("in_stock"))]
    return {
        "cats": cats, "cat_look": cat_look, "adds": adds, "updates": updates, "new_cats": new_cats,
        "mark_out": mark_out, "errors": sorted(row_errors, key=lambda e: e.row),
        "existing_slugs": {p["slug"] for p in products},
    }


async def apply_import(plan: dict) -> dict:
    now = datetime.now(timezone.utc)
    cat_look: dict[str, dict] = plan["cat_look"]
    cat_slugs = {c["slug"] for c in plan["cats"]}
    created: list[str] = []
    max_order = max([c.get("sort_order", 0) for c in plan["cats"]] or [0])
    for key, display in plan["new_cats"].items():
        slug, n = slugify(display), 2
        while slug in cat_slugs:
            slug, n = f"{slugify(display)}-{n}", n + 1
        max_order += 1
        cat = Category(name=display, short_name=display[:40], icon="Pill", sort_order=max_order, slug=slug)
        await db.categories.insert_one(cat.model_dump(exclude={"product_count"}))
        cat_slugs.add(slug)
        cat_look[key] = cat.model_dump()
        created.append(display)

    subcats: dict[str, set[str]] = {}
    ops: list = []
    slugs: set[str] = set(plan["existing_slugs"])

    def resolve_cat(row: ImportRow) -> str | None:
        if not row.section:
            return None
        c = cat_look[norm(row.section)]
        if row.subcategory and row.subcategory not in c.get("subcategories", []):
            subcats.setdefault(c["slug"], set()).add(row.subcategory)
        return c["slug"]

    for row in plan["adds"]:
        base, n = slugify(row.name), 2
        slug = base
        while slug in slugs:
            slug, n = f"{base}-{n}", n + 1
        slugs.add(slug)
        p = Product(
            name=row.name, product_code=row.product_code, generic_name=row.generic_name or "",
            manufacturer=row.manufacturer or "", category_slug=resolve_cat(row) or "", subcategory=row.subcategory or "",
            pack_size=row.pack_size or "", mrp=row.mrp, quantity=row.quantity, in_stock=row.quantity > 0,
            rx_required=bool(row.rx_required), featured=bool(row.featured), popular=bool(row.popular),
            images=row.images or [], description=row.description or "", uses=row.uses or "", slug=slug,
        )
        ops.append(InsertOne(p.model_dump()))

    for row, hit in plan["updates"]:
        s: dict = {"name": row.name, "quantity": row.quantity, "in_stock": row.quantity > 0, "updated_at": now}
        if row.product_code:
            s["product_code"] = row.product_code
        for f in ("generic_name", "manufacturer", "subcategory", "pack_size", "mrp", "rx_required",
                  "featured", "popular", "images", "description", "uses"):
            v = getattr(row, f)
            if v is not None:
                s[f] = v
        cat_slug = resolve_cat(row)
        if cat_slug:
            s["category_slug"] = cat_slug
        ops.append(UpdateOne({"id": hit["id"]}, {"$set": s}))

    out_ids = [p["id"] for p in plan["mark_out"]]
    if ops:
        for i in range(0, len(ops), 1000):
            await db.products.bulk_write(ops[i:i + 1000], ordered=False)
    if out_ids:
        await db.products.update_many({"id": {"$in": out_ids}}, {"$set": {"quantity": 0, "in_stock": False, "updated_at": now}})
    for slug, extra in subcats.items():
        await db.categories.update_one({"slug": slug}, {"$addToSet": {"subcategories": {"$each": sorted(extra)}}})
    return {"added": len(plan["adds"]), "updated": len(plan["updates"]), "marked_out": len(out_ids), "categories_created": created}
