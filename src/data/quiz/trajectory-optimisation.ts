import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A waypoint is 6 cm inside the penalty circle and the weight is 3. What does it add to the cost?", right: "108", wrong: ["18", "36", "324"], why: "The depth is squared, giving 36, and then multiplied by 3." },
    { q: "Why can gradient descent not move a path from below a table to above it?", right: "Every step goes downhill, and crossing the table is uphill", wrong: ["The start and goal are fixed in place and block it", "Waypoints can only move along the line of the path", "The step size is always too small to move far"], why: "The two sides are separate valleys, and descent never climbs out of one." },
    { q: "Every waypoint is outside the table but the robot still hits it. What happened?", right: "A straight piece between two waypoints crosses the table", wrong: ["The obstacle weight was set far too high", "The optimiser stopped before the start point moved", "The smoothing term was left out of the cost"], why: "The penalty is applied at the waypoints only, so the line between them is unchecked." },
  ],
  check: [
    { q: "What is a penalty in a cost?", right: "A term that makes breaking a rule expensive, though still possible", wrong: ["A limit the optimiser can never cross under any settings", "A random push that helps to escape a local minimum", "The number of steps the optimiser is allowed to take"], why: "It is a price, so the best answer may still pay some of it." },
    { q: "The points fly out of the room during optimisation. What do you try first?", right: "A smaller step size", wrong: ["A larger step size", "A higher obstacle weight", "Fewer descent steps only"], why: "Overshoot that grows each time means the step is too long for how steep the cost is." },
    { q: "What does an optimised path still need before a robot can follow it on time?", right: "A time scaling that respects the speed limits", wrong: ["A second set of random samples", "A heuristic for the distance to the goal", "A grid laid over the whole room"], why: "A path says where to be, and a time scaling says when." },
  ],
} satisfies LessonQuiz;
