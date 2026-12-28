import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Wheels 0.20 m apart. Left runs at 0.10 m/s and right at 0.30 m/s. What is the turning radius?", right: "0.20 m", wrong: ["0.10 m", "0.40 m", "1.00 m"], why: "v = 0.20 m/s, ω = 0.20 / 0.20 = 1 rad/s, so R = 0.20 m." },
    { q: "Why can the encoders not reveal that one wheel is slightly too big?", right: "They count wheel turns, and those are exactly as commanded", wrong: ["They only measure the motor current", "They stop counting when the robot curves", "They report position outside the robot directly"], why: "The error is in how far one turn carries the robot, which the encoder does not see." },
    { q: "Wheels 0.16 m apart. Which wheel speeds give 0.20 m/s forwards with a turn of 1.0 rad/s to the right?", right: "Left 0.28 m/s, right 0.12 m/s", wrong: ["Left 0.12 m/s, right 0.28 m/s", "Left 0.36 m/s, right 0.04 m/s", "Left 0.20 m/s, right 1.00 m/s"], why: "Right turns have negative ω: left = 0.20 + 0.08 and right = 0.20 − 0.08." },
  ],
  check: [
    { q: "Both wheels run at the same speed in opposite directions. What does the robot do?", right: "Spins on the spot", wrong: ["Stays completely still", "Drives in a straight line", "Circles about one wheel"], why: "The average is zero and the difference is not." },
    { q: "A wheel is asked to exceed its top speed during a curve. What keeps the robot on the intended curve?", right: "Slowing both wheels by the same factor", wrong: ["Cutting only the fast wheel down to the limit", "Speeding up the slow wheel to match", "Stopping the slow wheel"], why: "Only scaling keeps the ratio of the speeds, and so the radius." },
    { q: "Which robot can start moving directly sideways without turning first?", right: "One on three omni wheels", wrong: ["A two-wheel differential drive robot", "A car with front-wheel steering", "A two-wheel robot with a spare caster"], why: "Omni wheels slide along their axles, so their robot has no sideways limit." },
  ],
} satisfies LessonQuiz;
