import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A wheel is mounted on a robot's body, and the body moves around a room. Which parent should the wheel frame have?", right: "The body", wrong: ["The room", "The other wheel", "No parent: it is a second root"], why: "The wheel's pose against the body does not change as the robot drives about, apart from its spin." },
    { q: "A tree has T_wa, T_wb and T_bc, where w is the root. Which product is T_ac?", right: "inverse(T_wa) T_wb T_bc", wrong: ["T_wa T_wb T_bc", "T_wb T_bc inverse(T_wa)", "inverse(T_bc) inverse(T_wb) T_wa"], why: "Go up from a to w with the inverse, then down to b and c." },
    { q: "A program uses a joint angle read one second ago while the arm is moving. What is the likely result?", right: "A believable but wrong position, with no error", wrong: ["An error saying that the tree has a loop", "No answer, because the frames are not connected", "The correct answer, because a tree updates itself"], why: "Nothing about an old matrix looks different from a new one." },
  ],
  check: [
    { q: "How many parents does a frame other than the root have in a frame tree?", right: "Exactly one", wrong: ["One for every frame above it", "None", "Two, one on each side"], why: "One parent gives one path to the root, and so one answer." },
    { q: "When a path climbs from a child to its parent, which matrix is used?", right: "The inverse of the stored one", wrong: ["The stored one", "The transpose of the whole 3 by 3 matrix", "The identity"], why: "The stored matrix converts child coordinates to parent coordinates; climbing converts the other way. Transposing the whole matrix does not invert a shift." },
    { q: "Which chain is wrong on the names alone?", right: "T_ab T_cd", wrong: ["T_ab T_bc", "T_ba T_ac", "T_cb T_ba"], why: "The inner names b and c do not match." },
  ],
} satisfies LessonQuiz;
