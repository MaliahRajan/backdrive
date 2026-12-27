import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Kd is 0.2 N·m per rad/s. The joint is exactly on target but moving forwards at 3 rad/s. What does the D term output?", right: "−0.6 N·m", wrong: ["+0.6 N·m", "0 N·m", "−15 N·m"], why: "The D term is −Kd × speed, so −0.2 × 3 = −0.6 N·m. It brakes even though the error is zero." },
    { q: "Kp is 4.5, inertia 0.02 and friction 0.05. Which Kd gives a damping ratio of 1?", right: "0.55 N·m per rad/s", wrong: ["0.6 N·m per rad/s", "0.3 N·m per rad/s", "4.45 N·m per rad/s"], why: "2 × √(4.5 × 0.02) = 0.6 is the total damping needed; friction already supplies 0.05." },
    { q: "Why does taking the derivative of the measurement remove the kick?", right: "The measured angle cannot jump when the target does", wrong: ["The measurement has no noise", "It makes Kd smaller during a step", "The target is differentiated more slowly"], why: "A real joint moves continuously, so its difference stays small at the instant the target changes." },
    { q: "You halve the loop period and keep unfiltered differencing of a noisy reading. What happens to the D term jitter?", right: "It roughly doubles", wrong: ["It roughly halves", "It stays the same", "It disappears"], why: "The same reading noise is divided by half the time." },
  ],
  check: [
    { q: "With the joint at rest, a little below a fixed target because of gravity, what does the D term contribute?", right: "Nothing, because nothing is changing", wrong: ["Enough torque to close the gap", "A torque equal to Kd × error", "A growing torque"], why: "The D term depends only on rate of change, so it cannot remove a sag." },
    { q: "A robot joint buzzes and feels warm while holding still, and stops when Kd is set to zero. What is the likeliest cause?", right: "Sensor noise amplified by the D term", wrong: ["Too little friction", "A kick from the target", "Gravity sag"], why: "Differencing turns tiny reading flickers into large torque spikes." },
    { q: "What is the cost of a very long filter time constant on the speed estimate?", right: "The damping arrives late and the swinging can return", wrong: ["The noise grows", "The sag grows", "The kick grows"], why: "A filtered speed lags the real speed, so the brake is applied at the wrong moment." },
  ],
} satisfies LessonQuiz;
