import re
from datetime import datetime, timezone
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query

from lib.db import db
from lib.roles import require_admin
from lib.text import aware, unique_slug
from models.catalog import Product, ProductIn, QuantityIn

router = APIRouter()


def _product(doc: dict) -> Product:
    doc.pop("_id", None)
    return Product(**aware(doc, "created_at", "updated_at"))


@router.get("/products", response_model=list[Product])
async def list_products(
    q: str = Query("", max_length=100),
    category: str = "",
    subcategory: str = "",
    type: Literal["", "rx", "otc"] = "",
    featured: Optional[bool] = None,
    popular: Optional[bool] = None,
    in_stock: Optional[bool] = None,
    sort: Literal["name", "newest"] = "name",
    limit: int = Query(300, ge=1, le=500),
):
    query: dict = {}
    if q.strip():
        rx = {"$regex": re.escape(q.strip()), "$options": "i"}
        query["$or"] = [{"name": rx}, {"generic_name": rx}, {"manufacturer": rx}, {"subcategory": rx}, {"product_code": rx}]
    if category:
        query["category_slug"] = category
    if subcategory:
        query["subcategory"] = subcategory
    if type:
        query["rx_required"] = type == "rx"
    if featured is not None:
        query["featured"] = featured
    if popular is not None:
        query["popular"] = popular
    if in_stock is not None:
        query["in_stock"] = in_stock
    order = [("name", 1)] if sort == "name" else [("created_at", -1)]
    docs = await db.products.find(query, {"_id": 0}).sort(order).limit(limit).to_list(limit)
    return [_product(d) for d in docs]


@router.get("/products/{slug}", response_model=Product)
async def get_product(slug: str):
    doc = await db.products.find_one({"$or": [{"slug": slug}, {"id": slug}]}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Product not found")
    return _product(doc)


async def _check(body: ProductIn, product_id: str | None = None) -> None:
    if not await db.categories.find_one({"slug": body.category_slug}, {"_id": 1}):
        raise HTTPException(status_code=400, detail="Unknown category")
    code = body.product_code.strip()
    if code:
        query: dict = {"product_code": {"$regex": f"^{re.escape(code)}$", "$options": "i"}}
        if product_id:
            query["id"] = {"$ne": product_id}
        if await db.products.find_one(query, {"_id": 1}):
            raise HTTPException(status_code=409, detail=f"Another product already uses code {code}")


@router.post("/admin/products", response_model=Product, status_code=201)
async def create_product(body: ProductIn, _: dict = Depends(require_admin)):
    await _check(body)
    product = Product(**body.model_dump(), slug=await unique_slug(db.products, body.name), in_stock=body.quantity > 0)
    await db.products.insert_one(product.model_dump())
    return product


@router.put("/admin/products/{product_id}", response_model=Product)
async def update_product(product_id: str, body: ProductIn, _: dict = Depends(require_admin)):
    existing = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Product not found")
    await _check(body, product_id)
    slug = existing["slug"] if existing["name"] == body.name else await unique_slug(db.products, body.name, product_id)
    update = {**body.model_dump(), "slug": slug, "in_stock": body.quantity > 0, "updated_at": datetime.now(timezone.utc)}
    await db.products.update_one({"id": product_id}, {"$set": update})
    return _product({**existing, **update})


@router.patch("/admin/products/{product_id}/quantity", response_model=Product)
async def set_quantity(product_id: str, body: QuantityIn, _: dict = Depends(require_admin)):
    doc = await db.products.find_one_and_update(
        {"id": product_id},
        {"$set": {"quantity": body.quantity, "in_stock": body.quantity > 0, "updated_at": datetime.now(timezone.utc)}},
        projection={"_id": 0}, return_document=True,
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Product not found")
    return _product(doc)


@router.delete("/admin/products/{product_id}", status_code=204)
async def delete_product(product_id: str, _: dict = Depends(require_admin)):
    if (await db.products.delete_one({"id": product_id})).deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
