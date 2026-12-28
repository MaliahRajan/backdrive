import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A move stops short by 2°, inside a path tolerance of 5°, and never finishes. What ends the waiting?", right: "A time limit on the step", wrong: ["The path tolerance, eventually", "The retry limit on its own", "Nothing needs to, since 2° is small"], why: "The tolerance is never broken, so only a timeout notices that the goal was not reached." },
    { q: "A grasp misses because the stored position of the box is wrong. Which response is most likely to help?", right: "Measure the position again, then retry", wrong: ["Retry the same motion ten times", "Raise the squeeze force", "Lengthen the time limit"], why: "The cause does not change by itself, so something must be done to it." },
    { q: "An arm holding an object stops on an unexpected fault. What is the usual safest first response?", right: "Hold still and ask for a person to check", wrong: ["Open the gripper to reset", "Return to the start pose at full speed", "Restart the program and continue"], why: "Unplanned motion or release can drop the object or push into the cause of the fault." },
  ],
  check: [
    { q: "Four steps each succeed 90 times in 100, independently. About how often does the whole job succeed?", right: "66 times in 100", wrong: ["90 times in 100", "60 times in 100", "36 times in 100"], why: "0.9 × 0.9 × 0.9 × 0.9 = 0.656." },
    { q: "Checks are added to a cell but no recovery. What changes?", right: "Failures that were reported as successes become requests for help", wrong: ["More boxes are placed", "Slips stop happening", "The robot retries by itself"], why: "Checks only notice; they do not fix." },
    { q: "Why does every retry loop need a limit?", right: "Some causes never go away by retrying, so the loop might not end", wrong: ["Each retry must be faster than the last", "Sensors wear out after a few readings", "A limit raises the chance of success"], why: "A missing box stays missing." },
  ],
} satisfies LessonQuiz;
