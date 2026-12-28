import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A transform turns by 90 degrees and shifts by (2, 0). Where does the point (1, 0) go?", right: "(2, 1)", wrong: ["(0, 3)", "(3, 0)", "(0, 1)"], why: "Turn (1, 0) to (0, 1), then add the shift (2, 0)." },
    { q: "T_ab T_bc equals which matrix?", right: "T_ac", wrong: ["T_ca", "T_bb", "T_cb"], why: "The matching inner labels drop out, leaving a and c in that order." },
    { q: "A transform has rotation R and shift t. What is the shift part of its inverse?", right: "Minus R transposed times t", wrong: ["Minus t", "R transposed times t", "Minus R times t"], why: "Undo the shift first, then turn back: Rᵀ (p − t)." },
  ],
  check: [
    { q: "Why is a 1 added to the end of a point?", right: "So that the right column of the matrix adds the shift", wrong: ["So that the point has length 1", "So that the rotation is skipped", "Because the table is 1 m wide"], why: "The right column is multiplied by that 1, which adds it to the result." },
    { q: "What does a homogeneous transform do to a direction written with a final 0?", right: "Turns it without shifting it", wrong: ["Shifts it without turning it", "Leaves it completely unchanged", "Sets it to zero"], why: "The shift column is multiplied by 0." },
    { q: "What size is a homogeneous transform for three dimensions?", right: "4 by 4", wrong: ["3 by 3", "3 by 4 by 3", "6 by 6"], why: "A 3 by 3 rotation, a shift column of three and one extra row." },
  ],
} satisfies LessonQuiz;
