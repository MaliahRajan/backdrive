import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A turn of 90 degrees about z is applied. Where does the arrow (0, 1, 0) end up?", right: "(−1, 0, 0)", wrong: ["(1, 0, 0)", "(0, 0, 1)", "(0, 1, 0)"], why: "A positive turn about z carries x to y and y to minus x." },
    { q: "In the product Rx Rz p, with both turns about fixed axes, which turn happens first?", right: "The turn about z", wrong: ["The turn about x", "Neither, they happen together", "Whichever angle is smaller"], why: "The matrix next to the point acts first." },
    { q: "A part has orientation R. It is now turned by T about one of its own axes. What is the new orientation?", right: "R T", wrong: ["T R", "R + T", "The transpose of T, times R"], why: "Turns about the part's own axes multiply on the right." },
  ],
  check: [
    { q: "What does the second column of a part's rotation matrix tell you?", right: "Where the part's own y arrow points, in table coordinates", wrong: ["Where the table's y axis is, seen from the part", "How far the part has turned about y", "The position of the part along y"], why: "The columns are the images of the part's unit arrows, written along the fixed axes." },
    { q: "Which pair of turns gives the same result in either order?", right: "30 and 50 degrees, both about z", wrong: ["90 degrees about x and 90 about y", "90 degrees about z and 90 about x", "30 degrees about x and 50 about z"], why: "Turns about one and the same axis simply add." },
    { q: "A part's x arrow is its front, its y arrow its left and z is up. What does a small positive pitch do to the front?", right: "Tips it down", wrong: ["Tips it up", "Swings it to the left", "Rolls it onto its side"], why: "A positive turn about y carries z towards x, so x moves downwards." },
  ],
} satisfies LessonQuiz;
