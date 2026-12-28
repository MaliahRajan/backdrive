import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "In the rotation matrix for θ, what is in the first column, from top to bottom?", right: "cos θ, sin θ", wrong: ["cos θ, −sin θ", "−sin θ, cos θ", "sin θ, cos θ"], why: "The first column is where (1, 0) ends up." },
    { q: "Where does (0, 2) go under an anticlockwise turn of 90 degrees?", right: "(−2, 0)", wrong: ["(2, 0)", "(0, −2)", "(0, 2)"], why: "An arrow pointing up the y axis swings to point along negative x, keeping length 2." },
    { q: "Why does a test at 180 degrees miss a swapped sine sign?", right: "The sine is zero there, so both matrices are the same", wrong: ["The cosine is zero there, so both matrices are the same", "A half turn leaves every point where it was", "The transpose is only defined below 90 degrees"], why: "Only the sine entries differ, and sin 180° = 0." },
    { q: "A frame starts at (1, 0) in the world and is turned 90 degrees. Where in the world is the body point (2, 0)?", right: "(1, 2)", wrong: ["(3, 0)", "(0, 3)", "(1, −2)"], why: "Turn (2, 0) into (0, 2), then add (1, 0)." },
  ],
  check: [
    { q: "What does a rotation leave unchanged?", right: "The distance of each point from the centre of rotation", wrong: ["The x component of each point", "The direction of each vector", "The sum x + y of each point"], why: "Turning changes direction, never distance from the centre." },
    { q: "What undoes a rotation matrix R?", right: "Its transpose", wrong: ["R with every sign flipped", "R multiplied by itself", "R with its two rows exchanged"], why: "The transpose is the matrix for the opposite angle." },
    { q: "To convert a world point into a body frame, what comes first?", right: "Subtract the position of the frame's origin", wrong: ["Multiply by R", "Add the position of the frame's origin", "Flip the sign of the point's y component"], why: "p_body = Rᵀ (p_world − t): the bracket is worked out first." },
  ],
} satisfies LessonQuiz;
