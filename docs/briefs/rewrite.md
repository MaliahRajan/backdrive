# Brief: rewrite one module to the short standard

The owner of this course, new to robotics, found the lessons too long, too full of code, hard to follow,
weak on pictures and templated. They approved three samples. Your job: bring every lesson of one module up to them.

Read first: `docs/lesson-standard.md` (the short standard), then
`src/content/lessons/what-is-a-robot.mdx`, `dc-motor.mdx`, `localisation.mdx`, `src/components/lesson/TryIt.astro`, `src/data/parts.ts`.

## For each lesson
- Read the whole old lesson and its programs first. Keep what a beginner needs; cut the rest.
- 500 to 1,500 words (aim near 900). 3 parts, or 4 if the idea needs it. One idea per screen.
- Begin with an everyday situation that fits this topic. Vary openings and structure between lessons; do not copy
  the samples' sentences ("Now let us see why", "Try it in the lab", and so on). Plain, warm, short sentences.
- Explain every new word before or as it is first used. An expert topic may stay hard, but never unexplained.
- Say each formula in words first. Keep only the formulas the reader will use.
- Frontmatter: add `style: 2`; keep `full: true`; rewrite `summary`, `minutes`, `parts`, `remember`, `recap`
  to match the new text. Keep `title`, `em`, `watch`, `links`, `repo`, `tryIt`. Never change a glossary
  definition (other lessons share them); you may drop terms the lesson no longer uses.
- Put the lab early. Keep at least one `Walk` or `Figure` that shows a robot or part, not only boxes.
- Programs: no more than 15 lines on show. Full ones: `<Run file="..." title="..." folded />`, or leave them
  out of the page. Do not delete or edit anything in `lesson-code/` except `figures.py`.
  Some unit tests require a file to be quoted in full in a lesson (search `tests/unit` for your slugs): put such
  a quote inside `<details>`.
- Captions and `alt` text must match what each drawing really shows, and a `Walk` needs exactly one step per
  frame. Open the SVGs in `src/figures/<slug>/` and check.
- Numbers and facts come from the old lesson and the program outputs (`.out`). Do not add new facts from memory.
  Lab descriptions must match the lab's code in `src/labs/ui/`: read it before naming a button or slider.
- `src/data/quiz/<slug>.ts`: one `turns` question per part, three `check`. Ask only what the new text explains.
- Safety: in lessons on mains, batteries, soldering, motors, lifting or working near people, keep every safety point.
- End with `<TryIt online={[...]} need={[...]}>` (see the samples). `online`: the lab (`#lab-<id>`), a page under
  `/lab` or `/workbench`, another lesson, or a simulator link already in the old lesson. Give something concrete
  to do. `need`: part ids from `src/data/parts.ts`, only where building makes sense for this lesson. Software and
  maths lessons get something to do on a computer. Label anything not tried on hardware.
  Do NOT edit `parts.ts` and do not invent shop links: list the parts you wish existed in your report.

## Labs that only draw a chart
These have no moving robot or part: arm-impedance, d-term, dc-motor-line, enc-speed, feedback-loop, ff-track,
flt-comp, flt-kf1, flt-kfn, gt-lift, i-hold, i-windup, kin-dh, lqr-weights, mov-trajectory, p-limits, p-step
(done: copy it), pid-tuning-bench, pid-tuning-fault, pid-tuning-swing, rb-sim, safety-watchdog, sim-agent,
sim-bounce, solder-heat, state-space-gains, steppers-servos-ramp.
For each one your module's lessons use, add a picture above the chart with `scene()` from `src/labs/scene.ts`,
driven by the same numbers as the chart (`joint`, `cart`, `wheel` there, or your own SVG with the `draw` classes,
viewBox about 320 x 180). Keep sliders, goals and missions as they are. If another of your labs shows no robot or
part at all, do the same and say so in your report. Do not edit `scene.ts`, `dom.ts`, `plot.ts` or CSS.

## Lessons learned from checking batch 1
- Every table heading cell needs words (an empty corner cell fails the accessibility test).
- A worked example must not break the rule it teaches; do not mention a lab result the reader has not produced yet.

- For an arm that hangs or turns full circle, use `src/labs/control-arm.ts` rather than `joint()`, which clips.
- Other helpers share the scratchpad. Keep your scripts in a subfolder named after your module.
- A control used by the drawing (the time slider) also fires `change` events. Missions that listen for `change` must ignore them.
- Keep every set-up file and command of the old lesson (launch files, YAML, XML, shell blocks) word for word, inside
  `<details>` with its safety and "not run here" notes. Cutting them was the commonest fault in batch 3.
- A lab picture with nothing to play yet calls `show(0.001, ...)`, and the lab's run button needs an id ending in `-go`.

## Colours
Despite its name, the CSS variable `--orange` is blue: `.accent`, `.fill-accent` and `.soft` draw in blue. Only `.second` is orange.

## Rules
- Touch only your module's `.mdx` and quiz files, its own lab files, and its `figures.py` and figures.
- Do not commit, push, build, run `astro check` or the browser tests, or start servers. Others are working in the
  same tree.
- Do run `node scripts/check-lessons.mjs --module <id>` until it passes, then `npx vitest run`.
  If a test fails in a file that is not yours, report it and leave it.
- Browser tests use these lessons, so keep what they need: bench-tools (first non-walk figure is wide),
  brushless-motor, kicad, mujoco, proportional, robot-hat, walking (search `tests/e2e` for your slugs).

## Report back (short)
Lessons done with word counts; labs given a picture; anything you could not verify or think is wrong in the old
text; parts you wanted; tests that fail.
