import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "For the flat arm, x' has angle rate = speed and speed rate = −2.5 × speed + 50 × u. The speed is 2 rad/s and u is 0.1 N·m. What is x'?", right: "[2, 0]", wrong: ["[0, 2]", "[2, 5]", "[0.1, −5]"], why: "Angle rate is the speed, 2. Speed rate is −2.5 × 2 + 50 × 0.1 = 0: the torque exactly cancels friction." },
    { q: "A system has eigenvalues −3 ± 4j. What does it do after a small push?", right: "Swings, with the swings dying away", wrong: ["Swings with growing size", "Creeps back without swinging", "Moves away without returning"], why: "The negative real part means decay. The imaginary part means it swings on the way." },
    { q: "For the upright arm with k2 fixed at 0.35, which angle gain k1 fails to hold it up?", right: "0.8 N·m per radian", wrong: ["1.5 N·m per radian", "3 N·m per radian", "9 N·m per radian"], why: "k1 must exceed m·g·L = 0.981. Below that, gravity pulls harder than the controller pushes back." },
    { q: "A sampled closed loop has eigenvalues 0.4 and −1.1. What happens?", right: "It is unstable: one has size above 1", wrong: ["Stable: their sum is below 1", "Stable: one of them is negative", "It holds still"], why: "Each step multiplies that mode by −1.1, so it flips sign and grows by 10% every time." },
  ],
  check: [
    { q: "Which pair is a sensible state for one motor-driven joint?", right: "Angle and angular speed", wrong: ["Angle and motor temperature only", "Torque and target", "Kp and Kd"], why: "With the angle, the speed and the future torques you can predict the motion." },
    { q: "u = −Kx changes the system matrix from A to what?", right: "A − BK", wrong: ["A + K", "B − AK", "KA"], why: "Substitute u = −Kx into x' = Ax + Bu and collect the terms in x." },
    { q: "Two identical wheels receive the same command and start at different speeds. Can that command make their speeds differ by any amount you like?", right: "No: the difference is not controllable", wrong: ["Yes, with a large enough gain", "Yes, with a faster loop", "Yes, if K is chosen by pole placement"], why: "The input moves both equally, so it never acts on the difference." },
  ],
} satisfies LessonQuiz;
