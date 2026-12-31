import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "An arm rests exactly on target while holding a weight, under PI control. What is producing the holding torque?", right: "The integral term", wrong: ["The proportional term", "Friction alone", "Nothing: no torque is needed"], why: "The error is zero, so the P term is zero. The total stored earlier still pushes." },
    { q: "Kp is 8, friction is 0.05 and inertia is 0.02. Which is true of Ki?", right: "It must be below 20", wrong: ["It must be above 20", "It must be below 8", "Any positive value is safe"], why: "The ceiling is Kp × friction ÷ inertia = 8 × 0.05 ÷ 0.02 = 20." },
    { q: "A joint is pressed against a stop with its motor at the limit, and the total keeps adding. What happens when the stop is removed?", right: "It shoots past the target", wrong: ["It moves gently to the target", "It stays where it was", "It stops short of the target"], why: "The stored total is far bigger than needed and only shrinks once the arm is past the target." },
  ],
  check: [
    { q: "The error is zero and has been for a while. What is the integral term doing?", right: "Holding its stored value", wrong: ["Falling back to zero by itself", "Growing steadily", "Changing sign"], why: "Adding zero changes nothing." },
    { q: "Code adds the error to the total without multiplying by dt. The loop is made ten times faster. What happens?", right: "The integral action becomes about ten times stronger", wrong: ["It becomes about ten times weaker", "Nothing changes", "It switches off"], why: "Ten times as many additions happen each second." },
    { q: "Why must a clamp on the I term be larger than the steady load?", right: "Otherwise the I term cannot hold the load and a gap remains", wrong: ["Otherwise the motor saturates", "Otherwise the loop runs late", "Otherwise the P term changes sign"], why: "At rest on target the I term carries the load by itself." },
  ],
} satisfies LessonQuiz;
