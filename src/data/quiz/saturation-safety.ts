import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Kp is 4 N·m/rad, the torque limit is ±2 N·m and the error is −1 rad. What reaches the motor?", right: "−2 N·m", wrong: ["−4 N·m", "+2 N·m", "0 N·m"], why: "The law asks for −4 N·m, and the clamp keeps the nearest end of the range, −2." },
    { q: "A joint moving at 4 rad/s can brake at 100 rad/s² after a 20 ms delay. How far does it travel before stopping?", right: "0.16 rad", wrong: ["0.08 rad", "0.04 rad", "0.24 rad"], why: "Delay: 4 × 0.02 = 0.08 rad. Braking: 16 / 200 = 0.08 rad. Together 0.16 rad." },
    { q: "Commands arrive every 20 ms, sometimes 50 ms apart. Which watchdog timeout is the best starting point?", right: "About 150 ms", wrong: ["10 ms", "20 ms", "No timeout, to avoid false trips"], why: "It must exceed the worst normal gap with a margin, yet still act quickly." },
    { q: "A bad sensor reading caused a stop. The next reading is fine. What should happen?", right: "Stay stopped until a person resets", wrong: ["Resume immediately", "Resume at double speed to catch up", "Delete the fault and resume after one tick"], why: "A latched stop gives someone the chance to find out why it happened." },
  ],
  check: [
    { q: "Why check that a command is finite before clamping it?", right: "A clamp can turn nan into a full-scale value", wrong: ["A clamp is too slow for large numbers", "nan is always clamped to zero", "Clamping changes the units"], why: "The < and > comparisons with nan are false, so the result depends on how the clamp is written." },
    { q: "Why can switching torque off be the wrong reaction for a raised arm?", right: "Gravity makes it fall", wrong: ["It increases the motor torque", "It removes friction", "It makes the sensor read nan"], why: "Holding the weight needs torque or a mechanical brake." },
    { q: "Where should a watchdog against a pulled cable run?", right: "On the motor side of the cable", wrong: ["In the program that sends commands", "In the plotting tool", "On the sending computer's screen"], why: "Only the side that stops receiving can act when the link is gone." },
  ],
} satisfies LessonQuiz;
