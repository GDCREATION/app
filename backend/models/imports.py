from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class ImportRowError(BaseModel):
    row: int
    message: str


class ImportPreview(BaseModel):
    job_id: str
    file_name: str
    total_rows: int
    valid_rows: int
    to_add: int
    to_update: int
    to_mark_out: int
    new_categories: list[str]
    mark_out_names: list[str] = Field(default_factory=list, description="first few products that will go out of stock")
    errors: list[ImportRowError]
    error_count: int


class ImportLog(BaseModel):
    id: str
    file_name: str
    uploaded_by: str
    created_at: datetime
    added: int
    updated: int
    marked_out: int
    categories_created: list[str]
    skipped_rows: int


class ImportRow(BaseModel):
    """One validated sheet row. None = the cell was blank (keep the current value on update)."""
    row: int
    name: str
    product_code: str = ""
    generic_name: Optional[str] = None
    manufacturer: Optional[str] = None
    section: Optional[str] = None
    subcategory: Optional[str] = None
    pack_size: Optional[str] = None
    mrp: Optional[float] = None
    quantity: int = 0
    rx_required: Optional[bool] = None
    featured: Optional[bool] = None
    popular: Optional[bool] = None
    images: Optional[list[str]] = None
    description: Optional[str] = None
    uses: Optional[str] = None
