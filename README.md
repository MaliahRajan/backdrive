# backdrive

A robotics course of 17 modules and 173 lessons (status in docs/curriculum.md), with a walking robot you can drive in the browser.

## Run it

    nvm use          # Node 22.24.0, see .nvmrc
    npm install
    npm run dev      # http://localhost:4321

## Check it

    npm test                 # lab maths, progress and practice scheduling
    npm run check            # types
    npm run build            # static site in dist/
    npm run links            # internal links and anchors (after build)
    npm run test:e2e         # browser and accessibility tests (after build; uses Google Chrome)

## Accounts and payments

`npm run dev` shows the site without a server. For sign-in, sync, paywall and checkout:

    cp .dev.vars.example .dev.vars   # then set BETTER_AUTH_SECRET
    npm run dev:full                 # http://localhost:8787
    npm run test:server              # uses its own throwaway database and a fake Razorpay

Free pages are listed in `src/lib/access.ts` (also the price). Add any new paid area to `gate()`.
Practice questions, the glossary and the lab scripts are public by design.

### Going live

1. `npx wrangler login`, then `npx wrangler d1 create backdrive` and put the id in `wrangler.jsonc`.
2. `npm run build && npx wrangler d1 migrations apply backdrive --remote && npx wrangler deploy`
3. Google Cloud console: create an OAuth web client with redirect URI
   `https://<your domain>/api/auth/callback/google`.
4. Razorpay dashboard: get test keys, turn on automatic capture, and add a webhook to
   `https://<your domain>/api/webhook` for `order.paid` and `refund.processed`.
5. Set each secret with `npx wrangler secret put NAME`: `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`,
   `GOOGLE_CLIENT_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`.
   Never set `ALLOW_PASSWORD` or `RAZORPAY_API` in production.
6. Fill in the [brackets] on `/terms`, `/privacy` and `/refunds`.
7. Buy once with test keys before switching to live keys.

## Duck Lab (`/lab`)

The real Microduck walking policy and MuJoCo physics, running in the browser (about 6 MB
compressed, downloaded only when the visitor presses the button). Policy and model are
Apache 2.0: keep `public/sim/NOTICE.txt` and `LICENSE.txt` with them. **Do not add the 3D
meshes from `microduck_rl`**: they are non-commercial. To rebuild the model:
`python3 -I scripts/make_sim_model.py <robot_walk.xml> <folder with sole_*.stl>`.

## Edit it

| What | Where |
| --- | --- |
| Name, tagline, stages | `src/config.ts` |
| Lesson text | `src/content/lessons/*.mdx` |
| Quiz questions | `src/data/quiz/*.ts` (`right` is shuffled at build time) |
| Project guides | `src/content/projects/*.mdx` |
| Labs | `src/labs/ui/` (screen), `src/labs/logic/` (tested maths) |
| Virtual Arduino Uno | programs in `lesson-code/*/uno_*.cpp`; run `npm run firmware` after a change (needs `gcc-avr` and `avr-libc`); `src/labs/logic/uno.ts` |
| Folder artwork | `src/components/art/skills.ts` |
| Colours and type | `src/styles/tokens.css` |

Progress is stored in the browser only, through `src/lib/progress.ts`.
