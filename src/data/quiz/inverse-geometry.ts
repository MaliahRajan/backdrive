import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Links are 0.25 m and 0.15 m with no joint limits. How many solutions are there for a target 0.30 m away?", right: "Two", wrong: ["One", "None", "Endlessly many"], why: "0.30 is strictly inside the range 0.10 to 0.40, so the two circles cross twice." },
    { q: "For links 0.20 m and 0.15 m, a target gives cos θ2 = 0. What is the elbow angle?", right: "+90 or −90 degrees", wrong: ["0 or 180 degrees", "+45 or −45 degrees", "There is no solution"], why: "The angles with zero cosine are a right angle either way." },
    { q: "A target is well out of reach. What should the solver do by default?", right: "Report that there is no solution and leave the arm still", wrong: ["Clamp the cosine and move without comment", "Use the previous target's cosine", "Lengthen L2 in the formula until it fits"], why: "Moving somewhere else in silence hides the fault." },
  ],
  check: [
    { q: "What do the two solutions for a reachable target share?", right: "The hand position", wrong: ["The elbow position", "The shoulder angle", "The sign of the elbow angle"], why: "They are two arm shapes ending at the same point." },
    { q: "How can you test a computed pair of angles?", right: "Run forward kinematics and compare with the target", wrong: ["Check that both angles are positive", "Check that the two angles add to 90 degrees", "Call acos a second time"], why: "Forward kinematics gives exactly one position for the angles." },
    { q: "Why allow a tiny margin before refusing a cosine above 1?", right: "Rounding can push a reachable edge target just past 1", wrong: ["Real arms can stretch a little", "Cosines can be slightly above 1 for large angles", "It doubles the workspace"], why: "Floating-point arithmetic is not exact." },
  ],
} satisfies LessonQuiz;
