import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A piston of 500 mm² has 4 bar on one side and none on the other. What is its force, ignoring friction?", right: "200 N", wrong: ["20 N", "125 N", "2000 N"], why: "4 bar is 0.4 newtons per mm², and 0.4 × 500 = 200 N." },
    { q: "Why does an oil cylinder hold its position better than an air cylinder?", right: "The liquid hardly changes volume under load", wrong: ["The liquid is heavier, so it cannot move", "Oil makes the seals grip much harder", "Oil valves never close"], why: "A trapped liquid is far stiffer than trapped gas." },
    { q: "A spring of 50 N·m/rad is twisted by 0.02 rad. What torque passes through it?", right: "1 N·m", wrong: ["2500 N·m", "0.0004 N·m", "50 N·m"], why: "Torque is stiffness times twist." },
  ],
  check: [
    { q: "What must you do before touching a cylinder that holds something up?", right: "Lower or block the load, then release the pressure", wrong: ["Only switch off the electricity", "Release the pressure with the load still hanging", "Feel along the hose for leaks"], why: "A held load can fall when the pressure goes." },
    { q: "What does a softer spring in a joint do?", right: "Senses torque more finely but responds more slowly", wrong: ["Responds faster but senses more coarsely", "Gives the motor more torque", "Removes the need for speed limits"], why: "Each step of twist is a smaller torque, and the joint bounces more slowly." },
    { q: "In a rigid geared joint, why is a collision so hard?", right: "The rotor, felt heavier through the gears, must stop too", wrong: ["The gears speed up at contact", "The current rises before contact", "A moving arm weighs more"], why: "A spring lets the arm stop before the motor does." },
  ],
} satisfies LessonQuiz;
