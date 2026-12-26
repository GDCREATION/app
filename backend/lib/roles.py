"""Roles: the role list is code; each person's role is a `users` doc keyed by Clerk user_id."""

import os
from datetime import datetime, timezone

import requests
from fastapi import Depends, HTTPException
from pymongo import ReturnDocument
from starlette.concurrency import run_in_threadpool

try:
    from backend.clerk_auth import require_user
except ModuleNotFoundError:
    from clerk_auth import require_user

from lib.db import db

# Highest first; keep `admin`.
ROLES = ["admin", "member"]
DEFAULT_ROLE = "member"
RETIRED_ROLES: dict[str, str] = {}  # removed role -> role its people move to; keep entries
RANK = {r: len(ROLES) - i for i, r in enumerate(ROLES)}

# Which Clerk instance signed the person in: the first publish copies preview users into Live's database.
ENV = "live" if os.environ.get("CLERK_PUBLISHABLE_KEY", "").startswith("pk_live_") else "preview"
IN_ENV = {"env": {"$in": [ENV, None]}}


def effective_role(role) -> str:
    role = RETIRED_ROLES.get(role, role)
    return role if role in ROLES else DEFAULT_ROLE


async def move_retired_roles() -> None:  # Preview on restart, Live on the next publish
    for old, new in RETIRED_ROLES.items():
        await db.users.update_many({"role": old}, {"$set": {"role": new}})


def _clerk_user(user_id: str) -> dict:  # one Clerk lookup on first sign-in, never per request
    r = requests.get(
        f"https://api.clerk.com/v1/users/{user_id}", timeout=10,
        headers={"Authorization": f"Bearer {os.environ['CLERK_SECRET_KEY']}", "User-Agent": "kumar-medical-store"},
    )
    r.raise_for_status()
    return r.json()


def _is_admin_email(data: dict) -> bool:
    admins = {e.strip().lower() for e in os.environ.get("ADMIN_EMAIL", "").split(",") if e.strip()}
    return any(
        e["email_address"].lower() in admins and (e.get("verification") or {}).get("status") == "verified"
        for e in data.get("email_addresses", [])
    )


def _profile(data: dict) -> dict:
    emails = data.get("email_addresses", [])
    primary = next((e for e in emails if e.get("id") == data.get("primary_email_address_id")), emails[0] if emails else None)
    name = " ".join(x for x in [data.get("first_name"), data.get("last_name")] if x)
    return {"email": primary["email_address"] if primary else "", "name": name}


async def current_member(user: dict = Depends(require_user)) -> dict:
    uid = user["user_id"]
    member = await db.users.find_one({"user_id": uid}, {"_id": 0})
    if member is None or not member.get("role"):  # first sign-in, or a user from before roles existed
        data = await run_in_threadpool(_clerk_user, uid)
        role = "admin" if _is_admin_email(data) else DEFAULT_ROLE
        profile = _profile(data)
        await db.users.update_one({"user_id": uid, "role": {"$in": [None, ""]}}, {"$set": {"role": role, **profile}})
        member = await db.users.find_one_and_update(
            {"user_id": uid},
            {"$setOnInsert": {"user_id": uid, "role": role, **profile, "created_at": datetime.now(timezone.utc)}},
            upsert=True, projection={"_id": 0}, return_document=ReturnDocument.AFTER,
        )
    if member.get("env") != ENV:
        await db.users.update_one({"user_id": uid}, {"$set": {"env": ENV}})
    return {**member, "env": ENV, "role": effective_role(member.get("role"))}


def require_role(*roles: str):
    async def check(member: dict = Depends(current_member)) -> dict:
        if member["role"] not in roles:
            raise HTTPException(status_code=403, detail="Not allowed")
        return member
    return check


require_admin = require_role("admin")
