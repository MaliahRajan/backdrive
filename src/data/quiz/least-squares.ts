import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A line's residuals are 0.1, −0.2 and 0.1. What is its cost as a sum of squares?", right: "0.06", wrong: ["0", "0.4", "0.16"], why: "0.01 + 0.04 + 0.01 = 0.06." },
    { q: "The partial derivative of the cost with respect to a is positive. What does gradient descent do to a?", right: "Makes it smaller", wrong: ["Makes it larger", "Leaves it alone", "Sets it to zero"], why: "The cost rises as a grows, so the step goes the other way." },
    { q: "Gradient descent stops changing. What can you be sure of?", right: "The gradient there is zero or nearly so", wrong: ["This is the lowest cost that exists", "The model has the right shape", "The data contain no outliers"], why: "A flat spot can be a local minimum of a cost built from a poor model or bad data." },
  ],
  check: [
    { q: "What is a residual?", right: "The gap between a measured value and the model's value for it", wrong: ["The sum of all the measured values", "The step size of the search", "A reading that has been thrown away"], why: "There is one for each reading." },
    { q: "The cost grows with every downhill step. What should you try first?", right: "A smaller step size", wrong: ["A larger step size", "Stepping along the gradient instead of against it", "Removing the squares from the cost"], why: "Too large a step jumps across the bowl and lands higher." },
    { q: "Why can one outlier move a least squares line so far?", right: "Its large residual is squared, so it dominates the cost", wrong: ["Least squares ignores all the other readings", "An outlier changes the step size", "Its residual is counted as zero"], why: "A miss ten times as large counts a hundred times as much." },
  ],
} satisfies LessonQuiz;
