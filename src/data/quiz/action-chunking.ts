import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A chunk asked for at a pause reads 0, 0, 0, 1, 1. The robot runs only the first 3 and looks again, seeing the same thing. What happens?", right: "It stays at the pause", wrong: ["It moves on after three looks", "It moves backwards", "It runs all five entries the second time"], why: "Every look gives the same three zeros." },
    { q: "What does temporal ensembling average?", right: "Several chunks' guesses for the same moment", wrong: ["Neighbouring moments within one chunk", "The joint angles of the leader and the follower", "The success rates of several policies"], why: "Old and new chunks overlap, so one moment has several predictions." },
    { q: "Which change makes a chunking policy react sooner to a moved object?", right: "Run fewer actions of each chunk before looking again", wrong: ["Predict longer chunks and run all of each", "Lower the camera's frame rate", "Record longer demonstrations"], why: "Reaction waits for the next look." },
  ],
  check: [
    { q: "A task has 600 steps and the policy runs whole chunks of 50. How many decisions does it make?", right: "12", wrong: ["50", "600", "30,000"], why: "600 divided by 50." },
    { q: "In LeRobot's ACT, what must be true to use temporal ensembling?", right: "The policy is asked at every step", wrong: ["The chunk length is 1", "Training used no transformer", "There are no cameras"], why: "n_action_steps must be 1, so that there are overlapping chunks to combine." },
    { q: "Which of these is used only while training ACT?", right: "The encoder that reads the true chunk to capture its style", wrong: ["The camera network", "The decoder that outputs the chunk", "The joint position input"], why: "There is no true chunk at run time, so the style numbers are set to zero." },
  ],
} satisfies LessonQuiz;
