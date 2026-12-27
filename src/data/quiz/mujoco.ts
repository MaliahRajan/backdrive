import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Which of these belongs in the data, not the model?", right: "The knee's current angle", wrong: ["The length of the shin", "The mass of the foot", "The torque limit of a motor"], why: "The angle changes every step. The others describe what the robot is." },
    { q: "An undamped pendulum in your simulator swings higher every time. What is happening?", right: "Integration error is adding energy", wrong: ["Gravity is increasing", "The pendulum is too light", "The graphics are lagging"], why: "Nothing drives it, so extra energy is numerical. Use a smaller step or a better integrator." },
    { q: "You cannot measure the floor friction of every home. What helps?", right: "Train across a range of friction values", wrong: ["Set friction to zero", "Pick one value and hope", "Use a larger timestep"], why: "A controller that copes with a range is less sensitive to the real value." },
  ],
  check: [
    { q: "What does mj_step do?", right: "Advances the simulation by one timestep", wrong: ["Runs the simulation to the end", "Loads a model", "Draws one video frame"], why: "You call it in a loop." },
    { q: "Halving the timestep over the same simulated time needs…", right: "Twice as many steps", wrong: ["Half as many steps", "The same number", "Four times as many"], why: "Accuracy is bought with computation." },
    { q: "Why simulate before trying on the robot?", right: "Failures are free and fast", wrong: ["Simulation is always exactly right", "Real robots cannot be programmed", "It removes the need to test hardware"], why: "You still test on hardware, but with far fewer surprises." },
  ],
} satisfies LessonQuiz;
