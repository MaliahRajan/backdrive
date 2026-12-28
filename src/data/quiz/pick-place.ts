import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Why does the gripper go to a point above the box before moving to it?", right: "So that it arrives straight down and the open fingers do not sweep into the box", wrong: ["So that the joint angles can be skipped", "So that the box weighs less", "So that the camera can be switched off"], why: "A straight approach keeps the fingers clear until they are round the object." },
    { q: "The jaws close to 0 mm when the box should be 40 mm. What should the machine do?", right: "Treat it as a miss and go to a safe state", wrong: ["Lift anyway", "Squeeze harder and continue", "Report that the box was placed"], why: "Nothing is between the fingers." },
    { q: "Jaws open to 56 mm over a 40 mm part. What position error can each finger absorb?", right: "8 mm", wrong: ["16 mm", "56 mm", "4 mm"], why: "(56 − 40) / 2 = 8 mm." },
  ],
  check: [
    { q: "A program sends the close command and gets no error. What does that show?", right: "Only that the command was sent", wrong: ["That the object is held", "That the force is large enough", "That the object is in the right place"], why: "A check of width or another sensor is needed to know what happened." },
    { q: "Both joints change in equal steps between two poses. What path does the hand follow?", right: "In general a curve", wrong: ["Always a straight line", "Always a vertical line", "A path that never leaves the start"], why: "The hand's position depends on sines and cosines of the angles." },
    { q: "Why lower an object until contact before opening?", right: "So that it is set down and not dropped", wrong: ["So that friction becomes zero", "So that the jaws measure its width", "So that the arm needs no power"], why: "Opening above the surface lets it fall." },
  ],
} satisfies LessonQuiz;
