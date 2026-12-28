import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A belief over four places is 0.1, 0.2, 0.3 and an unknown fourth value. What is the fourth?", right: "0.4", wrong: ["0.6", "0.25", "1"], why: "The four cover every possibility, so they add to 1, and 1 − 0.6 = 0.4." },
    { q: "Half the places are doors. The sensor says door with probability 0.9 at a door and 0.3 at a wall. It says door. How likely is a door?", right: "0.75", wrong: ["0.9", "0.45", "0.6"], why: "Likelihood times prior is 0.45 for a door and 0.15 for a wall, and 0.45 / 0.60 = 0.75. The value 0.6 is the chance of the reading itself." },
    { q: "Belief is 1 at place 4 and the move model is 0.8 one place, 0.1 none, 0.1 two. What is the belief at place 6 after one move?", right: "0.1", wrong: ["0.8", "0", "0.2"], why: "Only a two-place move reaches place 6 from place 4, and that has probability 0.1." },
  ],
  check: [
    { q: "What is the likelihood in Bayes' rule?", right: "The probability of the reading, supposing a particular answer were true", wrong: ["The probability of the answer, given the reading", "The belief held before the reading", "The share of readings that are correct overall"], why: "It runs from the supposed truth to the reading. The posterior runs the other way." },
    { q: "A place has been given probability exactly 0. With no moves, a hundred later readings all point to it. What does the filter do?", right: "Keeps it at 0", wrong: ["Slowly raises it", "Raises it once the other places are uncertain", "Resets to a uniform belief by itself"], why: "Updating multiplies the old value by a likelihood, and zero times anything is zero." },
    { q: "In the corridor filter, what does a move without a look do to the belief?", right: "Shifts it and spreads it out", wrong: ["Shifts it and sharpens it", "Leaves it unchanged", "Makes it uniform at once"], why: "The uncertainty of the motion is added, and no new evidence arrives." },
  ],
} satisfies LessonQuiz;
