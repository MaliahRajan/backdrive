import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A 0.2 kg point mass sits 0.3 m from an axis, and 0.09 N·m acts on it, flat on a table with no friction. What is its angular acceleration?", right: "5 rad/s²", wrong: ["1.5 rad/s²", "0.45 rad/s²", "15 rad/s²"], why: "J = 0.2 × 0.3² = 0.018 kg·m², and 0.09 ÷ 0.018 = 5 rad/s²." },
    { q: "A thin ring and a solid disc have the same mass and radius and turn about their centres. The same torque acts on each. Which speeds up faster?", right: "The disc, twice as fast", wrong: ["The ring, twice as fast", "Both at the same rate", "The disc, four times as fast"], why: "J is m R²/2 for the disc and m R² for the ring, so the disc has twice the angular acceleration." },
    { q: "A body of 2 kg has J = 0.03 kg·m² about its centre of mass. What is J about a parallel axis 0.1 m away?", right: "0.05 kg·m²", wrong: ["0.03 kg·m²", "0.23 kg·m²", "0.02 kg·m²"], why: "0.03 + 2 × 0.1² = 0.05 kg·m²." },
  ],
  check: [
    { q: "A mass on a light arm is moved from 5 cm to 15 cm from the axis. Its moment of inertia becomes", right: "9 times as large", wrong: ["3 times as large", "6 times as large", "27 times as large"], why: "Distance is squared: 3² = 9." },
    { q: "About which of these parallel axes does a body have the least moment of inertia?", right: "The one through its centre of mass", wrong: ["The one through one end", "Whichever is nearest the motor", "They are all the same"], why: "Every other parallel axis adds m d²." },
    { q: "A two-link arm straightens out from a folded pose. At the shoulder, its inertia", right: "rises, because mass has moved further from the axis", wrong: ["stays the same, because its mass is the same", "falls, because the arm is longer", "becomes zero when fully straight"], why: "J depends on where the mass is as well as how much there is." },
  ],
} satisfies LessonQuiz;
