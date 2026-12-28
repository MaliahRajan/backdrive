import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "The Nav2 servers are running but not yet activated. You send a goal. What should you expect?", right: "The goal is not accepted", wrong: ["The robot drives without a map", "The servers activate the robot's motors and spin", "The goal replaces the map"], why: "A lifecycle node does its work only once it is active." },
    { q: "The robot radius is set much larger than the real robot. What is the likely symptom?", right: "No path through gaps the robot would fit", wrong: ["The robot scrapes walls", "The map is drawn mirrored", "Odometry drifts faster"], why: "The forbidden margins close narrow gaps." },
    { q: "Which problem can clearing the costmap cure?", right: "A remembered obstacle that is no longer there", wrong: ["A real box filling the only doorway", "A robot radius set too large", "A goal inside a wall"], why: "Anything real, or anything from the settings or the saved map, comes straight back." },
  ],
  check: [
    { q: "What does the planner server do?", right: "Finds a path across the costmap to the goal", wrong: ["Estimates where the robot is", "Saves the map to a file", "Reads the wheel encoders"], why: "Localisation gives the pose and the controller follows the path." },
    { q: "Why inflate beyond the robot's radius?", right: "So paths prefer to keep a distance from obstacles", wrong: ["To make the robot physically smaller", "So that the map file is smaller", "To remove moving people from the map"], why: "Cells near an obstacle are allowed but cost more." },
    { q: "Which costmap moves with the robot and covers only its surroundings?", right: "The local costmap", wrong: ["The global costmap", "The saved map", "The pose graph"], why: "The controller uses it to deal with what is close." },
  ],
} satisfies LessonQuiz;
