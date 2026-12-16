# Caliber — Technical Interview Studio

Mock technical interview studio with real-time AI rubric feedback, study lessons, and question bank across Java & Spring, System Design, Algorithms, DevOps, and AWS.

## Local Development

```bash
npm install
cp .env.example .env
# Set GEMINI_API_KEY in .env
npm run dev
```

## Deploy to Vercel

Vercel deploys both the static Vite frontend (`dist/`) and the Express `/api/*` serverless backend (`api/index.ts`) via `vercel.json`.

1. Import this repository in [Vercel](https://vercel.com/new) (or run `vercel` from the CLI).
2. Add the environment variable:
   - `GEMINI_API_KEY` — your Google Gemini API key (required)
   - `GEMINI_MODEL` — optional model override
   - `CORS_ORIGIN` — optional CORS origin restriction (defaults to `*`)
3. Deploy. All `/api/*` routes run server-side with your `GEMINI_API_KEY`.

## Deploy to GitHub Pages

A GitHub Actions workflow is included at `.github/workflows/deploy-pages.yml`.

1. In your GitHub repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Push to `main` (or trigger **Deploy to GitHub Pages** manually from the **Actions** tab).
   - The workflow automatically builds with `VITE_BASE_PATH=/<repo-name>/` and generates `404.html`.
3. Because GitHub Pages is static-only (no backend server):
   - **Tracks, Lessons, Question Bank, and Session History** work immediately without any API key.
   - For **AI Mock Interviews & Lesson Tutor**, either:
     - Click **AI Settings** in the top bar and enter your own Gemini API key (**Browser BYOK**, stored only in your browser's `localStorage`), **or**
     - Connect your deployed Vercel backend by setting the GitHub repository variable `VITE_API_BASE_URL` (e.g., `https://your-project.vercel.app`) or entering it in **AI Settings**.
