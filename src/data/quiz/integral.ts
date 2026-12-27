import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "An arm has stopped exactly on target under PI control while holding a weight. What is producing the holding torque?", right: "The integral term", wrong: ["The proportional term", "Friction alone", "Nothing, no torque is needed"], why: "The error is zero, so the P term is zero. The total stored earlier is what still pushes." },
    { q: "Ki is 3 N·m per rad·s. The error stays at 0.1 rad for 2 s, starting from an empty total. What is the I term?", right: "0.6 N·m", wrong: ["0.3 N·m", "6 N·m", "0.2 N·m"], why: "The total is 0.1 × 2 = 0.2 rad·s, and 3 × 0.2 = 0.6 N·m." },
    { q: "Kp is 8, friction b is 0.05 and J is 0.02. Which statement about Ki is right for small movements about level?", right: "It must be below 20", wrong: ["It must be above 20", "It must be below 8", "Any positive value is stable"], why: "The limit is Kp × b / J = 8 × 0.05 / 0.02 = 20." },
    { q: "A joint is pressed against a stop with its motor saturated, and the integrator keeps adding. What happens when the stop is removed?", right: "It shoots past the target while the stored total unwinds", wrong: ["It moves gently to the target", "It stays where it was", "It stops short of the target"], why: "The stored total is far larger than needed and only shrinks while the error has the opposite sign." },
  ],
  check: [
    { q: "The error is zero and has been for a while. What is the integral term doing?", right: "Holding its stored value", wrong: ["Falling back to zero on its own", "Growing steadily", "Changing sign"], why: "Adding zero changes nothing, so the total keeps whatever it had." },
    { q: "Code does total += error with no loop period. The loop is changed from 100 Hz to 1000 Hz. What happens to the integral action?", right: "It becomes about ten times stronger", wrong: ["It becomes about ten times weaker", "Nothing changes", "It switches off"], why: "Ten times as many additions happen each second, so the total grows ten times as fast." },
    { q: "Why must a clamp on the I term be larger than the steady load?", right: "Otherwise the I term cannot supply the whole holding torque and a gap remains", wrong: ["Otherwise the motor saturates", "Otherwise the loop runs late", "Otherwise the P term changes sign"], why: "At rest on target the I term carries the load by itself." },
  ],
} satisfies LessonQuiz;
