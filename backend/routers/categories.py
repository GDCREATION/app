from fastapi import APIRouter, Depends, HTTPException

from lib.db import db
from lib.roles import require_admin
from lib.text import unique_slug
from models.catalog import Category, CategoryIn

router = APIRouter()


async def _counts() -> dict[str, int]:
    rows = await db.products.aggregate([{"$group": {"_id": "$category_slug", "n": {"$sum": 1}}}]).to_list(200)
    return {r["_id"]: r["n"] for r in rows}


@router.get("/categories", response_model=list[Category])
async def list_categories():
    counts = await _counts()
    docs = await db.categories.find({}, {"_id": 0}).sort([("sort_order", 1), ("name", 1)]).to_list(200)
    return [Category(**{**d, "product_count": counts.get(d["slug"], 0)}) for d in docs]


@router.get("/categories/{slug}", response_model=Category)
async def get_category(slug: str):
    doc = await db.categories.find_one({"slug": slug}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Category not found")
    count = await db.products.count_documents({"category_slug": slug})
    return Category(**{**doc, "product_count": count})


@router.post("/admin/categories", response_model=Category, status_code=201)
async def create_category(body: CategoryIn, _: dict = Depends(require_admin)):
    cat = Category(**body.model_dump(), slug=await unique_slug(db.categories, body.name))
    await db.categories.insert_one(cat.model_dump(exclude={"product_count"}))
    return cat


@router.put("/admin/categories/{category_id}", response_model=Category)
async def update_category(category_id: str, body: CategoryIn, _: dict = Depends(require_admin)):
    # The slug stays fixed so product links and SEO URLs never break.
    doc = await db.categories.find_one_and_update(
        {"id": category_id}, {"$set": body.model_dump()}, projection={"_id": 0}, return_document=True
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Category not found")
    count = await db.products.count_documents({"category_slug": doc["slug"]})
    return Category(**{**doc, "product_count": count})


@router.delete("/admin/categories/{category_id}", status_code=204)
async def delete_category(category_id: str, _: dict = Depends(require_admin)):
    doc = await db.categories.find_one({"id": category_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Category not found")
    if await db.products.count_documents({"category_slug": doc["slug"]}):
        raise HTTPException(status_code=409, detail="Move or delete this category's products first")
    await db.categories.delete_one({"id": category_id})
