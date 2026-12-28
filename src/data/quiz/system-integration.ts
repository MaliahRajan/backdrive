import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A camera sends 250, in mm, from a lens 0.10 m ahead of the arm base. What should the arm be told, in metres?", right: "0.35", wrong: ["0.15", "250.10", "0.25"], why: "0.250 m plus the 0.10 m offset." },
    { q: "A reading is 0.4 s old and the base moves at 0.1 m/s towards the cup. How far is the reading out if used as it stands?", right: "4 cm", wrong: ["1 cm", "14 cm", "0.4 cm"], why: "0.1 × 0.4 = 0.04 m." },
    { q: "Why is a stand-in for the arm useful?", right: "It lets you try the camera join without anything moving", wrong: ["It makes the camera more accurate", "It removes the need to test the real arm", "It speeds up the real motors"], why: "One new join at a time, with nothing able to surprise you." },
  ],
  check: [
    { q: "Every part passes its own test and the job fails. Where do you look first?", right: "At what crosses between the parts", wrong: ["At the part with the most code", "At the newest part's colour", "Nowhere, since every test passed"], why: "Units, frames, time and meaning live between parts." },
    { q: "A correct result comes from two faults that cancel. What exposes this?", right: "Changing the situation, such as stopping the base", wrong: ["Running the same test again", "Reading the result more carefully", "Raising the camera's resolution"], why: "The cancellation holds only in one situation." },
    { q: "What should a missing detection send?", right: "Something that cannot be mistaken for a position", wrong: ["The number 0", "The last position for ever", "A random position"], why: "Zero is a real position, at the arm's base." },
  ],
} satisfies LessonQuiz;
