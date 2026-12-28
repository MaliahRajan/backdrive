import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A printed joint crushes under its screw heads before it is tight enough to stop slipping. Which change helps without more torque per screw?", right: "Add more screws, with washers under them", wrong: ["Use a smaller screw head", "Grease the faces between the parts", "Put the screws closer to the joint axis"], why: "More screws add clamping force and washers spread it. Grease lowers friction, and a smaller circle lowers the holding torque." },
    { q: "A shaft sits in two bearings with a weight hanging beyond them. What lowers the force on the bearings?", right: "Moving the bearings further apart", wrong: ["Moving the weight further out", "Moving the bearings closer together", "Tightening the bearings onto the shaft"], why: "A longer distance between supports gives them more leverage against the same torque." },
    { q: "A part with a screw thread will be taken apart many times. What is a good choice in a printed part?", right: "A metal thread, from a heat-set insert or a captive nut", wrong: ["A screw cutting a fresh path in the plastic each time", "Glue in the hole", "A longer screw jammed against the bottom"], why: "A metal thread survives repeated use. Plastic threads wear, and a bottomed screw clamps nothing." },
    { q: "When should a servo be set to its known middle position?", right: "Before the horn and link are fitted to it", wrong: ["After the whole arm is built", "Only if it moves the wrong way", "After the cables are tied"], why: "The horn's angle then corresponds to a known reading, and nothing can be driven into an obstacle by a surprise move." },
  ],
  check: [
    { q: "What mainly stops two clamped parts sliding over each other?", right: "Friction between their faces, produced by the screws' clamping force", wrong: ["The screw threads gripping the hole walls", "The weight of the screws", "Air pressure between the parts"], why: "The screw is in tension, the parts are squeezed, and friction grows with the squeezing force." },
    { q: "What is an axial load on a bearing?", right: "A force along the shaft", wrong: ["A force across the shaft", "The friction of the balls", "The torque that turns the shaft"], why: "Axial means along the axis. Across the shaft is radial." },
    { q: "Why assemble a robot in sub-assemblies?", right: "Each can be checked alone, so a fault has fewer places to hide", wrong: ["It uses fewer screws", "It makes the parts lighter", "It removes the need to plan an order"], why: "Testing a small group first narrows the search when something is stiff or loose." },
  ],
} satisfies LessonQuiz;
