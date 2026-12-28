import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A gap reads 90 cm at 2 s and 60 cm at 5 s. What is its average rate of change?", right: "−10 cm/s", wrong: ["10 cm/s", "−30 cm/s", "−15 cm/s"], why: "(60 − 90) / (5 − 2) = −30 / 3." },
    { q: "For x = 5t², the average speed from t to t + h is 10t + 5h. What is the derivative at t = 4 s?", right: "40 cm/s", wrong: ["45 cm/s", "80 cm/s", "20 cm/s"], why: "As h shrinks, 10 × 4 + 5h settles towards 40." },
    { q: "A robot moves at 0.5 m/s for 2 s, then at 0.2 m/s for 5 s. How far does it go?", right: "2.0 m", wrong: ["0.7 m", "4.9 m", "1.4 m"], why: "0.5 × 2 + 0.2 × 5 = 1 + 1." },
    { q: "A speed sensor reads 0.02 m/s high. How large is the distance error after 50 s of summing?", right: "1 m", wrong: ["0.02 m", "0.5 m", "2500 m"], why: "Bias times time: 0.02 × 50." },
  ],
  check: [
    { q: "What does the slope of a position–time graph show?", right: "The speed, with its direction as the sign", wrong: ["The distance travelled so far", "The acceleration", "The time taken"], why: "Slope is change in position over change in time." },
    { q: "Why can a very short interval give a poor speed estimate from rounded readings?", right: "The reading error is divided by a very small time", wrong: ["The robot stops during short intervals", "Short intervals cannot be subtracted", "The derivative does not exist there"], why: "The same error in the difference becomes a much larger error in the rate." },
    { q: "Speeds are added up as speed × Δt. What else do you need to know the position?", right: "Where the robot started", wrong: ["The colour of the wheels", "The acceleration at the end only", "Nothing: the sum is the position"], why: "A sum of changes gives the change, not the starting value." },
  ],
} satisfies LessonQuiz;
