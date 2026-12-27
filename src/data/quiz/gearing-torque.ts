import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A 10-tooth gear drives a 40-tooth gear. The motor turns at 200 rad/s and gives 0.05 N·m. With ideal gears, what comes out?", right: "50 rad/s and 0.2 N·m", wrong: ["800 rad/s and 0.0125 N·m", "50 rad/s and 0.0125 N·m", "200 rad/s and 0.2 N·m"], why: "The ratio is 40/10 = 4. Speed divides by 4 and torque multiplies by 4." },
    { q: "A motor stalls at 0.02 N·m. Its 150:1 gearbox is 70% efficient. What is the output stall torque?", right: "2.1 N·m", wrong: ["3.0 N·m", "0.9 N·m", "0.014 N·m"], why: "0.02 × 150 × 0.7 = 2.1 N·m." },
    { q: "A rotor of 2 × 10⁻⁶ kg·m² sits behind a 100:1 gearbox. What inertia does the joint feel from it?", right: "0.02 kg·m²", wrong: ["0.0002 kg·m²", "0.000002 kg·m²", "2 kg·m²"], why: "Reflected inertia is N² × J = 10,000 × 2 × 10⁻⁶ = 0.02." },
    { q: "Three stages each have 1° of play. Where does the play that matters most come from?", right: "The last stage, next to the joint", wrong: ["The first stage, next to the motor", "All three count equally", "Whichever turns fastest"], why: "Play in an early stage is divided by all the ratios after it. The last stage's play is not divided at all." },
  ],
  check: [
    { q: "You replace a gearbox with one of twice the ratio, on the same motor. Ignoring losses, what happens?", right: "Stall torque doubles and no-load speed halves", wrong: ["Both double", "Torque halves and speed doubles", "Power doubles"], why: "Gears trade speed for torque. They add no power." },
    { q: "Why does a very high ratio make an arm start slowly?", right: "The rotor's inertia grows with the square of the ratio", wrong: ["The motor's stall torque falls", "Gravity on the arm increases", "The arm gets heavier"], why: "Torque grows in proportion to N but the rotor's share of inertia grows as N²." },
    { q: "An encoder on the motor shaft reads perfectly steady, yet the arm tip wobbles by a few millimetres. What is the likely cause?", right: "Backlash between the motor and the joint", wrong: ["Too much reflected inertia", "Too high an efficiency", "The no-load speed is too low"], why: "The joint can move within the gear gaps without the motor moving, so a motor-side sensor cannot see it." },
  ],
} satisfies LessonQuiz;
