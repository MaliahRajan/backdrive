import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Two level fingers hold a block whose sides each lean 15 degrees. Which friction coefficient is the smallest of these that passes the test?", right: "0.3", wrong: ["0.1", "0.2", "0.25"], why: "The test needs arctan μ above 15 degrees, so μ above 0.268. Of these only 0.3 is." },
    { q: "Each pad presses with 3 N and μ = 0.5. What total load along the faces can friction answer?", right: "3 N", wrong: ["1.5 N", "6 N", "9 N"], why: "2 × 0.5 × 3 = 3 N." },
    { q: "Why can two needle points not hold a box against every twist?", right: "They have no torque about the line that joins them", wrong: ["They have no friction along the faces", "Their forces cannot be equal and opposite", "They cannot push along the surface normal"], why: "Both forces act at points on that line, so neither can turn the box about it or stop it turning." },
  ],
  check: [
    { q: "In a flat picture, when do two fingers give force closure?", right: "When the line between the contacts lies inside both friction cones", wrong: ["When the two contacts are at the same height", "When the fingers press with equal force on any two points", "When the line lies inside at least one of the cones"], why: "Both fingers must be able to push along the line without slipping." },
    { q: "What does force closure fail to tell you?", right: "Whether the gripper squeezes hard enough for the load", wrong: ["Whether friction is involved", "Whether the contacts could balance a push", "Whether the line between contacts matters"], why: "It says suitable forces exist, not that the motors can make them." },
    { q: "A held box keeps swinging in the pads. Which change reduces the twisting torque itself?", right: "Gripping closer to the centre of mass", wrong: ["Squeezing harder", "Using rubber pads", "Opening the jaws wider before closing"], why: "Torque is weight times distance. The other changes affect what can be resisted or how wide the jaws start, not the torque from the weight." },
  ],
} satisfies LessonQuiz;
