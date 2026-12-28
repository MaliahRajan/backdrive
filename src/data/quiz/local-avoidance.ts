import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A robot drives at 0.2 m/s. It can change speed by 1 m/s each second and decides every 0.05 s. Which speeds are in its window, if its top speed is 0.5 m/s?", right: "0.15 to 0.25 m/s", wrong: ["0 to 0.5 m/s", "0.2 to 0.25 m/s", "0.1 to 0.3 m/s"], why: "In one step the speed can change by 1 × 0.05 = 0.05 m/s either way." },
    { q: "A pair of speeds would score highest, but its arc touches a chair. What happens?", right: "It is rejected before any scoring", wrong: ["It is chosen, and the robot brakes on arrival", "It is scored with a smaller clearance and may still win", "It is kept for the next control step"], why: "Safety is a test to pass, not a term in the score." },
    { q: "A robot aimed straight at its goal sits still inside a U-shaped desk. What helps most?", right: "Aim for points along a path from a global planner", wrong: ["Raise the weight on distance to the goal", "Sample twice as many pairs of speeds", "Lower the top speed of the robot"], why: "The planner lacks knowledge of the way round, which the path supplies." },
  ],
  check: [
    { q: "What does a local planner work from that a global planner on a stored map lacks?", right: "What the sensors see at this moment", wrong: ["The positions of the outer walls", "The place where the goal is", "The size of the robot"], why: "A stored map cannot show what has changed since it was made." },
    { q: "Why is the horizon not made extremely short?", right: "An obstacle would appear too late to stop for it", wrong: ["The arcs would no longer be circular", "The window would contain no speeds", "The robot could then only turn on the spot"], why: "The test must see at least as far as the robot needs to stop." },
    { q: "Why does the score include a term for speed?", right: "So that standing still is not preferred", wrong: ["So that collisions are rejected sooner", "So that the window becomes larger", "So that the goal is found on the map"], why: "Without it, a safe robot that does not move can score as well as anything." },
  ],
} satisfies LessonQuiz;
