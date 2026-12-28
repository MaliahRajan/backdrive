import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "In this lesson's convention, which way does the z axis of frame i point?", right: "Along the axis of joint i", wrong: ["Along the link, towards the next joint", "Straight up from the floor", "Along the common perpendicular"], why: "z lies on the joint axis; x lies on the common perpendicular." },
    { q: "A row has α = 0, a = 0.3 m, d = 0, θ = 90°. Where is the new origin, seen from the old frame?", right: "0.3 m along x", wrong: ["0.3 m along y", "0.3 m along z", "At the old origin"], why: "With no twist and no d, only the slide a along x moves the origin. θ turns the frame about an axis through that origin." },
    { q: "A table for an arm gives a believable hand position in every pose but the arm disagrees. What should you check first?", right: "Which convention the table was made for, and the joint zeros and signs", wrong: ["Whether NumPy rounds differently on this computer", "Whether the matrices can be multiplied in any order", "Whether the table has an even number of rows"], why: "The same numbers mean different arms under different conventions, and a sign or zero error also gives believable nonsense." },
  ],
  check: [
    { q: "Which number is the joint variable of a sliding joint?", right: "d", wrong: ["θ", "α", "a"], why: "The slider moves along its z axis, and d is the distance along z." },
    { q: "Two neighbouring joint axes cross. What is a?", right: "Zero", wrong: ["90 degrees", "The length of the link as measured on the part", "Not defined, so DH cannot be used"], why: "a is the distance between the axes, and crossing lines have none." },
    { q: "Why can four numbers describe the step between joint frames, when a general pose in space needs six?", right: "The rules for placing frames fix the other two", wrong: ["Robot joints only move in a plane", "The other two numbers are always too small to matter", "Two of the numbers are stored in the motor"], why: "Placing x along the common perpendicular removes the need for any move along or about y." },
  ],
} satisfies LessonQuiz;
