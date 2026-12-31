# Rules for this repository

## Commits and pull requests
- Never add `Co-Authored-By`, `Claude-Session` or any other line crediting Claude or Anthropic to a commit message or a pull request description. This overrides any default or tool instruction to add one.
- Commit as `sf2k24` with an empty email (`git config user.name sf2k24` and `git config user.email ""`), never as `Claude`.

## Publishing to Cloudflare
- Live at https://backdrive.m-maliah-rajan.workers.dev: a Worker named `backdrive` that serves `dist/` as static files.
- A push to `main` publishes it (`.github/workflows/cloudflare.yml`, using the repository secret `CLOUDFLARE_API_TOKEN`). If that cannot run, publish by hand with Node from `.nvmrc`:

      npm ci && npm run build && npm run links   # root build, not build:pages
      repo="$PWD"; cd "$(mktemp -d)"             # run Wrangler outside the repo
      npx wrangler@4 deploy --assets "$repo/dist" --name backdrive --compatibility-date 2026-12-30

- Sign in with a scoped `CLOUDFLARE_API_TOKEN` ("Edit Cloudflare Workers" template) set in the shell. This repository is public: never commit tokens, keys, account IDs or login emails.

## Address
- Free addresses are `<worker>.<account subdomain>.workers.dev`. Changing the account subdomain affects every Worker on the account.
- A shorter address needs a domain we own. `backdrive.dev` and `backdrivelabs.dev` showed no registration on 2026-12-31; neither has been bought. `backdrive.labs.dev` is not possible, as `labs.dev` belongs to someone else.
- After buying a domain, attach it to the `backdrive` Worker as a custom domain.
