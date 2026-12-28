import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A 2 kg part rests on a spring floor of stiffness 10000 N/m, with g = 9.81 m/s². How deep does it sit?", right: "About 2 mm", wrong: ["About 0.2 mm", "About 20 mm", "Not at all, because it is at rest"], why: "The weight is 19.62 N, and 19.62 ÷ 10000 m is 1.96 mm." },
    { q: "Your time step is 0.01 s. Which contact time constant follows the rule of at least twice the step?", right: "0.03 s", wrong: ["0.005 s", "0.01 s", "0.015 s"], why: "Twice 0.01 s is 0.02 s, and only 0.03 s reaches it." },
    { q: "Which change cuts creep without claiming more grip than the surface has?", right: "Use an elliptic cone and raise impratio", wrong: ["Raise the friction coefficient to 3", "Make the box heavier", "Lengthen the time the box is watched"], why: "impratio hardens the friction constraint and leaves the coefficient alone." },
  ],
  check: [
    { q: "What does a penalty contact do with two overlapping shapes?", right: "Pushes them apart with a force that grows with the overlap", wrong: ["Moves them apart instantly with no force", "Stops the whole simulation", "Pulls them further together"], why: "The force is a penalty for the overlap." },
    { q: "Lowering the damping ratio of a MuJoCo contact from 1 towards 0.1 makes it", right: "Bouncier", wrong: ["Softer with less bounce", "Stickier sideways", "Faster to compute"], why: "Less damping removes less energy on impact." },
    { q: "A box stays still in reality on a slope but drifts slowly in the simulator. What is this called?", right: "Creep", wrong: ["Penetration", "Restitution", "Truncation"], why: "It is slow sliding where the friction rule says stick." },
  ],
} satisfies LessonQuiz;
