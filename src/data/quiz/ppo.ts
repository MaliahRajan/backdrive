import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "The clip is 0.2. A good action's ratio is 1.6. What does the update do with it?", right: "It no longer pushes to make that action likelier", wrong: ["It pushes it back down to 1.2 at once", "It deletes the action from the batch for good", "It pushes harder, since the ratio is large"], why: "Past 1.2 the score of a good action is flat, so it has no slope." },
    { q: "The reward is 2, the critic gives the state 5, the next state is after a fall. What is the surprise?", right: "−3", wrong: ["3", "7", "2"], why: "After a fall nothing follows: 2 − 5 = −3." },
    { q: "What is a minibatch?", right: "A small random part of the batch used for one update", wrong: ["The first few steps of each episode", "A batch collected with a smaller robot", "The part of the batch that was clipped"], why: "A pass over the batch is split into several such parts." },
  ],
  check: [
    { q: "Why is it risky to reuse one batch for very many updates?", right: "The policy can move far from the actions the batch gives evidence about", wrong: ["The rewards in the batch change with each update", "The simulator slows down", "The critic is deleted after the first update"], why: "The data says nothing reliable about actions it never tried." },
    { q: "What is the critic for?", right: "Estimating value, so that actions can be judged during training", wrong: ["Choosing the actions on the robot", "Checking that the joints stay within limits", "Producing the rewards"], why: "The actor chooses actions; the critic only helps to train it." },
    { q: "Which statement about PPO's clip is true?", right: "It removes some of the push but does not bound how far the policy moves", wrong: ["It guarantees that every update improves the robot", "It limits the torque sent to the motors", "It stops the ratio ever leaving 0.8 to 1.2"], why: "Other actions still push, so ratios can leave the range." },
  ],
} satisfies LessonQuiz;
