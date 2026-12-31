# Lesson standard

`src/content/lessons/what-is-a-robot.mdx`, `dc-motor.mdx` and `localisation.mdx` are the references.
`node scripts/check-lessons.mjs --module <id> --links` must pass.

## The page
- About 10 minutes: 500 to 1,500 words. One idea per screen, with an everyday example first.
- No word is used before it is explained.
- At least one lab or picture where the robot itself moves.
- No program over 15 lines on show. `<Run folded />` for the full ones.
- No required number of parts, predictions, figures or examples beyond what the idea needs.
- Ends with `<TryIt>`: something to do in the browser now, and, where it makes sense, parts from
  `src/data/parts.ts` with safety notes and first steps. A shop link is added only after opening it.

## Files for one lesson `<slug>` (slugs and titles: src/data/curriculum.ts)
- `src/content/lessons/<slug>.mdx` with `full: true`. No `order` or `module` in frontmatter. Add prerequisites and the one-line idea in `src/data/curriculum.ts`.
- `src/data/quiz/<slug>.ts`: one "turn" question per part, three "check" questions.
- `lesson-code/<slug>/NN_name.py` + `NN_name.py.out` (real output, produced by running it). `figures.py` draws the figures using `lesson-code/_lib/svg.py`.
- `src/figures/<slug>/*.svg`, written by `figures.py`. Never paste numbers into a figure that the code can compute.
- `src/labs/ui/<lab-id>.ts` (kebab-case, unique) with its maths in `src/labs/logic/<name>.ts`, and `tests/unit/<name>.test.ts` checking the maths against the Python output.

## Content
- Open with an everyday situation, not a definition. Put the lab early.
- One quiz "turn" question per part and three "check" questions, asking only what the page explains.
- Keep the video (`watch`) and the links to primary sources, each with a note.
- A `Walk` is a figure stepped through, one step for each frame `<name>-1.svg` onwards, drawn by `figures.py`.
- Say what an approximation is, and label anything not run on real hardware.

## Rules
- Text, art and code are original. Textbooks are cited, never copied or closely paraphrased.
- Every number is computed or checked. Every link must load; do not cite a page you have not fetched.
- Do not invent product specifications, prices or quotes.
- Labs: use `src/labs/dom.ts` and `src/labs/plot.ts`; keyboard usable; a `role="status"` readout; SVG uses the `draw` classes so both themes work.
- Every lab sets at least three missions, one of them finding something that breaks or is wrong. Call `missions(el, '<lab-id>', tasks)` from `src/labs/missions.ts`, keep the checks in `src/labs/goals/<lab-id>.ts`, and add the lab to `tests/unit/goals.test.ts`. A mission must not pass before the learner acts.

## Wording and relevance
- Every claim on a page is true of the site today. Do not write "every lesson has" unless it does.
- The heading is the curriculum title, or a fuller form of it. Titles name the topic, not a slogan.
- A glossary term has one definition across all lessons.
- Each lesson is Beginner, Expert or Pro (`BEGINNER` and `PRO` in `src/data/curriculum.ts`; the rest are Expert), and earns its place against `docs/review/relevance.md`.
