import re
from datetime import datetime, timezone


def slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug or "item"


async def unique_slug(collection, base: str, exclude_id: str | None = None) -> str:
    root = slugify(base)
    slug, n = root, 2
    while True:
        query: dict = {"slug": slug}
        if exclude_id:
            query["id"] = {"$ne": exclude_id}
        if not await collection.find_one(query, {"_id": 1}):
            return slug
        slug, n = f"{root}-{n}", n + 1


def aware(doc: dict, *fields: str) -> dict:
    """motor returns naive UTC datetimes; tag them so they serialise with an offset."""
    for f in fields:
        v = doc.get(f)
        if isinstance(v, datetime) and v.tzinfo is None:
            doc[f] = v.replace(tzinfo=timezone.utc)
    return doc
