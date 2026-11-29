"""Store settings, image uploads, users/roles and the dynamic sitemap."""

import uuid
from datetime import datetime, timezone
from xml.sax.saxutils import escape

from bson import Binary
from fastapi import APIRouter, Depends, File, HTTPException, Request, Response, UploadFile
from pydantic import BaseModel

from lib.db import db
from lib.roles import IN_ENV, RANK, ROLES, current_member, effective_role, require_admin
from models.catalog import UploadOut
from models.settings import StoreSettings

router = APIRouter()

MAX_UPLOAD = 5 * 1024 * 1024
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}


# ---------- Settings ----------
@router.get("/settings", response_model=StoreSettings)
async def get_settings():
    doc = await db.settings.find_one({"id": "store"}, {"_id": 0, "id": 0})
    return StoreSettings(**(doc or {}))


@router.put("/admin/settings", response_model=StoreSettings)
async def update_settings(body: StoreSettings, _: dict = Depends(require_admin)):
    await db.settings.update_one({"id": "store"}, {"$set": body.model_dump()}, upsert=True)
    return body


# ---------- Uploads ----------
@router.post("/admin/uploads", response_model=UploadOut, status_code=201)
async def upload_image(file: UploadFile = File(...), _: dict = Depends(require_admin)):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Please upload a JPG, PNG, WEBP or GIF image")
    data = await file.read(MAX_UPLOAD + 1)
    if len(data) > MAX_UPLOAD:
        raise HTTPException(status_code=413, detail="Image must be 5 MB or smaller")
    image_id = str(uuid.uuid4())
    await db.images.insert_one({
        "id": image_id, "content_type": file.content_type, "data": Binary(data),
        "filename": file.filename or "", "created_at": datetime.now(timezone.utc),
    })
    return UploadOut(id=image_id, url=f"/api/images/{image_id}")


@router.get("/images/{image_id}")
async def get_image(image_id: str):
    doc = await db.images.find_one({"id": image_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Image not found")
    return Response(content=bytes(doc["data"]), media_type=doc["content_type"],
                    headers={"Cache-Control": "public, max-age=31536000, immutable"})


# ---------- Users & roles ----------
class Me(BaseModel):
    user_id: str
    role: str
    email: str = ""
    name: str = ""


class UserRow(BaseModel):
    user_id: str
    role: str
    email: str = ""
    name: str = ""


class UsersOut(BaseModel):
    roles: list[str]
    users: list[UserRow]


class RoleIn(BaseModel):
    role: str


@router.get("/me", response_model=Me)
async def me(member: dict = Depends(current_member)):
    return Me(**{k: member.get(k, "") for k in ("user_id", "role", "email", "name")})


@router.get("/users", response_model=UsersOut)
async def list_users(admin: dict = Depends(require_admin)):
    people = await db.users.find(IN_ENV, {"_id": 0}).to_list(1000)
    return UsersOut(
        roles=[r for r in ROLES if RANK[r] <= RANK[admin["role"]]],
        users=[UserRow(user_id=p["user_id"], role=effective_role(p.get("role")),
                       email=p.get("email", ""), name=p.get("name", "")) for p in people],
    )


@router.patch("/users/{user_id}/role", response_model=RoleIn)
async def set_role(user_id: str, body: RoleIn, admin: dict = Depends(require_admin)):
    if body.role not in ROLES or RANK[body.role] > RANK[admin["role"]]:
        raise HTTPException(status_code=403, detail="Not allowed")
    target = await db.users.find_one({"user_id": user_id, **IN_ENV}, {"_id": 0})
    if target is None:
        raise HTTPException(status_code=404, detail="Not found")
    if (effective_role(target.get("role")) == "admin" and body.role != "admin"
            and await db.users.count_documents({"role": "admin", **IN_ENV}) <= 1):
        raise HTTPException(status_code=409, detail="Keep at least one admin")
    await db.users.update_one({"user_id": user_id}, {"$set": {"role": body.role}})
    return RoleIn(role=body.role)


# ---------- Sitemap ----------
STATIC_PATHS = ["/", "/products", "/about", "/home-delivery", "/contact", "/privacy-policy", "/terms-and-conditions"]


@router.get("/sitemap.xml")
async def sitemap(request: Request):
    host = (request.headers.get("x-forwarded-host") or request.headers.get("host", "")).split(",")[0].strip()
    base = f"https://{host}"
    paths = list(STATIC_PATHS)
    paths += [f"/category/{c['slug']}" for c in await db.categories.find({}, {"slug": 1}).to_list(200)]
    paths += [f"/product/{p['slug']}" for p in await db.products.find({}, {"slug": 1}).to_list(5000)]
    urls = "".join(f"<url><loc>{escape(base + p)}</loc></url>" for p in paths)
    xml = f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>'
    return Response(content=xml, media_type="application/xml")
