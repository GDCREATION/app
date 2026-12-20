import uuid
from datetime import datetime, timezone
from typing import Literal, Optional

from pydantic import BaseModel, Field


def _id() -> str:
    return str(uuid.uuid4())


def _now() -> datetime:
    return datetime.now(timezone.utc)


# ---------- Categories ----------
class CategoryIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    short_name: str = Field("", max_length=40)
    hindi_name: str = Field("", max_length=80)
    description: str = Field("", max_length=600)
    image: str = Field("", max_length=1000)
    icon: str = Field("Pill", max_length=40)
    subcategories: list[str] = Field(default_factory=list, max_length=40)
    sort_order: int = 0


class Category(CategoryIn):
    id: str = Field(default_factory=_id)
    slug: str
    product_count: int = 0


# ---------- Products ----------
class ProductIn(BaseModel):
    name: str = Field(min_length=2, max_length=140)
    generic_name: str = Field("", max_length=200)
    manufacturer: str = Field("", max_length=120)
    category_slug: str = Field(min_length=1)
    subcategory: str = Field("", max_length=80)
    description: str = Field("", max_length=3000)
    uses: str = Field("", max_length=1000)
    pack_size: str = Field("", max_length=80)
    mrp: Optional[float] = Field(None, ge=0, le=1_000_000)
    product_code: str = Field("", max_length=60)
    quantity: int = Field(0, ge=0, le=1_000_000)
    rx_required: bool = False
    featured: bool = False
    popular: bool = False
    images: list[str] = Field(default_factory=list, max_length=8)


class Product(ProductIn):
    id: str = Field(default_factory=_id)
    slug: str
    in_stock: bool = False  # always derived on the server: quantity > 0
    created_at: datetime = Field(default_factory=_now)
    updated_at: datetime = Field(default_factory=_now)


class QuantityIn(BaseModel):
    quantity: int = Field(ge=0, le=1_000_000)


# ---------- Enquiries ----------
EnquiryKind = Literal["cart", "availability", "prescription", "delivery", "contact"]
EnquiryStatus = Literal["new", "contacted", "fulfilled", "cancelled"]


class EnquiryItem(BaseModel):
    product_id: str = Field("", max_length=64)
    name: str = Field(min_length=1, max_length=160)
    quantity: int = Field(1, ge=1, le=999)
    rx_required: bool = False


class EnquiryIn(BaseModel):
    kind: EnquiryKind
    channel: Literal["whatsapp", "form"] = "form"
    name: str = Field(min_length=2, max_length=100)
    phone: str = Field(pattern=r"^[0-9+\-\s()]{6,20}$")
    email: str = Field("", max_length=120)
    address: str = Field("", max_length=300)
    delivery_type: Literal["home_delivery", "store_pickup", ""] = ""
    message: str = Field("", max_length=2000)
    items: list[EnquiryItem] = Field(default_factory=list, max_length=50)


class Enquiry(EnquiryIn):
    id: str = Field(default_factory=_id)
    status: EnquiryStatus = "new"
    admin_note: str = ""
    created_at: datetime = Field(default_factory=_now)


class EnquiryUpdate(BaseModel):
    status: Optional[EnquiryStatus] = None
    admin_note: Optional[str] = Field(None, max_length=1000)


class AdminStats(BaseModel):
    products: int
    in_stock: int
    out_of_stock: int
    rx_products: int
    categories: int
    enquiries_total: int
    enquiries_new: int
    whatsapp_orders: int
    recent_enquiries: list[Enquiry]
    low_stock_threshold: int
    low_stock_count: int
    low_stock: list["Product"]  # in stock but fewer than the threshold left, lowest first (max 50)


# ---------- Uploads ----------
class UploadOut(BaseModel):
    id: str
    url: str
