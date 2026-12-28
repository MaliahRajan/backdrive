import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A policy trained only on the nominal model has large gains. Which change to the robot is most likely to make it oscillate?", right: "Commands reaching the joint later than in the simulator", wrong: ["A log file written after each run has finished", "The source code using longer variable names", "A target that was also used in training"], why: "A late braking torque pushes the swing instead of stopping it, more so with large gains." },
    { q: "A robot's foot friction is uncertain but its leg lengths were measured closely. Under domain randomisation, what should training do?", right: "Draw a new friction value for each episode from a plausible range", wrong: ["Fix friction at the best guess and draw the leg lengths from 0 to 1 m", "Train once with no friction at all", "Train a separate policy for every value and pick one by hand"], why: "Randomise what you do not know, over values it could really take." },
    { q: "A policy trained with delays of 0 to 40 ms meets a delay of 70 ms. What can you say?", right: "Nothing is promised, because 70 ms is outside the training range", wrong: ["It is safe, because delay was randomised", "It will behave as at 40 ms", "It will ignore the delay after a few steps"], why: "Tolerance was bought only inside the ranges used." },
  ],
  check: [
    { q: "What is the nominal model?", right: "The simulator with your single best estimate of every number", wrong: ["The simulator with the widest ranges", "The real robot", "The policy's smallest network"], why: "It has one value for each setting, not a range." },
    { q: "In the lesson, why did randomising only the mass not help on the stand-in robot?", right: "The robot's trouble came mainly from delay, which training never varied", wrong: ["The mass range did not include the robot's mass", "Mass has no effect on any joint", "The search tried no gains smaller than the winner"], why: "The range held 0.62 kg, and the same large gains were chosen." },
    { q: "What is the usual cost of making every range much wider than needed?", right: "A more cautious policy that performs worse in ordinary conditions", wrong: ["The robot's real mass changes", "The simulator stops using physics", "Testing on unseen worlds becomes unnecessary"], why: "One policy must cope with all the worlds, so it settles for timid behaviour." },
  ],
} satisfies LessonQuiz;
