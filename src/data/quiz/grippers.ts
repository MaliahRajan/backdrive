import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Two pads with friction coefficient 0.5 hold a 0.4 kg object still. What is the least squeeze by each pad?", right: "About 3.9 N", wrong: ["About 2.0 N", "About 7.8 N", "About 1.0 N"], why: "N = m g / (2 μ) = 0.4 × 9.81 / 1.0 = 3.9 N." },
    { q: "A cup has an area of 0.001 m² and the pressure difference is 30 kPa. What is the holding force?", right: "30 N", wrong: ["3 N", "300 N", "30 000 N"], why: "30 000 Pa × 0.001 m² = 30 N." },
    { q: "Which object is the poorest choice for an ordinary suction cup?", right: "A cloth bag", wrong: ["A pane of glass", "A smooth plastic lid", "A flat painted metal plate"], why: "Air passes through cloth, so little pressure difference builds up." },
  ],
  check: [
    { q: "What holds a box up between two flat vertical jaws?", right: "Friction at the pads, made possible by the squeeze", wrong: ["The squeeze forces themselves, which point upwards", "The pressure of the air under the box", "The weight of the two fingers"], why: "The two squeeze forces are level and cancel each other. Friction acts along the pads, upwards." },
    { q: "A finger is driven with the same torque but is made twice as long. What happens to the force at its tip?", right: "It halves", wrong: ["It doubles", "It stays the same", "It falls to a quarter"], why: "F = τ / r, so twice the length gives half the force." },
    { q: "What is a cost of very soft fingers?", right: "The exact position of the held object is less certain", wrong: ["They press harder on each small spot", "They cannot hold uneven shapes", "They need a flat, airtight surface"], why: "The object can shift inside fingers that give way." },
  ],
} satisfies LessonQuiz;
