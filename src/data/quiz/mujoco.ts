import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Which of these belongs in the data, not the model?", right: "The knee's current angle", wrong: ["The length of the shin", "The mass of the foot", "The axis the knee turns about"], why: "The angle changes every step. The others describe what the robot is." },
    { q: "An undamped pendulum with no motor swings higher and higher in your simulator. What is happening?", right: "Integration error is adding energy", wrong: ["Gravity is slowly increasing", "The pendulum's mass is too small", "Friction is feeding the swing"], why: "Nothing drives it, so the extra energy is numerical. Try a smaller step or a different integrator." },
    { q: "A box has friction 0.2 and the floor 1.0, with equal priority and default settings. Which value does the contact use?", right: "1.0", wrong: ["0.2", "0.6", "1.2"], why: "By default MuJoCo takes the larger of the two." },
  ],
  check: [
    { q: "What does mj_step do?", right: "Advances the data by one timestep", wrong: ["Runs the simulation to the end", "Loads the model from a file", "Draws one video frame"], why: "You call it in a loop." },
    { q: "You halve the timestep and simulate the same length of time. How many steps do you need?", right: "Twice as many", wrong: ["Half as many", "The same number", "Four times as many"], why: "Steps = time ÷ timestep." },
    { q: "A simulation at one step size looks calm. How can you check the step is small enough?", right: "Halve the step and see whether the result changes much", wrong: ["Nothing more is needed once it does not explode", "Double the step and keep whichever looks smoother", "Run the same settings again and compare"], why: "A calm result can still be wrong. The same settings just give the same answer again." },
  ],
} satisfies LessonQuiz;
