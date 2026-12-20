"""Shared Mongo handle — import `client`/`db` from here (server.py, routers, seed.py)."""

import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel

load_dotenv(Path(__file__).parent.parent / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

logger = logging.getLogger(__name__)

# One entry per collection: every field a route filters, sorts, or dedupes on. Applied by ensure_indexes() at startup.
INDEXES: dict[str, list[IndexModel]] = {
    "products": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("slug", ASCENDING)], name="slug", unique=True),
        IndexModel([("category_slug", ASCENDING), ("name", ASCENDING)], name="category_name"),
        IndexModel([("featured", ASCENDING), ("name", ASCENDING)], name="featured_name"),
        IndexModel([("popular", ASCENDING), ("name", ASCENDING)], name="popular_name"),
        IndexModel([("created_at", DESCENDING)], name="created_desc"),
        IndexModel([("product_code", ASCENDING)], name="product_code"),
    ],
    "categories": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("slug", ASCENDING)], name="slug", unique=True),
        IndexModel([("sort_order", ASCENDING), ("name", ASCENDING)], name="sort_name"),
    ],
    "enquiries": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("created_at", DESCENDING)], name="created_desc"),
        IndexModel([("status", ASCENDING), ("created_at", DESCENDING)], name="status_created"),
    ],
    "import_jobs": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "import_logs": [IndexModel([("created_at", DESCENDING)], name="created_desc")],
    "images": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "settings": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "users": [IndexModel([("user_id", ASCENDING)], name="user_id", unique=True)],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:  # one at a time so a bad spec skips only itself
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:  # never block boot on an index; the log line names what to fix
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


async def backfill_quantity() -> None:
    """Products from before stock quantities existed: in-stock ones get 25, the rest 0."""
    await db.products.update_many({"quantity": {"$exists": False}, "in_stock": True}, {"$set": {"quantity": 25}})
    await db.products.update_many({"quantity": {"$exists": False}}, {"$set": {"quantity": 0, "in_stock": False}})
    await db.products.update_many({"product_code": {"$exists": False}}, {"$set": {"product_code": ""}})
