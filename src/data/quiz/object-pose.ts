import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A plain block is twice as long as it is wide, seen from above. How many turns in a full circle give the same outline, counting zero?", right: "2", wrong: ["1", "4", "Endlessly many"], why: "Only 0 and 180 degrees." },
    { q: "Why can the main direction of a cloud not tell 30 degrees from 210 degrees?", right: "A line has no front or back", wrong: ["The cloud has too few points", "atan2 only works below 180 degrees", "The centroid is measured wrongly"], why: "The spread along a line is the same either way along it." },
    { q: "An object is symmetric under a half turn and the estimate is exactly a half turn out. What are the scores?", right: "ADD large, ADD-S zero", wrong: ["ADD zero, ADD-S large", "Both large", "Both zero"], why: "Each point has moved across, yet another point sits where it was." },
  ],
  check: [
    { q: "What does RANSAC add to perspective-n-point with learned keypoints?", right: "It lets a few badly placed keypoints be ignored", wrong: ["It supplies the depth of each keypoint", "It removes the object's symmetry", "It trains the network"], why: "The pose is chosen by how many points agree." },
    { q: "Why run ICP from several starting turns?", right: "One start may settle in a wrong pose that another start avoids", wrong: ["It makes each run faster", "It gives the camera's pose", "It removes the need for a stored model"], why: "ICP finds the nearest good fit, which depends on where it starts." },
    { q: "The camera's pose on the robot is wrong by 2 cm sideways. What happens to the objects' positions in the base frame?", right: "Each is wrong by 2 cm, however good the estimator", wrong: ["Only symmetric objects are wrong", "ICP corrects it automatically", "Only far objects are wrong"], why: "The same wrong transform is multiplied into every result." },
  ],
} satisfies LessonQuiz;
