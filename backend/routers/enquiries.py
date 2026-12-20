import re
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query

from lib.db import db
from lib.roles import require_admin
from lib.text import aware
from models.catalog import AdminStats, Enquiry, Product, EnquiryIn, EnquiryKind, EnquiryStatus, EnquiryUpdate

router = APIRouter()


def _enquiry(doc: dict) -> Enquiry:
    doc.pop("_id", None)
    return Enquiry(**aware(doc, "created_at"))


@router.post("/enquiries", response_model=Enquiry, status_code=201)
async def create_enquiry(body: EnquiryIn):
    if body.kind == "cart" and not body.items:
        raise HTTPException(status_code=400, detail="Add at least one product to your enquiry")
    enquiry = Enquiry(**body.model_dump())
    await db.enquiries.insert_one(enquiry.model_dump())
    return enquiry


@router.get("/admin/enquiries", response_model=list[Enquiry])
async def list_enquiries(
    status: Optional[EnquiryStatus] = None,
    kind: Optional[EnquiryKind] = None,
    channel: Optional[str] = None,
    q: str = Query("", max_length=100),
    _: dict = Depends(require_admin),
):
    query: dict = {}
    if status:
        query["status"] = status
    if kind:
        query["kind"] = kind
    if channel in ("whatsapp", "form"):
        query["channel"] = channel
    if q.strip():
        rx = {"$regex": re.escape(q.strip()), "$options": "i"}
        query["$or"] = [{"name": rx}, {"phone": rx}, {"items.name": rx}]
    docs = await db.enquiries.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return [_enquiry(d) for d in docs]


@router.patch("/admin/enquiries/{enquiry_id}", response_model=Enquiry)
async def update_enquiry(enquiry_id: str, body: EnquiryUpdate, _: dict = Depends(require_admin)):
    update = body.model_dump(exclude_none=True)
    if not update:
        raise HTTPException(status_code=400, detail="Nothing to update")
    doc = await db.enquiries.find_one_and_update(
        {"id": enquiry_id}, {"$set": update}, projection={"_id": 0}, return_document=True
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    return _enquiry(doc)


@router.delete("/admin/enquiries/{enquiry_id}", status_code=204)
async def delete_enquiry(enquiry_id: str, _: dict = Depends(require_admin)):
    if (await db.enquiries.delete_one({"id": enquiry_id})).deleted_count == 0:
        raise HTTPException(status_code=404, detail="Enquiry not found")


LOW_STOCK_THRESHOLD = 5


@router.get("/admin/stats", response_model=AdminStats)
async def admin_stats(_: dict = Depends(require_admin)):
    products = await db.products.count_documents({})
    in_stock = await db.products.count_documents({"in_stock": True})
    recent = await db.enquiries.find({}, {"_id": 0}).sort("created_at", -1).limit(6).to_list(6)
    low_q = {"quantity": {"$gt": 0, "$lt": LOW_STOCK_THRESHOLD}}
    low = await db.products.find(low_q, {"_id": 0}).sort([("quantity", 1), ("name", 1)]).limit(50).to_list(50)
    return AdminStats(
        products=products,
        in_stock=in_stock,
        out_of_stock=products - in_stock,
        rx_products=await db.products.count_documents({"rx_required": True}),
        categories=await db.categories.count_documents({}),
        enquiries_total=await db.enquiries.count_documents({}),
        enquiries_new=await db.enquiries.count_documents({"status": "new"}),
        whatsapp_orders=await db.enquiries.count_documents({"channel": "whatsapp"}),
        recent_enquiries=[_enquiry(d) for d in recent],
        low_stock_threshold=LOW_STOCK_THRESHOLD,
        low_stock_count=await db.products.count_documents(low_q),
        low_stock=[Product(**d) for d in low],
    )
