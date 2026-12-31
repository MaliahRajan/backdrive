import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A 0.5 kg weight, 0.2 m out, is held 60° above level. Level needs 0.98 N·m and cos 60° is 0.5. What should feedforward add?", right: "About 0.49 N·m", wrong: ["About 0.98 N·m", "About 1.96 N·m", "Nothing"], why: "Gravity has half its leverage at 60°: 0.98 × 0.5 = 0.49 N·m." },
    { q: "In a move, when is the inertia part of the torque negative?", right: "While the joint is slowing down", wrong: ["While it is speeding up", "Whenever it is below level", "For the whole move"], why: "Braking needs a torque against the motion." },
    { q: "A planned move needs a peak of 1.5 N·m and the motor gives at most 1.2. What is the best fix?", right: "Plan a slower move", wrong: ["Raise Kp", "Tell the model the arm is heavier", "Switch feedback off"], why: "No controller can give torque the motor does not have." },
  ],
  check: [
    { q: "What does feedforward use to choose its torque?", right: "The plan and a model, not the measured error", wrong: ["Only the measured error", "The sum of past errors", "The noise on the sensor"], why: "It is worked out from what you intend and what you know about the machine." },
    { q: "Why keep feedback when you have feedforward?", right: "To correct what the model gets wrong or cannot know", wrong: ["Feedforward only works when nothing moves", "Feedback works out the gravity torque", "To make the plan smoother"], why: "Extra loads and knocks are invisible to the model." },
    { q: "A controller has a model 10% light and no feedback. What happens on a move?", right: "The arm ends far from the target and nothing corrects it", wrong: ["It ends exactly on target", "It moves 10% faster", "It stops itself"], why: "With no measurement the shortfall is never noticed." },
  ],
} satisfies LessonQuiz;
