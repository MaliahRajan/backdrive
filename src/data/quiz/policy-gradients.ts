import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A policy gives an action a softmax chance. You add 5 to all the scores. What changes?", right: "None of the chances", wrong: ["Every chance rises by the same amount", "The chances move closer to equal", "The highest chance moves closer to 1"], why: "Softmax depends only on the differences between scores." },
    { q: "A drawn action gets a reward of 3 and the baseline is 5. What does the update do?", right: "Makes that action less likely", wrong: ["Makes that action more likely, since the reward is positive", "Leaves the policy unchanged", "Sets that action's chance to zero"], why: "The surprise is 3 − 5 = −2, so the score moves down." },
    { q: "Rewards are 2 and then 6, with discount 0.5. What return is credited to the first action?", right: "5", wrong: ["2", "8", "4"], why: "2 + 0.5 × 6 = 5." },
  ],
  check: [
    { q: "What does a policy gradient method adjust?", right: "The numbers that set how likely each action is", wrong: ["A table holding one value for each state and action", "The rewards that the environment gives", "The physics of the simulator"], why: "The policy itself is changed, without first learning a value for each action." },
    { q: "Why subtract a baseline that does not depend on the action?", right: "It keeps the expected direction and can reduce the noise", wrong: ["It makes every reward positive", "It removes the need to draw actions at random", "It guarantees that training finds the best action"], why: "It recentres the rewards without favouring any action on average." },
    { q: "A learner is 99.9% sure of a poor action. Why is that hard to undo?", right: "It hardly ever tries anything else, so gets little new evidence", wrong: ["Softmax cannot lower a score once raised", "The baseline becomes negative", "The reward for the other actions falls to zero"], why: "Learning comes only from actions that are tried." },
  ],
} satisfies LessonQuiz;
