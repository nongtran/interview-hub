# Repository Rules — interview-hub

## Auto-Commit & Publish GitHub Pages on Changes

Whenever you complete code, curriculum, diagram, Q&A, or configuration changes in this repository (unless the user explicitly asks not to commit/push, or you are in read-only planning mode):

1. **Verify Before Committing**:
   - Run TypeScript check and the GitHub Pages production build using Node 22+:
     - `npm run lint`
     - `npm run build:pages`
   - Do not commit or push if either command fails.

2. **Stage & Commit Cleanly**:
   - Check `git status` and stage only intended project changes (never stage secrets, `.env` files, or build artifacts ignored by `.gitignore`).
   - Use a clear Conventional Commit message (e.g., `feat(lessons): ...`, `fix(ui): ...`, `chore(rules): ...`).

3. **Publish to GitHub Pages**:
   - Push to `origin main` (`git push origin main`), which automatically triggers `.github/workflows/deploy-pages.yml` to build and deploy the updated site to GitHub Pages.
   - Report the commit SHA and confirm that the GitHub Pages deployment workflow was triggered.
