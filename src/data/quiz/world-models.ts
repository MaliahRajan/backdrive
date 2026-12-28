import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A world model fits its recordings very closely. What does that tell you about pushes much harder than any recorded?", right: "Nothing reliable", wrong: ["It is just as accurate there", "It is more accurate there", "The motor has no limit"], why: "The error was only measured where there was data." },
    { q: "Why did the search pick very large gains in the gentle model?", right: "The model promised pushes the real motor cannot give", wrong: ["Large gains are always best on real carts", "The recordings contained large pushes", "The search was random"], why: "A search seeks out whatever scores well in the model, mistakes included." },
    { q: "What is added to the data in each round of the loop?", right: "What happened when the chosen controller ran for real", wrong: ["The model's own predictions", "Only the successful imagined runs", "A new mark position"], why: "Only real experience can correct the model." },
  ],
  check: [
    { q: "What does a world model take in and give out?", right: "State and action in, next state out", wrong: ["Next state in, action out", "Reward in, camera picture out", "Instruction in, success rate out"], why: "It predicts what happens next." },
    { q: "Why imagine only short runs from recorded states?", right: "There is less room for errors to build on one another", wrong: ["Short runs need no model", "It removes the need for real data", "It makes the motor stronger"], why: "Each imagined step feeds the next." },
    { q: "Several models disagree strongly about one prediction. What is the sensible reading?", right: "The data does not settle it, so be careful there", wrong: ["The largest prediction is right", "All the models are perfect", "The robot has no sensors"], why: "Disagreement is a sign of doubt." },
  ],
} satisfies LessonQuiz;
