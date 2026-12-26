"""Test helper: create Clerk dev test users (admin + member) and print a session token / sign-in ticket.
Usage: cd /app/backend && python tests/clerk_test_users.py   (writes /tmp/clerk_tokens.json)"""

import asyncio
import json
import os
import sys
import urllib.error
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from dotenv import load_dotenv  # noqa: E402

load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env"))
from lib.db import db  # noqa: E402

SK = os.environ["CLERK_SECRET_KEY"]
USERS = {"admin": "kms-admin+clerk_test@example.com", "member": "kms-member+clerk_test@example.com"}
PASSWORD = "Kms-Test-pass-2026!"


def bapi(path, body=None, method="POST"):
    req = urllib.request.Request("https://api.clerk.com/v1" + path, data=json.dumps(body).encode() if body is not None else None, method=method,
                                 headers={"Authorization": "Bearer " + SK, "Content-Type": "application/json", "User-Agent": "kumar-medical-store-test"})
    return json.load(urllib.request.urlopen(req))


def get_or_create(email):
    found = bapi(f"/users?email_address={urllib.parse.quote(email)}", method="GET")
    if found:
        return found[0]
    return bapi("/users", {"email_address": [email], "password": PASSWORD, "skip_password_checks": True})


async def main():
    out = {}
    for role, email in USERS.items():
        u = get_or_create(email)
        await db.users.update_one({"user_id": u["id"]}, {"$set": {"user_id": u["id"], "role": role, "env": "preview", "email": email}}, upsert=True)
        s = bapi("/sessions", {"user_id": u["id"]})
        token = bapi(f"/sessions/{s['id']}/tokens", {"expires_in_seconds": 3600})["jwt"]
        ticket = bapi("/sign_in_tokens", {"user_id": u["id"], "expires_in_seconds": 3600})["token"]
        out[role] = {"user_id": u["id"], "email": email, "token": token, "ticket": ticket}
    with open("/tmp/clerk_tokens.json", "w") as f:
        json.dump(out, f)
    print("ok", {k: v["user_id"] for k, v in out.items()})


if __name__ == "__main__":
    import urllib.parse  # noqa: F401
    asyncio.run(main())
