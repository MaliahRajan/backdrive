# Barebots

A free, open-source robotics course of 17 modules and 173 lessons (status in docs/curriculum.md), with a walking robot you can drive in the browser.

**Read it at https://backdrive.m-maliah-rajan.workers.dev** and watch at https://www.youtube.com/@bare-bots

Barebots was called Backdrive until December 2026. The repository, the web address and the names of the saved
progress in the browser still use the old name, so that links and progress keep working.

No robotics engineer has reviewed the safety advice in the lessons. Treat it with care around real hardware.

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

## Publish it

The site is plain files. A push to `main` tests it, builds it and publishes `dist/` to Cloudflare as a
Worker named `backdrive` (`.github/workflows/cloudflare.yml`). The repository needs the secret
`CLOUDFLARE_API_TOKEN`. In your own copy, change the repository name and the site address in that file.

At the root of a domain, `npm run build` is enough for any host. If your copy is served from a folder,
change the folder in `build:pages` in `package.json` and build with that.

In scripts, write site paths with `import.meta.env.BASE_URL`. Links in pages can stay as `/learn`:
`scripts/base-path.mjs` prefixes them after the build.

## Lab (`/lab`)

Five experiments: a rover, an arm, a balancer, a drone and a walking duck. The first four are small
simulations of our own (`src/labs/logic/sim-*.ts`, tested in `tests/unit/lab-sims.test.ts`).

## Duck Lab (`/lab/duck`)

The real Microduck walking policy and MuJoCo physics, running in the browser (about 6 MB
compressed, downloaded only when the visitor presses the button). Policy and model are
Apache 2.0: keep `public/sim/NOTICE.txt` and `LICENSE.txt` with them. **Do not add the 3D
meshes from `microduck_rl`**: they are non-commercial. To rebuild the model:
`python3 -I scripts/make_sim_model.py <robot_walk.xml> <folder with sole_*.stl>`.

## Workbench (`/workbench`)

Robots to take apart and free-play benches. Pages are listed in `src/data/workbench.ts`; the robots are
in `src/labs/logic/workbench-robots.ts` and the bench sums in `src/labs/logic/workbench.ts`.

## Edit it

| What | Where |
| --- | --- |
| Name, tagline, site address | `src/config.ts` |
| Donation button | `donateUrl` in `src/config.ts`; empty hides it |
| Logo | `src/components/Mark.astro` and `public/favicon.svg`; pictures made from it: `node scripts/brand.mjs` |
| Lesson text | `src/content/lessons/*.mdx` |
| Quiz questions | `src/data/quiz/*.ts` (`right` is shuffled at build time) |
| Project guides | `src/content/projects/*.mdx` |
| Labs | `src/labs/ui/` (screen), `src/labs/logic/` (tested maths) |
| Virtual Arduino Uno | programs in `lesson-code/*/uno_*.cpp`; run `npm run firmware` after a change (needs `gcc-avr` and `avr-libc`); `src/labs/logic/uno.ts` |
| Folder artwork | `src/components/art/skills.ts` |
| Colours and type | `src/styles/tokens.css` |

Progress is stored in the browser only, through `src/lib/progress.ts`.

## Sign-in and visit counts (Firebase)

A signed-out reader is asked for a Google sign-in when opening a new lesson, once they have done 3 lessons or used the site for
20 minutes (`signInAfter` in `src/config.ts`). Lessons already opened stay open.
The site is static files and its source is public, so this asks readers to sign in but cannot keep the text from them.
Google Analytics runs on the published address only; `docs/tracking.md` lists what is recorded. In the Firebase console of your project:

1. Authentication, Sign-in method: turn on Google.
2. Authentication, Settings, Authorised domains: add the site's host name.
3. Project settings, Integrations: turn on Google Analytics.

In your own copy, replace `firebaseConfig` in `src/config.ts`. Browser tests stand in for a signed-in reader with the
localStorage key `barebots.test-user`, which is read on localhost only.

## Contribute

Corrections are welcome, above all to anything about safety or hardware. Run the checks above, and
`node scripts/check-lessons.mjs` after changing a lesson; `docs/lesson-standard.md` says what a lesson needs.

## Licence

- Code: MIT, in `LICENSE`.
- Lessons, figures, quizzes and project guides: CC BY 4.0, in `LICENSE-CONTENT`. Credit "the Barebots authors".
- Third-party work keeps its own licence: `public/third-party.txt` and `public/sim/`.
