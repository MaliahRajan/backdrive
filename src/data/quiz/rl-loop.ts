import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "In the stick task, which of these is the action?", right: "The torque the policy chooses", wrong: ["The angle of the stick", "The point earned for staying up", "Gravity"], why: "The action is what the agent sends to the environment." },
    { q: "Rewards are 1, 1, 1 and gamma is 0.5. What is the return?", right: "1.75", wrong: ["3", "1.5", "0.875"], why: "1 + 0.5 + 0.25 = 1.75." },
    { q: "Random search has a best score of 300. A nudged policy scores 290. What should it do?", right: "Go back to the numbers that scored 300", wrong: ["Keep the nudged numbers", "Stop searching", "Reset the score to 290"], why: "A change is kept only if the score rises." },
  ],
  check: [
    { q: "Which pair does the environment send back after an action?", right: "An observation and a reward", wrong: ["A policy and a gamma", "An action and a seed", "A model and a policy"], why: "It reports what can be seen and how well it went." },
    { q: "A robot walks until a 20 second limit ends the attempt. The episode is", right: "Truncated", wrong: ["Terminated", "Discounted", "Failed"], why: "The limit is outside the task; the robot could have gone on." },
    { q: "Why test a learnt policy from several starts?", right: "One episode can succeed by the luck of its start", wrong: ["Rewards cannot be added from one start", "Gamma needs three starts", "The policy changes by itself between runs"], why: "A single episode samples one situation." },
  ],
} satisfies LessonQuiz;
