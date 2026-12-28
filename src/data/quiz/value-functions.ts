import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Gamma is 0.5. A move pays 0 and lands on a place worth 8. What is the move worth?", right: "4", wrong: ["8", "0", "8.5"], why: "0 + 0.5 × 8 = 4." },
    { q: "Q is 4, the target is 10 and alpha is 0.5. What is the new Q?", right: "7", wrong: ["10", "5", "9"], why: "4 + 0.5 × (10 − 4) = 7." },
    { q: "Why can a learner with epsilon 0 miss a large prize?", right: "It keeps choosing what already paid and never tries the other way", wrong: ["Its discount becomes zero", "Its table has no entry for moving right", "The update rule stops working"], why: "Only an action that is tried can have its value raised." },
  ],
  check: [
    { q: "What is a value function?", right: "The expected return from each state", wrong: ["The reward of the last move", "The number of states", "The probability of a slip"], why: "It looks forward to everything still to come." },
    { q: "When a move terminates the episode, the Q-learning target is", right: "The reward alone", wrong: ["The reward plus gamma times the old Q", "Zero", "The largest value in the table"], why: "There is no future after a true ending." },
    { q: "Why use a neural network instead of a table?", right: "Large problems have too many states to visit and store", wrong: ["Tables cannot hold decimals", "Networks are always exactly right", "Tables cannot use gamma"], why: "A network estimates values for states never met exactly." },
  ],
} satisfies LessonQuiz;
