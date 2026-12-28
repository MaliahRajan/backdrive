import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A matrix sends (1, 0) to (0, 2) and (0, 1) to (3, 0). Which is it, written row by row?", right: "[0 3; 2 0]", wrong: ["[0 2; 3 0]", "[2 0; 0 3]", "[3 0; 0 2]"], why: "The two images are the columns, so the first column is (0, 2) and the second (3, 0)." },
    { q: "In the product A B p, which acts on the point p first?", right: "B", wrong: ["A", "Both at once, so it makes no difference", "Whichever has the larger determinant"], why: "The matrix standing next to the point acts first, so read from the right." },
    { q: "Which of these matrices has no inverse?", right: "[2 4; 1 2]", wrong: ["[2 0; 0 0.5]", "[0 1; 1 0]", "[1 1; 0 1]"], why: "Its determinant is 2 × 2 − 4 × 1 = 0. The others have determinants 1, −1 and 1." },
  ],
  check: [
    { q: "What is [1 2; 3 4] applied to (1, 1)?", right: "(3, 7)", wrong: ["(4, 6)", "(1, 4)", "(3, 4)"], why: "Each row is dotted with the point: 1 + 2 and 3 + 4." },
    { q: "You have 100 points stored one per column in an array of shape (2, 100), and a matrix M of shape (2, 2). Which line moves them all?", right: "M @ points", wrong: ["points @ M", "M * points", "M + points"], why: "Matrix multiplication needs the column count of the left, 2, to match the row count of the right, 2." },
    { q: "What does the identity matrix do?", right: "Leaves every vector unchanged", wrong: ["Turns every vector by 90 degrees", "Sends every vector to (1, 1)", "Mirrors the drawing"], why: "Its columns are the two unit arrows themselves." },
  ],
} satisfies LessonQuiz;
