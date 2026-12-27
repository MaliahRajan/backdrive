import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A 0.5 kg weight, 0.2 m out, is held 60° above level. What gravity torque should the feedforward add?", right: "About 0.49 N·m", wrong: ["About 0.98 N·m", "About 0.85 N·m", "0 N·m"], why: "The torque is mgL cos θ = 0.981 × cos 60° = 0.49 N·m." },
    { q: "In the lesson’s lift from hanging to level, where is the inertia term J × acceleration negative?", right: "While the joint is slowing down", wrong: ["While it is speeding up", "Whenever it is below level", "At every moment of the move"], why: "Braking needs a torque against the motion, so the planned acceleration is negative there." },
    { q: "With feedforward and Kp = 8 N·m/rad, the model misses 0.4 N·m of gravity torque. About how far off does the joint rest?", right: "0.05 rad, about 2.9°", wrong: ["3.2 rad", "0.4 rad, about 23°", "0°, feedforward removes it"], why: "Feedback must supply the missing torque: error = 0.4 / 8 = 0.05 rad." },
    { q: "A planned move asks for a peak of 1.5 N·m and the motor gives at most 1.2 N·m. What is the best fix?", right: "Plan a slower move", wrong: ["Raise Kp", "Scale up the model mass", "Read the plan further ahead"], why: "No controller can produce torque the motor lacks. A slower plan asks for less." },
  ],
  check: [
    { q: "What does a feedforward term use to choose its torque?", right: "The plan and a model, not the measured error", wrong: ["Only the measured error", "The sum of past errors", "The noise on the sensor"], why: "It is computed from what you intend to do and what you know about the machine." },
    { q: "Why keep feedback when you have feedforward?", right: "To correct what the model gets wrong or cannot know", wrong: ["Feedforward only works when nothing moves", "Feedback computes the gravity torque", "To make the plan smoother"], why: "Payloads, pushes and modelling errors are invisible to the model." },
    { q: "Does adding a correct feedforward term change whether the feedback loop is stable, when the term depends only on the plan and time?", right: "No: it is an input that does not react to the joint", wrong: ["Yes: it doubles the gain", "Yes: it always adds delay to the feedback", "Only if the mass is large"], why: "A signal that ignores the measurement cannot form a loop, though it can still drive the motor into its limit." },
  ],
} satisfies LessonQuiz;
