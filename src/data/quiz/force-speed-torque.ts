import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A wheel has a circumference of 0.2 m and turns at 90 rpm. How fast does the robot go?", right: "0.3 m/s", wrong: ["18 m/s", "0.13 m/s", "1.8 m/s"], why: "90 rpm is 1.5 turns a second, and 1.5 × 0.2 = 0.3." },
    { q: "About what does a 3 kg robot weigh?", right: "29 N", wrong: ["3 N", "0.3 N", "300 N"], why: "Weight is mass × 9.81, which is 29.4 N." },
    { q: "A 10 N load sits 0.15 m sideways from a joint. What torque holds it?", right: "1.5 N·m", wrong: ["67 N·m", "10 N·m", "0.015 N·m"], why: "Torque is force × lever arm: 10 × 0.15." },
  ],
  check: [
    { q: "Where does a level arm need the most torque to hold a load: held level or pointing straight up?", right: "Level", wrong: ["Straight up", "The same in both", "Neither needs any"], why: "Level puts the load furthest sideways from the joint." },
    { q: "A robot moves in a straight line at a steady speed. What is the leftover force on it?", right: "Zero", wrong: ["Equal to its weight", "Equal to its motor force", "It grows with time"], why: "Only a leftover force changes speed or direction." },
    { q: "You swap to wheels of twice the radius with the same motors. What happens?", right: "Twice the speed for the same motor turning, but half the push at the ground", wrong: ["Twice the speed and twice the push", "Half the speed and half the push", "No change"], why: "A larger radius gives more distance per turn and a longer lever against the motor." },
  ],
} satisfies LessonQuiz;
