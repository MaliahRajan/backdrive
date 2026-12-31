import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "An output is 5.0 at input 2.0 and 5.6 at input 2.2. What is the estimate of the derivative near 2.1?", right: "3", wrong: ["0.6", "0.33", "28"], why: "0.6 divided by 0.2 is 3." },
    { q: "For the two joint arm, only the elbow is nudged. What moves?", right: "Just the forearm, about the elbow", wrong: ["The whole arm, about the shoulder", "Only the upper link", "Nothing moves"], why: "One input changes and the shoulder is held still." },
    { q: "A Jacobian is used for a step that is twice as large as before. What happens to the error of the guess, roughly, for small steps?", right: "It becomes about four times as large", wrong: ["It stays the same", "It becomes half as large", "It becomes zero"], why: "The error comes from the bend and grows with the square of the step." },
  ],
  check: [
    { q: "A function has 3 outputs and 2 inputs. What shape is its Jacobian?", right: "3 rows and 2 columns", wrong: ["2 rows and 3 columns", "3 rows and 3 columns", "1 row and 6 columns"], why: "One row per output, one column per input." },
    { q: "What is held still in a partial derivative?", right: "Every input except the one being changed", wrong: ["Every output except one", "The input being changed", "Nothing: all inputs move together"], why: "One input is nudged at a time." },
    { q: "The two link arm is perfectly straight. Which hand movement can no small joint step produce at first order?", right: "Directly outwards or inwards along the arm", wrong: ["Sideways, at right angles to the arm", "Any movement at all", "Movement caused by the elbow alone"], why: "Both columns are at right angles to the arm." },
  ],
} satisfies LessonQuiz;
