import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Why does SLAM remember poses and scans rather than only the finished map?", right: "So the map can be redrawn when the poses are corrected", wrong: ["So the sensor can be switched off", "Because a grid map cannot be saved", "So that odometry stops drifting"], why: "When a pose moves, the points seen from it move with it." },
    { q: "A pose graph has only odometry edges, one between each pose and the next. What does optimising change?", right: "Nothing: the odometry poses already satisfy every edge", wrong: ["It removes the drift", "It moves the last pose to the first", "It halves every step"], why: "Every claim can be met exactly, so there is no disagreement to share out." },
    { q: "A scan matcher reports a good fit between two identical-looking rooms. What is the risk?", right: "A false loop closure that bends the map", wrong: ["The scans are deleted", "The sensor's range is reduced", "Odometry starts to run backwards"], why: "The solver believes the two poses are one place and pulls them together." },
  ],
  check: [
    { q: "What is a loop closure?", right: "Recognising an already visited place and adding that to the graph", wrong: ["Stopping the program's main loop", "Joining two walls in the map", "Driving the robot in a circle"], why: "It is a measurement between a new pose and an old one." },
    { q: "Out measures 210 cm and back 190 cm, and the robot ends where it began. Equal weights. How long is the outward move?", right: "200 cm", wrong: ["210 cm", "190 cm", "20 cm"], why: "Least squares makes out and back equal, missing each by 10 cm." },
    { q: "Why is one pose held fixed?", right: "Relative measurements alone would let the whole picture slide", wrong: ["The first scan has no noise", "NumPy needs a square matrix", "It stops false matches"], why: "Every edge is a difference between poses, so adding the same shift to all changes nothing." },
  ],
} satisfies LessonQuiz;
