import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Which of these is the action for a walking policy?", right: "A target for each joint", wrong: ["The camera image", "The reward score", "The battery voltage"], why: "Actions are what the robot does; observations are what it senses." },
    { q: "You reward only 'stay upright'. What will training most likely find?", right: "Standing still", wrong: ["A smooth walk", "Running", "Jumping"], why: "Nothing pays for moving, and moving risks falling." },
    { q: "Why push simulated robots at random during training?", right: "So the policy learns to recover from disturbances", wrong: ["To make training faster", "To save memory", "To reduce the number of joints"], why: "Real floors and hands push robots too." },
  ],
  check: [
    { q: "What changes during training?", right: "The numbers inside the policy", wrong: ["The robot's leg lengths", "The laws of physics", "The number of joints on the robot"], why: "Optimisation adjusts the network weights." },
    { q: "What is a penalty on changes in action for?", right: "Smoother, less jerky movement", wrong: ["Faster walking", "Longer episodes only", "Lower voltage"], why: "Jerky commands stress gears and transfer badly." },
    { q: "Why simulate thousands of robots at once?", right: "To collect experience much faster", wrong: ["Each robot learns a different reward", "Real robots come in thousands", "To make each robot's physics more accurate"], why: "Parallelism is what makes training take hours, not months." },
  ],
} satisfies LessonQuiz;
