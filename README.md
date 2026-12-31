# Caliber — Technical Interview Studio

Production-grade technical interview studio with interactive learning paths, Senior/Staff/Principal Q&A with Leitner SRS flashcards, curated study guides, and real-time AI mock interviews with rubric feedback across Java & Spring, System Design, Agentic AI, FDE, GenAI, Design Patterns, Algorithms, DevOps, and AWS.

## Architecture (Cloudflare Free Tier)

- **Static Hosting + API Backend**: Single **Cloudflare Worker with Static Assets** (`wrangler.jsonc`) serving the Vite React SPA (`dist/`) with unlimited free static requests and routing `/api/*` to a lightweight **Hono** Worker (`worker/index.ts`).
- **Database**: **Cloudflare D1** (Serverless SQLite, `migrations/0001_initial.sql`) storing users, OAuth links, HttpOnly sessions, synced study progress, Leitner SRS cards, question notes, completed mock interview sessions, and per-IP/per-user AI rate limits.
- **Authentication**: Passwordless **GitHub & Google OAuth 2.0 (PKCE S256)** with HttpOnly cookies and automatic guest-to-cloud progress merge on sign-in.
- **Hybrid AI Access**: Guests get a rate-limited free tier (`15 req/hr`) via server-side `GEMINI_API_KEY`; signed-in users get `60 req/hr`; anyone can override with Browser **BYOK** in **AI & Backup**.
- **Fallback Hosting**: GitHub Pages static deployment (`.github/workflows/deploy-pages.yml`) remains fully supported (`npm run build:pages`).

---

## Local Development

Requires **Node.js 22+**.

### 1. Cloudflare Workers + Local D1 (Recommended)

```bash
npm install
cp .dev.vars.example .dev.vars
# Add GEMINI_API_KEY (and optional GitHub/Google OAuth keys) in .dev.vars

# Initialize local SQLite D1 schema
npm run db:migrate:local

# Build SPA + run Cloudflare Worker locally with D1 bindings
npm run dev:worker
```

### 2. Fast Vite HMR Mode (Local Express Dev Server)

```bash
cp .env.example .env
# Set GEMINI_API_KEY in .env
npm run dev
```

---

## Deploy to Cloudflare (Free Tier)

1. **Authenticate Wrangler** (one-time):
   ```bash
   npx wrangler login
   ```
2. **Create the D1 Database** and paste the returned `database_id` into `wrangler.jsonc`:
   ```bash
   npx wrangler d1 create caliber-db
   ```
3. **Apply D1 Migrations to Production**:
   ```bash
   npm run db:migrate:remote
   ```
4. **Configure Production Secrets**:
   ```bash
   npx wrangler secret put GEMINI_API_KEY
   npx wrangler secret put IP_HASH_SALT

   # Optional: enable one-click OAuth cloud sync
   npx wrangler secret put GITHUB_CLIENT_ID
   npx wrangler secret put GITHUB_CLIENT_SECRET
   npx wrangler secret put GOOGLE_CLIENT_ID
   npx wrangler secret put GOOGLE_CLIENT_SECRET
   ```
   Set OAuth callback URLs in your GitHub/Google app settings to:
   - `https://<your-worker-or-custom-domain>/api/auth/callback/github`
   - `https://<your-worker-or-custom-domain>/api/auth/callback/google`
5. **Deploy**:
   ```bash
   npm run deploy:cf
   ```
6. **Automated CI/CD (GitHub Actions)**:
   Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` to your repository's **Settings → Secrets and variables → Actions** to enable `.github/workflows/deploy-cloudflare.yml` on every push to `main`.

---

## Deploy to GitHub Pages (Static Fallback)

`.github/workflows/deploy-pages.yml` automatically builds and publishes the static SPA (`npm run build:pages`) on push to `main`.

- **Tracks, Lessons, Question Bank, SRS & Session History** work offline in `localStorage`.
- To connect GitHub Pages to your deployed Cloudflare Worker API, set GitHub Actions variable `VITE_API_BASE_URL` to your Worker URL and set `CORS_ORIGIN="https://<username>.github.io"` in `wrangler.jsonc`.
