import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "f = 400 pixels and cx = 320. A pixel in column 520 has a depth of 1.5 m. What is its X in the camera frame?", right: "0.75 m", wrong: ["1.95 m", "0.50 m", "-0.75 m"], why: "(520 - 320) x 1.5 / 400 = 0.75, to the right." },
    { q: "In one RANSAC try, three points are picked and a plane is made. How is the try scored?", right: "By how many points lie close to the plane", wrong: ["By the average distance of every point from it", "By the area of the triangle of the three points", "By how level the plane is"], why: "Points that do not belong are simply not counted, so they cannot drag the answer." },
    { q: "ICP lines up two scans of a perfectly round, plain ball. What can it not find?", right: "Which way the ball is turned", wrong: ["Where the middle of the ball is", "Whether the gap has stopped shrinking", "Which stored point is nearest to each new one"], why: "Every turn about the middle fits equally well." },
  ],
  check: [
    { q: "Why is a cloud thinned with voxels before processing?", right: "Fewer points make the later searches much quicker", wrong: ["It fills in the sides the camera cannot see", "It corrects a wrongly measured camera pose", "It turns the points into the robot frame"], why: "One average point per cube keeps the shape with far less data." },
    { q: "After removing the floor, the mean of a box's points is nearer the camera than the box's true middle. Why?", right: "Only the faces turned towards the camera were measured", wrong: ["RANSAC moved the box points", "Depth is always read too short", "The mean of points cannot lie inside a box"], why: "Hidden faces contribute no points." },
    { q: "What are the two steps that ICP repeats?", right: "Pair each point with its nearest, then move to fit the pairs", wrong: ["Pick three points at random, then count the inliers", "Blur the cloud, then threshold it", "Project the points to pixels, then search along the row"], why: "Pairs are redone after every move." },
  ],
} satisfies LessonQuiz;
