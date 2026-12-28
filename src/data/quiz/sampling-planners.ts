import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "What must a sampling planner be able to do in place of building a grid?", right: "Test one configuration, and a short move between two, for collision", wrong: ["List every obstacle square in configuration space", "Work out the shortest route before sampling starts", "Keep the robot still while it measures the room"], why: "Those two tests are all it asks, so it never has to describe the whole space." },
    { q: "The nearest tree point is (0, 0), the random point is (30, 40) and the step is 10. Where is the new point?", right: "(6, 8)", wrong: ["(10, 10)", "(30, 40)", "(3, 4)"], why: "The distance is 50, so the step is a fifth of the way: a fifth of 30 and of 40." },
    { q: "An RRT run ends with no route after its allowed tries. What can you conclude?", right: "Only that this run did not find one", wrong: ["That no route exists in the map", "That the goal is inside an obstacle", "That the step length is certainly too long"], why: "Another seed or more tries may succeed, so failure is not a proof." },
  ],
  check: [
    { q: "Which suits many different start and goal pairs in an unchanging room?", right: "A probabilistic roadmap", wrong: ["A new random tree grown from scratch each time", "A single straight-line collision test", "A tree with a goal bias of 100 per cent"], why: "The roadmap is built once and searched again for each pair." },
    { q: "What does probabilistically complete mean?", right: "The chance of finding an existing route approaches 1 with more samples", wrong: ["Every run finds a route within a fixed time", "The first route found is always the shortest", "The planner can prove that no route exists"], why: "It is a promise about the long run, with no deadline and nothing about length." },
    { q: "A planned link passes through a thin wall. What is the likely cause?", right: "The points tested along the link were too far apart", wrong: ["The random seed was too small a number", "The goal bias was set below 5 per cent", "The tree had too many points in it"], why: "The wall fitted between two neighbouring test points." },
  ],
} satisfies LessonQuiz;
