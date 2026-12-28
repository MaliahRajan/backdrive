import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Three readings are 20, 22 and 27 cm. What is their mean?", right: "23 cm", wrong: ["22 cm", "23.5 cm", "69 cm"], why: "The sum is 69 and there are three readings, so the mean is 23. The value 22 is the median and 23.5 is halfway between smallest and largest." },
    { q: "One reading has a standard deviation of 2 cm and the errors are independent. How many readings must you average to get 0.5 cm?", right: "16", wrong: ["4", "8", "64"], why: "The spread is divided by the square root of the count. You need a factor of 4, so the count is 4 squared." },
    { q: "What is the median of 30, 31, 90, 29 and 32?", right: "31", wrong: ["30", "42.4", "90"], why: "In order they are 29, 30, 31, 32, 90, and the middle one is 31. The value 42.4 is the mean." },
  ],
  check: [
    { q: "A sensor always reads 3 cm high. What does averaging 1000 readings give you?", right: "A steady answer that is still about 3 cm high", wrong: ["The true distance", "An error about 30 times smaller than 3 cm", "A wider spread than one reading"], why: "A bias is the same in every reading, so it survives the average." },
    { q: "Two sensors have the same mean. One has a standard deviation of 0.2 cm, the other 2 cm. What differs?", right: "How far single readings typically stray from the mean", wrong: ["How far the mean is from the truth", "The largest reading either can ever give", "The number of readings taken"], why: "Standard deviation describes spread. It says nothing about bias and is not a hard limit." },
    { q: "Why can a rule that throws away unexpected readings be dangerous?", right: "A real sudden change looks just like an outlier at first", wrong: ["It makes the random noise larger", "It adds a bias of exactly the limit", "It only works with fewer than ten readings"], why: "A person stepping into the path gives readings far from the earlier ones, and they are true." },
  ],
} satisfies LessonQuiz;
