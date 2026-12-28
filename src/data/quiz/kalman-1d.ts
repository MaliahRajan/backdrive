import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Combine 10 m with variance 2 and 16 m with variance 4. What comes out?", right: "12 m, variance 1.33", wrong: ["13 m, variance 3", "14 m, variance 1.33", "12 m, variance 6"], why: "K = 2 / 6 = 1/3, so the estimate is 10 + 6/3 = 12 and the variance is 2/3 of 2." },
    { q: "P = 9 and R = 3, the prediction is 40 and the reading 44. What is the new estimate?", right: "43", wrong: ["41", "42", "44"], why: "K = 9 / 12 = 0.75, so the estimate is 40 + 0.75 × 4 = 43." },
    { q: "Sensor readings stop for two seconds and the robot keeps predicting. What happens to the gain when they return?", right: "It is higher than before, because P has grown", wrong: ["It is lower than before, because the filter is out of date", "It is unchanged, because K depends only on R", "It becomes zero until P is reset"], why: "Each prediction adds Q to P, and a larger P gives a larger K." },
  ],
  check: [
    { q: "Which change makes a Kalman filter believe its readings less?", right: "Raising R", wrong: ["Raising Q", "Raising the starting P", "Lowering R"], why: "R is the variance of a reading. A larger R lowers K." },
    { q: "A filter reports a very small P, yet its estimate is far from the truth. How can that be?", right: "P is calculated from Q and R, not from how wrong the estimate is", wrong: ["P must be wrong by a rounding error", "A small P guarantees the estimate is right", "The reading variance has become negative"], why: "If the model is wrong, for example during wheel slip, the filter's own figure for its accuracy is wrong too." },
    { q: "The innovations stay positive for many steps in a row. What does this suggest?", right: "Something the model does not include is pushing the readings one way", wrong: ["The filter is working perfectly", "The sensor noise has become smaller", "R is exactly right"], why: "Healthy innovations scatter both sides of zero." },
  ],
} satisfies LessonQuiz;
