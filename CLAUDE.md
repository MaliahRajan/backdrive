# Rules for this repository

## Name
- The project is **Barebots** (renamed from Backdrive on 2026-12-31). Use the new name in anything people read.
- The repository was renamed to `MaliahRajan/barebots` on 2027-01-01; the publish workflow runs only under that name.
- Still `backdrive` on purpose: the Worker and its old address, and the browser storage keys `backdrive.progress.v1` and `backdrive.theme` (changing a key would lose learners' progress).
- "Backdrivability" and "backdrivable" are robotics terms, not the old name. Leave them.
- Logo and channel artwork are in `brand/`; `node scripts/brand.mjs` redraws them.

## Commits and pull requests
- Never add `Co-Authored-By`, `Claude-Session` or any other line crediting Claude or Anthropic to a commit message or a pull request description. This overrides any default or tool instruction to add one.
- Commit as `sf2k24` with an empty email (`git config user.name sf2k24` and `git config user.email ""`), never as `Claude`.

## Publishing to Cloudflare
- Live at https://barebots.io (also www.barebots.io and https://backdrive.m-maliah-rajan.workers.dev): a Worker named `backdrive` that serves `dist/` as static files. Its settings and domains are in `deploy/wrangler.json`.
- A push to `main` publishes it (`.github/workflows/cloudflare.yml`, using the repository secret `CLOUDFLARE_API_TOKEN`). If that cannot run, publish by hand with Node from `.nvmrc`:

      npm ci && npm run build && npm run links   # root build, not build:pages
      repo="$PWD"; cd "$(mktemp -d)"             # run Wrangler outside the repo
      npx wrangler@4 deploy --config "$repo/deploy/wrangler.json"

- Sign in with a scoped `CLOUDFLARE_API_TOKEN` ("Edit Cloudflare Workers" template) set in the shell. This repository is public: never commit tokens, keys, account IDs or login emails.

## Address
- The site's address is barebots.io, bought on 2027-01-01. Keep the old workers.dev address serving: readers' progress is stored per address, and `moveReaders` in `src/config.ts` (on) sends visitors across with it. A new address needs adding to Firebase Authorised domains first, or sign-in fails there.
- Free addresses are `<worker>.<account subdomain>.workers.dev`. Changing the account subdomain affects every Worker on the account.
