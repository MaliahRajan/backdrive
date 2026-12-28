import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "The dot product of two vectors, neither of them zero, is negative. What follows?", right: "The angle between them is more than 90 degrees", wrong: ["One of them has a negative length", "They are at right angles", "The second lies clockwise from the first"], why: "Lengths are never negative, so the sign comes from the cosine, which is negative above 90 degrees." },
    { q: "What is the projection of (4, 3) onto the direction of (0, 2)?", right: "(0, 3)", wrong: ["(0, 6)", "(4, 0)", "(0, 2)"], why: "The unit vector is (0, 1), the dot product with it is 3, and 3 times (0, 1) is (0, 3)." },
    { q: "With x right, y away and z up, which way does y × x point?", right: "Straight down", wrong: ["Straight up", "Along x", "Away from you, along y"], why: "x × y points up, and swapping the order flips the sign." },
    { q: "A push of (0, 4) N acts at r = (0.25, 0) m from a pivot. What is the torque's z part?", right: "1 N·m, anticlockwise", wrong: ["1 N·m, clockwise", "0 N·m", "4.25 N·m, anticlockwise"], why: "rx Fy − ry Fx = 0.25 × 4 − 0 = 1, and positive is anticlockwise." },
  ],
  check: [
    { q: "Which pair of arrows is at right angles?", right: "(2, 1) and (−1, 2)", wrong: ["(2, 1) and (1, 2)", "(2, 1) and (−2, −1)", "(2, 1) and (4, 2)"], why: "Only the first pair has a dot product of zero: −2 + 2." },
    { q: "Two arrows point in exactly opposite directions. What is their cross product?", right: "The zero vector", wrong: ["A vector pointing straight up", "Minus the product of their lengths", "A vector along the first arrow"], why: "Its length uses the sine of 180 degrees, which is zero." },
    { q: "Where does the arrow r start when you work out a torque?", right: "At the pivot you are asking about", wrong: ["Always at the shoulder", "At the tip of the force arrow", "At the centre of the world frame, whichever joint you mean"], why: "A torque belongs to a chosen pivot, and r runs from it to where the force acts." },
  ],
} satisfies LessonQuiz;
