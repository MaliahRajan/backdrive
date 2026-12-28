import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A plan raises the speed from 0 to 30 degrees per second in 0.1 s. What acceleration is that?", right: "300 deg/s²", wrong: ["3 deg/s²", "30 deg/s²", "3000 deg/s²"], why: "30 / 0.1 = 300." },
    { q: "A quintic move takes 2 s and peaks at 100 deg/s². The same move is redone in 1 s. What is the new peak acceleration?", right: "400 deg/s²", wrong: ["100 deg/s²", "200 deg/s²", "800 deg/s²"], why: "Acceleration goes as 1 / T², so halving T multiplies it by four." },
    { q: "Limits are 100 deg/s and 200 deg/s². How long does the fastest trapezoidal move of 150 degrees take?", right: "2.0 s", wrong: ["1.5 s", "1.73 s", "2.5 s"], why: "v² / a = 50, so it cruises: 150 / 100 + 100 / 200 = 2.0 s." },
  ],
  check: [
    { q: "What does a quintic time scaling give that a cubic does not?", right: "Zero acceleration at the start and the end", wrong: ["Zero speed at the start and the end", "A lower peak speed", "A shorter time for every move"], why: "Both have zero end speed; only the quintic also has zero end acceleration." },
    { q: "Every joint follows its own smooth curve from start to end. What path does the hand take?", right: "Generally a curve", wrong: ["Always a straight line", "Always an arc of a circle about the shoulder", "A straight line if the joints finish together"], why: "The hand position depends on the angles through sines and cosines, so even matched joint motion bends the path." },
    { q: "One joint needs 1.4 s for its move and another only 0.5 s. They should start and stop together. What do you do?", right: "Give both 1.4 s", wrong: ["Give both 0.5 s", "Give both the average, 0.95 s", "Start the faster joint 0.9 s late and run it at full speed"], why: "The slow joint cannot go faster, and starting late would not start them together." },
  ],
} satisfies LessonQuiz;
