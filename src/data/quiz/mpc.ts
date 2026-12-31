import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A controller plans 40 torques, one for every 10 ms. How far ahead does it look, and how many does it send before planning again?", right: "0.4 s ahead, sends 1", wrong: ["0.4 s ahead, sends all 40", "40 s ahead, sends 1", "10 ms ahead, sends 40"], why: "40 × 0.01 = 0.4 s. Only the first is used." },
    { q: "The motor is weak and MPC knows its limit. What can it do that a clipped controller does not?", right: "Start braking earlier", wrong: ["Give more torque than the limit", "Skip measuring", "Move without a model"], why: "Its predictions use only torques the motor can give." },
    { q: "With a horizon of 3 steps the joint goes further past than with 25. Why?", right: "The plan cannot see the arrival in time to brake for it", wrong: ["Short plans break the torque limit", "The model is wrong over short times", "The solver stops too early"], why: "What happens after the horizon costs little or nothing in the plan." },
  ],
  check: [
    { q: "What does MPC send to the motor after making a plan?", right: "Only the first torque", wrong: ["The whole plan", "The average of the plan", "The last torque"], why: "It then measures and plans again." },
    { q: "No limit is active and the terminal cost is LQR's, with the same model and prices. What torque does MPC send?", right: "The same as LQR", wrong: ["Zero", "The largest the motor can give", "Half of LQR's"], why: "The terminal cost already stands for everything after the horizon." },
    { q: "The solver reports that no plan obeys the limits. What should the robot do?", right: "Run a fallback that was designed and tested beforehand", wrong: ["Send the last torque for ever", "Retry until a plan appears", "Ignore all limits"], why: "A loop with a deadline needs a defined safe action." },
  ],
} satisfies LessonQuiz;
