import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A link 0.15 m long turns through 2 radians. How long is the arc its end travels?", right: "0.30 m", wrong: ["0.15 m", "0.94 m", "2.15 m"], why: "Arc length is radius times angle in radians: 0.15 × 2." },
    { q: "A 0.20 m link points at 90° from the x axis. Where is its end?", right: "x = 0 m, y = 0.20 m", wrong: ["x = 0.20 m, y = 0 m", "x = 0.14 m, y = 0.14 m", "x = 0 m, y = -0.20 m"], why: "cos 90° is 0 and sin 90° is 1: straight up." },
    { q: "Which call gives the direction of a point with x = -3 and y = 4?", right: "math.atan2(4, -3)", wrong: ["math.atan2(-3, 4)", "math.atan(4 / -3)", "math.atan2(3, -4)"], why: "atan2 takes y first, then x. atan of the ratio would answer in the opposite direction." },
  ],
  check: [
    { q: "How many degrees are π/2 radians?", right: "90", wrong: ["45", "180", "57.3"], why: "π radians is 180 degrees, so half of π is 90." },
    { q: "In a right triangle, cosine of an angle is which ratio?", right: "Adjacent side divided by hypotenuse", wrong: ["Opposite side divided by hypotenuse", "Opposite side divided by adjacent side", "Hypotenuse divided by adjacent side"], why: "Cosine gives the share of the hypotenuse that lies beside the angle." },
    { q: "A program calls math.sin(90), meaning 90 degrees. What is wrong?", right: "math.sin takes radians, so the angle must be converted first", wrong: ["Sine is not defined at a right angle", "math.sin needs both x and y", "The answer comes back in degrees and must be converted"], why: "Use math.sin(math.radians(90)). The result of sine is a ratio with no unit." },
  ],
} satisfies LessonQuiz;
