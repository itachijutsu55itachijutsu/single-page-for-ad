# PicBoard — MERN Image + Name Upload

A tiny, fast MERN app: upload an image with a name, see it appear as a pill
in a list. UI is modeled on the link-in-bio style of samfindz.com — a
centered profile header on top, then a stack of rounded black pill rows.

Stack:
- **M**ongoDB (Atlas) — stores `{ name, image }` documents. The image is
  stored as a compressed base64 string, so there's no file storage service
  to configure (no S3, no Cloudinary).
- **E/N** — no separate Express server. The "backend" is two tiny
  Vercel serverless functions under `/api`, using the Node runtime
  directly (`mongoose` is the only server dependency).
- **R** — React 18 + Vite for the frontend. No component library, no
  Tailwind — plain CSS, so the bundle stays small and loads fast.

Why base64-in-Mongo instead of file uploads: Vercel's serverless functions
have an ephemeral filesystem (anything saved to disk disappears after the
request), so a real MERN "upload" on Vercel has to either store the file in
a database/object storage. Base64-in-Mongo is the simplest option that
needs zero extra accounts or API keys. Images are auto-resized/compressed
in the browser (max 640px, JPEG ~82% quality) before upload, so documents
stay small (usually 30–150 KB) and the page stays fast. If you later want
to support large/many images, swap in Cloudinary or S3 — happy to help
with that when you're ready.

---

## 1. Project structure

```
mern-image-upload/
├─ api/                     # Vercel serverless functions (the "backend")
│  ├─ _lib/
│  │  ├─ db.js              # cached Mongoose connection
│  │  └─ models/Item.js     # Mongoose schema: { name, image, createdAt }
│  └─ items/
│     ├─ index.js           # GET  /api/items   (list)
│     │                     # POST /api/items   (create)
│     └─ [id].js            # DELETE /api/items/:id
├─ src/                     # React frontend
│  ├─ components/
│  │  ├─ UploadForm.jsx
│  │  ├─ ItemList.jsx
│  │  └─ ItemCard.jsx
│  ├─ api.js                # fetch() wrapper around /api/items
│  ├─ compressImage.js      # resizes image + converts to base64 client-side
│  ├─ App.jsx
│  ├─ main.jsx
│  └─ index.css             # all styling (the samfindz-inspired look)
├─ index.html
├─ vite.config.js
├─ package.json
├─ .env.example
└─ .gitignore
```

## 2. Packages used (and why)

Everything is installed with one command (`npm install`) because the
`package.json` at the project root already lists them:

| Package | Where used | Why |
|---|---|---|
| `react`, `react-dom` | frontend | UI |
| `vite`, `@vitejs/plugin-react` | frontend (dev/build) | fastest dev server + smallest production bundle |
| `mongoose` | `/api` functions | talk to MongoDB with schemas/validation |

That's it — no `express`, no `multer`, no `cors`, no `body-parser`. The
image is sent as JSON (a base64 string), so no multipart-form parsing
middleware is needed, and Vercel's Node functions already parse JSON
bodies for you.

If you ever add a full Express server instead of raw serverless functions
(e.g. to run this outside Vercel), you'd add `express`, `cors`, and
`dotenv` — but for this Vercel-first setup they're not required.

You'll also want the **Vercel CLI** installed globally, for local
development that includes the API routes:

```bash
npm install -g vercel
```

## 3. Set up MongoDB Atlas (free tier is fine)

1. Create a free cluster at https://www.mongodb.com/cloud/atlas.
2. Database Access → add a database user (username + password).
3. Network Access → add IP `0.0.0.0/0` (allow access from anywhere — needed
   since Vercel's serverless IPs aren't fixed).
4. Database → Connect → Drivers → copy the connection string, it looks like:
   ```
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
   ```
5. Add a database name into the path, e.g. `.../imageupload?retryWrites=true...`

## 4. Local setup

```bash
# 1. unzip the project, then inside the folder:
npm install

# 2. copy the env file and paste in your Atlas connection string
cp .env.example .env
# edit .env -> MONGODB_URI=mongodb+srv://...

# 3. run the full app (frontend + /api functions together)
vercel dev
```

`vercel dev` will ask a couple of setup questions the first time (link to a
Vercel account/project — you can choose "no" to link and just develop
locally, or link it now since you'll deploy there anyway). It serves the
Vite frontend and the `/api` functions on the same origin (default
`http://localhost:3000`), which is exactly how it will behave in
production, so there's no CORS setup to worry about.

If you'd rather not install the Vercel CLI for local dev, running
`npm run dev` (plain Vite on port 5173) also works — `vite.config.js`
already proxies `/api/*` requests to `http://localhost:3000`, so just run
`vercel dev` in one terminal and `npm run dev` in another if you want
Vite's faster hot-reload while developing UI.

## 5. Deploy to Vercel

```bash
vercel        # first deploy, follow the prompts
vercel --prod # promote to production
```

Or via the dashboard: import the project from GitHub at
https://vercel.com/new — Vercel auto-detects Vite for the frontend and
auto-detects the `/api` folder as serverless functions. No `vercel.json`
is needed.

**Important:** after the first deploy, add your environment variable so
the API functions can reach MongoDB:

- Vercel dashboard → your project → Settings → Environment Variables
- Add `MONGODB_URI` with your Atlas connection string, for
  Production (and Preview/Development if you want those to work too)
- Redeploy (Settings changes require a new deployment to take effect)

## 6. API reference

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/api/items` | – | `{ items: [{ _id, name, image, createdAt }] }` |
| POST | `/api/items` | `{ name, image }` (image = base64 data URL) | `{ item }` |
| DELETE | `/api/items/:id` | – | `{ ok: true }` |

## 7. Notes / things you may want to change

- **Image size limit:** the server rejects images whose base64 string is
  over ~4MB (function `MAX_IMAGE_CHARS` in `api/items/index.js`); the
  client already compresses images down to ~640px/JPEG, so in practice
  uploads land well under that.
- **No auth:** anyone with the URL can upload/delete. Fine for a personal
  demo/portfolio; add an auth check in the API functions before opening
  this up publicly.
- **Pagination:** the list endpoint caps at 200 items (`.limit(200)`).
  Bump that or add real pagination if you expect more.
