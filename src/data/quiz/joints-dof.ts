import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A desk lamp has a hinge at the base, a hinge halfway up and a ball joint at the shade. How many joint freedoms is that?", right: "5", wrong: ["3", "4", "9"], why: "1 + 1 + 3 = 5. The ball joint counts three." },
    { q: "A flat loop has 7 links, counting the ground, and 8 hinges. What does Grübler's formula give?", right: "2", wrong: ["1", "3", "8"], why: "3 × (7 − 1 − 8) + 8 = −6 + 8 = 2." },
    { q: "A flat arm has two sliders that both move along the same direction, and nothing else. What can its hand do?", right: "Move along one line only", wrong: ["Cover a rectangle", "Move and turn independently", "Cover a ring"], why: "Both motors push the same way, so there is one hand freedom despite two joint freedoms." },
  ],
  check: [
    { q: "Which joint gives exactly one degree of freedom?", right: "A prismatic joint", wrong: ["A spherical joint", "A universal joint", "A cylindrical joint"], why: "A slider is described by one distance. The others need three, two and two numbers." },
    { q: "How many degrees of freedom does a free rigid body have in three-dimensional space?", right: "6", wrong: ["3", "4", "9"], why: "Three for position and three for orientation." },
    { q: "When is an arm redundant?", right: "When it has more joint freedoms than its task needs", wrong: ["When two of its motors are identical", "When it has a closed loop", "When it has a joint that slides"], why: "Spare freedom means many poses satisfy the same task." },
  ],
} satisfies LessonQuiz;
