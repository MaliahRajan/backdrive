import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "An arm holds 1 kg level 0.3 m from the joint. Ignoring the rod, about what torque is that?", right: "2.9 N·m", wrong: ["0.3 N·m", "9.8 N·m", "0.09 N·m"], why: "1 × 9.81 × 0.3 = 2.94 N·m." },
    { q: "A servo lists 3 N·m stall torque and no continuous figure. You must hold 1.5 N·m all day. What can you conclude?", right: "The sheet does not support it: stall is momentary", wrong: ["It is fine, with twice the margin", "It is fine at a higher voltage", "It will hold it, only slowly"], why: "Stall torque says nothing about heat over a long time." },
    { q: "A 490 g motor sits 0.25 m out from a level shoulder. How much extra holding torque does the shoulder need?", right: "About 1.2 N·m", wrong: ["About 0.12 N·m", "None", "About 4.8 N·m"], why: "0.49 × 9.81 × 0.25 = 1.20 N·m." },
  ],
  check: [
    { q: "Which figure should you compare with a load that is held for a long time?", right: "Continuous torque", wrong: ["Stall torque", "Top speed", "Peak current"], why: "Holding for long is a heat question." },
    { q: "A motor's top speed is exactly the speed your joint needs. Is that enough?", right: "No: at top speed it can give almost no torque", wrong: ["Yes", "Yes, if the gearbox is good", "Only for holding"], why: "Torque falls as speed rises." },
    { q: "Why can a very high ratio be a poor choice although it lowers current?", right: "The rotor feels much heavier and the joint is hard to push back", wrong: ["It lowers output torque", "It raises output speed", "It raises the wire's resistance"], why: "Reflected inertia grows with the ratio squared." },
  ],
} satisfies LessonQuiz;
