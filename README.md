# Rachid | Software Engineer & Game Developer

Portfolio of Abdoul Rachid Lengane. English is the default language. Portuguese and French use the same pages.

The public project list comes from the GitHub profile [abdoulrl2028-cloud-Dev](https://github.com/abdoulrl2028-cloud-Dev). Descriptions stay with what those repositories publish. Unreal Engine pages are marked Planned because that profile has no public Unreal repository. No degree, certification, employment history, trailer, or screenshot is invented. Live demo buttons exist only for three URLs that responded successfully when this site was built:

- https://devjobs-peach-six.vercel.app
- https://mobile-digital-products.vercel.app
- https://abdoulrl2028-cloud-dev.github.io/meu-site-empresa/

Course forks are not listed as original products. Repositories without a description are not turned into case studies.

## Run locally

The site is `web` (Next.js). The API is `services/api` (FastAPI). The site still renders the committed catalog if the API is stopped. Contact storage, admin edits, and uploads need the API.

```bash
cd web
npm install
npm run dev
```

```bash
cd services/api
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env
# Set SESSION_SECRET, ADMIN_EMAIL, and ADMIN_PASSWORD.
# ADMIN_EMAIL must be a full address such as you@example.com.
# ADMIN_PASSWORD must be at least 12 characters and must not be a placeholder.
.venv/bin/uvicorn app.main:app --reload --port 8000
```

Create `web/.env.local`:

```
API_INTERNAL_URL=http://127.0.0.1:8000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Open http://localhost:3000. The admin sign-in is `/en/admin/login`.

SQLite is the default database. Redis is used for rate limits when `REDIS_URL` is set; otherwise the API keeps the limit in memory. SMTP is used only when `SMTP_HOST`, `SMTP_FROM`, and `CONTACT_TO` are set. Until then, a contact message is stored and the form says it was not emailed.

## Checks

```bash
cd web && npm test && npm run lint && npm run build
cd services/api && .venv/bin/pytest
```

## Docker

`docker compose up --build` expects a root `.env` based on `.env.example`. Postgres and Redis in that file are for local containers. The database password there is only for that local Postgres service.

## Deploy

The web app can go to Vercel from the `web` directory. Set `API_INTERNAL_URL` to the public or private URL of the FastAPI service and `NEXT_PUBLIC_SITE_URL` to the site origin. Run the API with `SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `DATABASE_URL`. Put uploads on persistent disk. Do not commit `.env`.

This repository's running API is FastAPI. Java, ASP.NET Core, and Node.js appear as public repositories in the catalog, not as extra servers for this website.
