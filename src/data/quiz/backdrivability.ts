import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Which part of the resistance is still there when you turn a joint extremely slowly?", right: "Friction", wrong: ["Rotor inertia", "Back-EMF braking", "Damping"], why: "Inertia needs acceleration, and damping needs speed." },
    { q: "You change a gearbox from 10:1 to 50:1. Ignoring losses, how does the rotor inertia felt at the output change?", right: "25 times as large", wrong: ["5 times as large", "One fifth as large", "Unchanged"], why: "It grows with the ratio squared, and 5² = 25." },
    { q: "Your model says friction is 0.5 N·m but may be wrong by 20%. Ignoring noise, below what outside torque can current not be trusted?", right: "About 0.1 N·m", wrong: ["About 0.5 N·m", "About 0.02 N·m", "Any touch can be detected"], why: "20% of 0.5 is 0.1 N·m. A smaller touch looks like friction changing." },
  ],
  check: [
    { q: "An unpowered motor is harder to turn when its two wires are joined. Why?", right: "The voltage it makes drives a current that opposes the motion", wrong: ["Joining the wires adds inertia", "The gear ratio rises", "The magnets become stronger"], why: "A closed path lets current flow." },
    { q: "Why does a low gear ratio help a leg that lands hard?", right: "The rotor adds little inertia, so less torque goes through the gears", wrong: ["Low ratios give the most holding torque", "It makes the leg heavier", "Friction becomes very large"], why: "A lightly felt rotor can be moved quickly by the impact." },
    { q: "What does a low ratio cost when holding a load?", right: "More motor torque, so a bigger motor or more heat", wrong: ["Nothing at all", "More backlash", "A slower top speed"], why: "The motor must make more of the torque itself." },
  ],
} satisfies LessonQuiz;
