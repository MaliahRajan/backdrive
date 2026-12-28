import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A still accelerometer reads ax = 6.94 and az = 6.94 m/s². What is the nose-up tilt?", right: "45°", wrong: ["30°", "90°", "0°"], why: "atan2 of two equal positive numbers is 45°. Their combined size is 9.81, as it should be." },
    { q: "A level robot brakes hard while driving forwards. What does its accelerometer tilt calculation report?", right: "Nose down, although it is level", wrong: ["Nose up, although it is level", "Level, because braking is not turning", "A heading change"], why: "Braking is a backward acceleration, so ax is negative, which the formula reads as nose down." },
    { q: "A gyro's remaining bias is 0.1 degrees per second. How large is the angle error after 3 minutes of adding up?", right: "18°", wrong: ["0.3°", "1.8°", "0.1°"], why: "Three minutes is 180 s, and 0.1 × 180 = 18." },
  ],
  check: [
    { q: "What does an accelerometer lying still on a level table read along its upward axis?", right: "About plus 9.81 m/s²", wrong: ["Zero", "About minus 9.81 m/s²", "It depends on which way the table faces"], why: "It reports the push holding it up, which points upwards. Facing a different way on a level table changes nothing." },
    { q: "The robot turns on the spot on a level floor. Which statement is true?", right: "The gyro sees the turn, but gravity cannot show the new heading", wrong: ["The accelerometer's tilt angle shows the new heading", "The gyro reads zero because the robot does not travel", "Both sensors give the heading exactly"], why: "Gravity points the same way through the robot whichever way it faces. The gyro feels the rate of turning." },
    { q: "Why measure the gyro readings while the robot is still before driving?", right: "To find the bias and subtract it", wrong: ["To remove all the random noise", "To find which way is up", "To set how fast it can turn"], why: "When still, the true rate is zero, so the average reading is the bias." },
  ],
} satisfies LessonQuiz;
