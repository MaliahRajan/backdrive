import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A piston of 500 mm² has 4 bar above atmosphere on one side and none on the other. What is its force, ignoring friction?", right: "200 N", wrong: ["20 N", "125 N", "2000 N"], why: "4 bar is 0.4 MPa, and 0.4 × 500 = 200 N." },
    { q: "Why does a hydraulic cylinder hold its position better than an air cylinder?", right: "The liquid hardly changes volume under load", wrong: ["The liquid is heavier, so it cannot move", "Oil makes the piston seals grip much harder", "The valves on an oil cylinder never close"], why: "A trapped liquid is far stiffer than trapped gas." },
    { q: "A series spring of 50 N·m/rad is twisted by 0.02 rad. What torque passes through it?", right: "1 N·m", wrong: ["2500 N·m", "0.0004 N·m", "50 N·m"], why: "Torque is stiffness times twist: 50 × 0.02 = 1 N·m." },
  ],
  check: [
    { q: "What must a pneumatic robot have that an electric one does not?", right: "A supply of compressed air and valves to steer it", wrong: ["A spring between each gearbox and its link", "A tank of oil and a return pipe to it", "An encoder on both sides of each joint"], why: "A compressor or cylinder of air, with valves, stands behind every pneumatic actuator." },
    { q: "What does a softer series spring do?", right: "Gives finer torque sensing but a slower response", wrong: ["Gives faster response but coarser sensing", "Makes the motor able to give more torque", "Removes the need to limit the arm's speed"], why: "Each count of twist is a smaller torque, and the natural frequency falls." },
    { q: "In a rigid geared joint, why is a collision so hard?", right: "The rotor's inertia, multiplied by the gearing, must stop too", wrong: ["The gears speed up sharply at the moment of contact", "The motor's current rises before the arm arrives", "The arm weighs more when it is moving than at rest"], why: "Through a gear ratio N the rotor inertia is felt N squared times over." },
  ],
} satisfies LessonQuiz;
