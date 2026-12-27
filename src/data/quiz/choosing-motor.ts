import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "An arm holds 1 kg level at 0.3 m from the joint. Ignoring the arm's own weight, about what torque is that?", right: "2.9 N·m", wrong: ["0.3 N·m", "9.8 N·m", "0.09 N·m"], why: "Gravity torque when level is mass × g × length: 1 × 9.81 × 0.3 = 2.94 N·m." },
    { q: "A servo lists 3 N·m stall torque and no continuous figure. You must hold 1.5 N·m all day. What is the sound conclusion?", right: "The datasheet does not support it: stall is a momentary figure", wrong: ["It is fine, with 2× margin", "It is fine if the voltage is raised", "It will hold it but move slowly forever"], why: "Stall torque says what the servo can do for a moment, not what it can do without overheating." },
    { q: "Holding the same output torque, you change the gear ratio from 10 to 20 with the same motor and efficiency. What happens to the copper loss?", right: "It falls to about a quarter", wrong: ["It falls to about a half", "It doubles", "It does not change"], why: "Motor torque and current halve, and the loss goes as current squared. Warm copper makes the real drop slightly larger." },
    { q: "A 490 g actuator is mounted 0.25 m out from a level shoulder. How much extra holding torque does the shoulder need?", right: "About 1.2 N·m", wrong: ["About 0.12 N·m", "None, motors carry their own weight", "About 4.8 N·m"], why: "0.49 × 9.81 × 0.25 = 1.20 N·m." },
  ],
  check: [
    { q: "Which number should be compared with a joint that holds a load indefinitely?", right: "Continuous (rated) torque", wrong: ["Stall torque", "No-load speed", "Peak current"], why: "Holding for a long time is a heat question, and the continuous rating answers it." },
    { q: "A motor's no-load speed is exactly the speed your joint needs. Is that enough?", right: "No: at no-load speed it can deliver almost no torque", wrong: ["Yes", "Yes, if the gearbox is efficient", "Only for holding"], why: "Torque falls as speed rises, so the needed torque and speed must sit under the line together." },
    { q: "Why can a very high gear ratio be a poor choice even though it lowers motor current?", right: "Reflected rotor inertia grows with the ratio squared and the joint gets hard to back-drive", wrong: ["It lowers output torque", "It raises output speed", "It raises the winding resistance"], why: "Inertia seen at the output is N² times the rotor's, and friction is multiplied too." },
  ],
} satisfies LessonQuiz;
