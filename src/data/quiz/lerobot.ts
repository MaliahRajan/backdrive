import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "What is the right answer the network is trained towards in behaviour cloning?", right: "The action the demonstrator gave for that observation", wrong: ["A reward for finishing the task", "The next camera picture", "The success rate of the last rollout"], why: "It is supervised learning on observation and action pairs." },
    { q: "A policy trained on starts near one pose fails from other poses. What helps most?", right: "Demonstrations that begin in those other poses", wrong: ["Many more demonstrations from the same pose", "Testing only from the original pose", "Running the policy with a longer time limit and nothing else"], why: "The data must cover where the policy will be." },
    { q: "Demonstrations pass a post on both sides, and the policy is trained with squared error. What is the risk?", right: "It averages the two and drives into the post", wrong: ["It always picks left, so it is safe", "It refuses to move and reports an error", "It alternates sides on successive tries by design"], why: "The average of two good actions can be a bad one." },
  ],
  check: [
    { q: "Why do errors compound in behaviour cloning?", right: "Each error leads to inputs further from the training data", wrong: ["The weights change while the policy runs", "The motors wear out during a trial", "The camera rate falls over time"], why: "The policy's own actions decide what it sees next." },
    { q: "In DAgger, which situations does the demonstrator label?", right: "Those the current policy gets itself into", wrong: ["Only the ones already in the first demonstrations", "Random joint angles never visited by anyone", "Only situations where the task succeeded"], why: "That puts data where it is needed." },
    { q: "What is the fairest measure of a cloned policy?", right: "Success over trials from start positions chosen beforehand", wrong: ["Its loss on the training rows", "Its best single run", "The number of weights in the network"], why: "Only rollouts include the effect of its own actions." },
  ],
} satisfies LessonQuiz;
