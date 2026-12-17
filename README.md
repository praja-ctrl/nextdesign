# Skyline Properties – Next.js website + admin panel

Everything is Next.js 15 (App Router): the public site (React server components), the admin panel (React client app)
and the backend (route handlers under `app/api`). No separate server and no database.

## Run
    npm install
    npm run dev                 # development  → http://localhost:3000
    npm run build && npm start  # production   (PORT=8080 npm start -- -p 8080 to change port)

* Website: `/`      * Admin: `/admin`  – first login **admin / admin123** (change it in *Site settings → Admin account*)

Requires Node 18.18+.

## Where things are
| Path | What |
|---|---|
| `app/(site)/` | Public page + layout (global colours, font, SEO from the admin settings) |
| `app/(admin)/admin/` | Admin entry; UI lives in `components/admin/` |
| `app/api/**` | Backend: login, subscribe, sections CRUD / reorder / duplicate, settings, account, media upload, subscribers |
| `app/uploads/[...path]` | Serves uploaded images from disk |
| `components/site/` | One React component per section type; `SearchBar` + `PropertyGrid` + `FilterContext` power the filters |
| `lib/schemas.js` | **Section definitions** – editable fields + default content. Add a new section type here (and a component in `components/site/Sections.jsx`) and it appears in the admin automatically |
| `lib/store.js` | Storage layer: Redis + Blob on Vercel, JSON files in `data/` locally |
| `public/uploads/` | The images cut from your design (starter images) |

## Deploy on Vercel
Vercel's disk is read-only, so content must live in a database. The project supports any of these (auto-detected):
* **Redis** via `REDIS_URL` (Vercel Storage → Redis / Redis Cloud) – stores content **and** uploaded images (max 3 MB each). Simplest setup.
* **Upstash REST** via `KV_REST_API_URL` + `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL/TOKEN`).
* **Vercel Blob** (`BLOB_READ_WRITE_TOKEN`) – optional, for images only (max 4 MB each).
Locally, with none of these set, it uses the `data/` folder.

1. Push to GitHub and import in Vercel (Next.js is detected automatically).
2. Project → **Storage**: connect a Redis database. 3. **Settings → Environment Variables**: add `ADMIN_USER` and `ADMIN_PASSWORD`.
4. **Redeploy**, then open `/api/health` (should say `"storage": "ok (redis)"`) and `/admin`.

The first visit seeds the default content. The starter images are bundled in `public/uploads` and can't be deleted from the media library.

## Other hosting
Any Node host with a normal disk works without Redis/Blob: keep the `data/` folder on persistent storage
(or set `DATA_DIR` / `UPLOAD_DIR`).

## Admin features
* **Page sections** – drag to reorder, show/hide, edit, duplicate, delete, add new (16 section types)
* **Navigation menu** – logo, menu items + dropdown sub-items, phone button
* **Search filters** – add/remove filters and options; pick the property field each filter checks and how (text contains / equals / number range)
* **Footer**, **Media library**, **Subscribers** (+CSV), **Site settings** (SEO, colours, font, custom CSS, head code, login)
* Every text, image, link, rating and colour in every section is editable, including adding/removing individual cards, agents, steps and links.
