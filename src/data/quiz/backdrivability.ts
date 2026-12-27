import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "It takes 0.3 N·m to creep a joint round from outside. What force does that need 0.15 m from the axis, pushing at right angles?", right: "2 N", wrong: ["0.045 N", "0.45 N", "20 N"], why: "Torque is force times distance, so force = 0.3 / 0.15 = 2 N." },
    { q: "You change a motor's gearbox from 10:1 to 50:1. Ignoring efficiency, how does the rotor inertia felt at the output change?", right: "25 times as large", wrong: ["5 times as large", "One fifth as large", "Unchanged"], why: "Reflected inertia grows with the ratio squared, and 5² = 25." },
    { q: "You cut a gear ratio to one third but need the same output torque from the same motor. Ignoring losses, what happens to winding heat?", right: "It becomes 9 times as large", wrong: ["It becomes 3 times as large", "It stays the same", "It falls to one third"], why: "Current must triple, and heat is I²R." },
    { q: "Your model says friction at the joint is 0.5 N·m, but it can be wrong by 20%. Below what contact torque can current not be trusted, ignoring noise?", right: "About 0.1 N·m", wrong: ["About 0.5 N·m", "About 0.02 N·m", "Any contact can be detected"], why: "The uncertain share is 20% of 0.5, which is 0.1 N·m. A smaller touch looks like friction changing." },
  ],
  check: [
    { q: "Which part of the push torque is still there when you turn a joint extremely slowly?", right: "Friction", wrong: ["Rotor inertia", "Back-EMF braking", "Viscous damping"], why: "Inertia needs acceleration, and damping and back-EMF need speed." },
    { q: "An unpowered motor is much harder to turn when its two wires are joined. Why?", right: "Back-EMF drives a current that opposes the motion", wrong: ["Joining the wires adds rotor inertia", "The gear ratio rises", "The magnets become stronger"], why: "Turning a motor generates voltage. A closed path lets current flow, and that current makes a torque against the motion." },
    { q: "Why does a low gear ratio help a leg that lands hard?", right: "The motor adds little inertia, so the impact puts less torque through the gears", wrong: ["Low ratios give the most holding torque", "It makes the leg heavier", "Friction becomes infinite"], why: "A light reflected rotor can be moved quickly by the impact instead of fighting it." },
  ],
} satisfies LessonQuiz;
