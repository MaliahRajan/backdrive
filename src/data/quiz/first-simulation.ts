import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A simulated robot is at 2.0 m, moving at 0.4 m/s, with dt = 0.5 s. Where is it after one step?", right: "2.2 m", wrong: ["2.4 m", "2.9 m", "0.2 m"], why: "New position is 2.0 + 0.4 × 0.5 = 2.2." },
    { q: "You halve dt and the simulated answer changes a great deal. What does that tell you?", right: "The step was too long to trust", wrong: ["The robot is too heavy", "The simulator is finished", "Longer steps would be better"], why: "A good enough step gives nearly the same answer when halved." },
    { q: "Wheels 0.2 m apart run at 0.1 m/s (left) and 0.5 m/s (right). How fast does the robot go forwards?", right: "0.3 m/s", wrong: ["0.4 m/s", "0.6 m/s", "2 m/s"], why: "Forward speed is the average of the two wheels." },
  ],
  check: [
    { q: "In one step of the simulator in this lesson, what is updated first?", right: "The speed, from the acceleration", wrong: ["The position, from the old speed", "The mass", "The time step"], why: "Speed is updated, then the new speed moves the position." },
    { q: "What is the main cost of a very short time step?", right: "More steps have to be calculated", wrong: ["The answer gets less accurate here", "The robot moves more slowly in the simulated world", "The wheels slip"], why: "Each step takes computing time." },
    { q: "Both wheels run forwards at the same speed. What path does the ideal robot follow?", right: "A straight line", wrong: ["A circle", "It spins on the spot", "A zigzag"], why: "The difference is zero, so there is no turning." },
  ],
} satisfies LessonQuiz;
