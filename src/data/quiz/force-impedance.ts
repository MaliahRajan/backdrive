import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A virtual spring of 300 N/m has its target 15 mm below a much stiffer surface. About what force does the arm hold on the surface?", right: "4.5 N", wrong: ["20 N", "0.45 N", "45 N"], why: "300 × 0.015 = 4.5 N, because nearly all the stretch is in the soft spring." },
    { q: "A hand force of 3 N straight up is wanted. The shoulder's column of the Jacobian is (−0.25, 0.173). What shoulder torque does it need, before gravity?", right: "About 0.52 N·m", wrong: ["About 0.75 N·m in the other direction", "About 17 N·m", "3 N·m"], why: "The torque is the column dotted with the force: 0.173 × 3 = 0.52 N·m." },
    { q: "Which value can you not safely raise without limit on a controller with delay?", right: "Both the virtual stiffness and the virtual damping", wrong: ["Only the stiffness, since damping always calms", "Neither, if the computer is fast at arithmetic", "Only the damping, since springs cannot oscillate"], why: "Both forces arrive late, and late forces can feed the motion." },
  ],
  check: [
    { q: "What does lowering the stiffness cost you?", right: "The hand is moved further by disturbances and model errors", wrong: ["The arm can no longer feel contact", "The motors need a position sensor no longer", "The first impact becomes larger in proportion"], why: "The same spring that gives way to a table gives way to anything else." },
    { q: "In admittance control, what is measured and what is commanded?", right: "Force is measured and motion is commanded", wrong: ["Motion is measured and motor torque is commanded", "Force is measured and force is commanded directly", "Nothing is measured; the path is replayed"], why: "The measured force drives a model whose motion the position controller follows." },
    { q: "A soft virtual spring is used, yet the finger still hits hard at first. What helps most?", right: "Approach more slowly", wrong: ["Set the target deeper", "Add an integral term", "Raise the stiffness"], why: "The first bump comes from the moving mass and its speed, not from the spring." },
  ],
} satisfies LessonQuiz;
