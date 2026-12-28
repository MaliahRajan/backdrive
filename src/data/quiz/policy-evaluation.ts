import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Two tests both give 80%: one with 10 trials, one with 200. What differs?", right: "The second has a much narrower interval", wrong: ["The first is more reliable", "Nothing, since the share is equal", "The second policy is truly better"], why: "More trials leave less room for luck. They do not show that either true rate is higher." },
    { q: "Why give both policies the same start positions?", right: "So that one cannot win by getting easier starts", wrong: ["So that both always succeed", "So that no interval is needed", "So that training can be skipped"], why: "It removes one source of luck from the comparison." },
    { q: "You pick the best of 20 checkpoints by testing each. What should you report?", right: "The result of fresh trials of the chosen one", wrong: ["The score that made it the winner", "The sum of all 20 scores", "The best single video"], why: "The winning score is biased upwards." },
  ],
  check: [
    { q: "About how many times more trials halve the width of an interval?", right: "Four times", wrong: ["Twice", "Ten times", "A hundred times"], why: "The width shrinks with the square root of the number of trials." },
    { q: "When should the rule for success be written?", right: "Before the first trial", wrong: ["After seeing the failures", "After choosing the winner", "It need not be written"], why: "A later rule can be bent towards the hoped-for answer." },
    { q: "Policy A scores 13 of 20 and B 14 of 20. What follows?", right: "The test does not show which is better", wrong: ["B is certainly better", "They are certainly equal", "A is better"], why: "The gap is well within luck." },
  ],
} satisfies LessonQuiz;
