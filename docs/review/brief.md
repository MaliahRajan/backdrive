# Reviewer brief (one lesson each)

You are reviewing one lesson of a robotics course. **Edit nothing in the project.** Your only output file is the findings file named in your task. Do not build, start servers, install anything or run git.

## Read all of it
- `src/content/lessons/<slug>.mdx` (text, captions, alt text, glossary, recap, links, videos)
- `src/data/quiz/<slug>.ts` (every option, answer and explanation)
- `lesson-code/<slug>/` if present (code, comments, printed output, figure text)
- `src/figures/<slug>/*.svg` text, and `src/labs/ui/` and `src/labs/logic/` files this lesson's labs use (labels and messages)
- `src/content/projects/<slug>.mdx` if present
- `docs/lesson-standard.md`

## Check
1. Facts, formulas, units and numbers, against primary sources (official documentation, datasheets, standard textbooks, original papers). Recompute the arithmetic. You may run the lesson's Python with `.venv/bin/python -I` from a copy in your own temporary folder.
2. Quiz: exactly one option is right, and the explanation is correct.
3. Relevance: each section, example, figure, lab, quiz question, link and video belongs to this lesson's topic.
4. Links support what they are cited for and load.
5. Labels and wording: unclear, ambiguous, overstated or untrue text; terms or symbols used before they are explained, or used in two senses; American spellings (the course uses British).
6. Safety: hardware advice or code that could damage something or hurt someone; anything untested on hardware that reads as tested.
7. Claims that contradict or merely repeat another lesson (search `src/content/lessons/`).

Search queries and web requests must contain only the technical question: no names, email addresses or project details.

## Report
Write the findings file as a list, most serious first. For each: severity (error / unclear / minor), file and line, the exact quoted text, what is wrong, a replacement, and for anything factual the source URL with a short quote from it, or the calculation. Report only what you checked. If you could not verify a claim, list it under "Unverified", not as an error. Say which files you read. An empty list is a valid result; do not pad it.

Finish by replying with a one-line count per severity and the two most serious findings.
