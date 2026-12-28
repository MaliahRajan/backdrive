import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "With x to the right and y up, what is the displacement 5 cm left and 2 cm up, in metres?", right: "(−0.05, 0.02)", wrong: ["(0.05, −0.02)", "(0.02, −0.05)", "(−5, 2)"], why: "Left is negative x and up is positive y, and 5 cm is 0.05 m." },
    { q: "The hand is at (0.20, 0.10) and the target at (0.15, 0.30). What move takes the hand to the target?", right: "(−0.05, 0.20)", wrong: ["(0.05, −0.20)", "(0.35, 0.40)", "(−0.05, −0.20)"], why: "Target minus hand: (0.15 − 0.20, 0.30 − 0.10)." },
    { q: "What are the length and rough direction of (−0.3, 0.4) m?", right: "0.5 m, up and to the left", wrong: ["0.7 m, up and to the left", "0.5 m, down and to the right", "0.1 m, up and to the left"], why: "√(0.09 + 0.16) = 0.5, and negative x with positive y is up and left." },
    { q: "What is the unit vector in the direction of (6, −8)?", right: "(0.6, −0.8)", wrong: ["(6, −8)", "(−0.6, 0.8)", "(1, −1)"], why: "The length is 10, so divide both components by 10." },
  ],
  check: [
    { q: "What is 2 × (1, 3) + (4, −1)?", right: "(6, 5)", wrong: ["(10, 4)", "(6, 2)", "(5, 2)"], why: "Scale first to (2, 6), then add (4, −1)." },
    { q: "Two arrows have lengths 3 and 4. What can be said about the length of their sum?", right: "It is somewhere from 1 to 7, depending on their directions", wrong: ["It is always 7", "It is always 5", "It is always 1"], why: "Opposite directions give 1, the same direction gives 7, and a right angle gives 5." },
    { q: "Why check the distance before dividing by it to make a unit vector?", right: "A zero vector has no direction, and dividing by zero breaks the calculation", wrong: ["Unit vectors only exist for lengths above 1 m", "Division changes the direction of small vectors", "The check converts the units to metres"], why: "0 divided by 0 is not a number, and that spreads through later sums." },
  ],
} satisfies LessonQuiz;
