import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A 10-tooth gear drives a 40-tooth gear. The motor turns at 200 rad/s and gives 0.05 N·m. With no losses, what comes out?", right: "50 rad/s and 0.2 N·m", wrong: ["800 rad/s and 0.0125 N·m", "50 rad/s and 0.0125 N·m", "200 rad/s and 0.2 N·m"], why: "The ratio is 4. Speed divides by 4 and torque multiplies by 4." },
    { q: "A motor stalls at 0.02 N·m. Its 150:1 gearbox is 70% efficient. What is the output stall torque?", right: "2.1 N·m", wrong: ["3.0 N·m", "0.9 N·m", "0.014 N·m"], why: "0.02 × 150 × 0.7 = 2.1 N·m." },
    { q: "Three stages each have 1° of play. Which play reaches the joint almost in full?", right: "The last stage's, next to the joint", wrong: ["The first stage's, next to the motor", "All three count equally", "Whichever turns fastest"], why: "Play in an early stage is divided by the ratios after it." },
  ],
  check: [
    { q: "You fit a gearbox with twice the ratio to the same motor. Ignoring losses, what happens?", right: "Stall torque doubles and top speed halves", wrong: ["Both double", "Torque halves and speed doubles", "Power doubles"], why: "Gears trade speed for torque. They add no power." },
    { q: "Why can a very high ratio make an arm start slowly?", right: "The rotor's inertia felt at the joint grows with the ratio squared", wrong: ["The motor's stall torque falls", "Gravity on the arm increases", "The arm gets heavier"], why: "Torque grows with N but the rotor's share of inertia grows with N²." },
    { q: "A sensor on the motor shaft reads steady, yet the arm tip wobbles by a few millimetres. Likely cause?", right: "Backlash between the motor and the joint", wrong: ["Too much reflected inertia", "Too high an efficiency", "The top speed is too low"], why: "The joint can move inside the gear gaps without the motor moving." },
  ],
} satisfies LessonQuiz;
