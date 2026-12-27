import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Kp is 4 N·m/rad and the joint is 0.25 rad past its target. What does the controller output?", right: "−1 N·m", wrong: ["+1 N·m", "−16 N·m", "0 N·m"], why: "Error is target minus measured, so it is −0.25 rad. Times 4 gives −1 N·m, pushing back." },
    { q: "You double Kp on the arm with no gravity. What happens to the response?", right: "It moves faster and overshoots more", wrong: ["It moves faster and overshoots less", "It moves slower and overshoots more", "Only the final angle changes"], why: "A stiffer spring arrives sooner and carries more speed past the target." },
    { q: "A level arm needs 2 N·m to hold and Kp is 40 N·m/rad. About how far does it sag?", right: "0.05 rad, about 3°", wrong: ["0.5 rad, about 29°", "20 rad", "Not at all"], why: "At rest Kp × error equals the load, so error ≈ 2 / 40 = 0.05 rad." },
    { q: "A gain works at a 1 ms loop but the joint shakes violently at 80 ms. Why?", right: "Each torque is held too long and arrives out of date", wrong: ["The motor gets stronger in slow loops", "Friction disappears at slow rates", "Radians change with the loop rate"], why: "Delay turns a restoring push into one that can add energy." },
  ],
  check: [
    { q: "When does a pure proportional controller output zero?", right: "When the measured value equals the target", wrong: ["When the joint stops moving", "When friction equals the load", "After a fixed time"], why: "The output depends only on the error." },
    { q: "Your motor is saturated while moving to a far target. What does raising Kp do during that time?", right: "Nothing: it is already giving all it can", wrong: ["Makes it move faster", "Reduces its speed", "Removes the sag"], why: "Above the limit, every requested value becomes the same actual torque." },
    { q: "The same arm now carries twice the mass. With the same Kp, and a sag of only a few degrees, what happens when holding level?", right: "It sags roughly twice as far", wrong: ["It sags half as far", "The sag does not change", "It rises above level"], why: "The holding torque doubles, so the error needed to produce it roughly doubles." },
  ],
} satisfies LessonQuiz;
