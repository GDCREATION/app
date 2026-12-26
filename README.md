# Kumar Medical Store

A React and TypeScript storefront with a FastAPI and MongoDB backend. The public catalog and enquiry forms work without a customer account. Clerk handles sign-in for the admin area and MongoDB stores the app's roles.

## Run locally

Use Node.js 22.12+ (22 LTS), Yarn Classic, Python 3.13, and a running MongoDB. Copy `backend/.env.example` to `backend/.env` on a fresh checkout, then set the MongoDB connection, database name, and Clerk development keys for your environment. Keep the existing `.env` if this checkout is already configured.

```sh
python3.13 -m venv .venv
.venv/bin/python -m pip install -r backend/requirements.txt
cd backend
../.venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 8001 --reload
```

In another terminal, from the repository root:

```sh
cd frontend
yarn install --frozen-lockfile
yarn dev
```

Open http://localhost:3000. Vite proxies `/api` to FastAPI on port 8001. Set `ADMIN_EMAIL` to the verified email that should receive admin access on first sign-in. If the user already has a role in MongoDB, an existing admin can change it in the Users tab.

## Verify locally

```sh
(cd backend && ../.venv/bin/python -m pytest)
(cd frontend && yarn lint && yarn build)
```

The backend smoke tests exercise API identity, signed-out access, cart validation, and file parsing in process. Use the [migration and release checklist](MIGRATION.md) to verify the connected app, production routing, and migrated data.

## Deploy independently

Serve `frontend/dist` over HTTPS. Route `/api/*` to FastAPI before applying the SPA fallback to `index.html`, including direct requests to `/admin`, `/sign-in`, and product URLs. Configure your reverse proxy to preserve the public host and set forwarded headers. Set `CORS_ORIGINS` and `SITE_URL` to the public HTTPS origin. Serve the dynamic sitemap at `/api/sitemap.xml` and submit that URL for the new domain. Use separate MongoDB databases and Clerk instances for staging and production.
