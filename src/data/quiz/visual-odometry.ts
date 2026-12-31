import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Between two pictures, near and far points have all moved left by the same amount. What did the camera most likely do?", right: "Turned to the right", wrong: ["Stepped to the right", "Drove forward", "Turned to the left"], why: "A step moves near points more than far ones; a turn to the right carries the whole picture left." },
    { q: "One moving camera estimates its step between two pictures. What can it not tell?", right: "How long the step was", wrong: ["Which way it turned", "Which way it stepped", "Which spots moved"], why: "A bigger world and a longer step give the same pictures." },
    { q: "Why is a heading error the worst kind in a chain of steps?", right: "The whole rest of the path swings round with it", wrong: ["It is removed by the next picture", "It changes the camera's focal length", "It only affects the first step"], why: "Each new step is added in the wrong direction, so the miss keeps growing." },
  ],
  check: [
    { q: "Why must a matched point lie on a particular line in the second picture?", right: "It lies on one ray from the first camera, and the second camera sees that ray as a line", wrong: ["Cameras can only move along straight lines", "Features are only found on edges", "The lens bends every ray into that line"], why: "The unknown depth only moves the point along the line." },
    { q: "What does RANSAC protect the estimate against?", right: "Matches that disagree with the motion most matches share", wrong: ["The unknown length of the step", "Drift over a long path", "A wrongly measured focal length"], why: "Guesses are judged by how many matches agree, so a minority cannot drag them." },
    { q: "Which of these can supply the missing scale?", right: "Wheel odometry over the same step", wrong: ["A second round of RANSAC", "Matching more features", "A sharper lens"], why: "One real length is needed from outside the single camera." },
  ],
} satisfies LessonQuiz;
