"""Serve the built storefront and API on Render's public HTTP port."""

import os
from pathlib import Path

from starlette.datastructures import Headers
from starlette.exceptions import HTTPException
from starlette.staticfiles import StaticFiles

from server import app

DIST_DIR = Path(__file__).resolve().parent.parent / "frontend" / "dist"

if public_url := os.environ.get("RENDER_EXTERNAL_URL"):
    os.environ.setdefault("SITE_URL", public_url)


class StorefrontFiles(StaticFiles):
    async def get_response(self, path, scope):
        if path == "api" or path.startswith("api/"):
            raise HTTPException(status_code=404)

        try:
            return await super().get_response(path, scope)
        except HTTPException as exc:
            accepts_html = "text/html" in Headers(scope=scope).get("accept", "")
            if exc.status_code != 404 or not accepts_html or Path(path).suffix:
                raise
            return await super().get_response("index.html", scope)


app.mount("/", StorefrontFiles(directory=DIST_DIR, html=True), name="storefront")
