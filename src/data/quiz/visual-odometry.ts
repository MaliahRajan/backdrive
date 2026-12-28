import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Between two pictures, near and far points have all moved left by the same amount. What did the camera most likely do?", right: "Turned to the right", wrong: ["Stepped to the right", "Drove forward", "Turned to the left"], why: "A step moves near points more than far ones; a turn to the right carries the whole picture left." },
    { q: "findEssentialMat and recoverPose return a step t = (0, 0, 1). What does that say?", right: "The camera moved straight back, by an unknown distance", wrong: ["The camera moved 1 m straight back", "The camera turned 1 radian", "The nearest point is 1 m away"], why: "t is how the points shift into the second camera's frame, so with no turn the camera went the opposite way. Its length is 1 by convention, whatever the real length." },
    { q: "A robot's heading estimate is off by 1 degree and it drives 10 m straight. Roughly how far to the side is its estimate?", right: "17 cm", wrong: ["1 cm", "1.7 cm", "1.7 m"], why: "10 x sin 1 degree = 0.17 m." },
  ],
  check: [
    { q: "Why must a matched point lie on a particular line in the second picture?", right: "It lies on one ray from the first camera, and the second camera sees that ray as a line", wrong: ["Cameras can only move along straight lines", "Features are only found on edges", "The lens bends every ray into that line"], why: "The unknown depth only moves the point along the line." },
    { q: "What does RANSAC protect the estimate against?", right: "Matches that disagree with the motion most matches share", wrong: ["The unknown length of the step", "Drift over a long path", "A wrongly measured focal length"], why: "Guesses are judged by how many matches agree, so a minority cannot drag them." },
    { q: "Which of these can supply the missing scale?", right: "Wheel odometry over the same step", wrong: ["A second round of RANSAC", "Matching more features", "A sharper lens"], why: "One real length is needed from outside the single camera." },
  ],
} satisfies LessonQuiz;
