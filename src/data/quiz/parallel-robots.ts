import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A flat robot has a base and six moving links joined by eight hinges. What does the counting rule give for its degrees of freedom?", right: "2", wrong: ["1", "3", "8"], why: "The base makes seven links: 3 × (7 − 1 − 8) + 8 = −6 + 8 = 2." },
    { q: "A five-bar is pushed at one pose and moves 12 mm. At the same place a serial arm moves 18 mm under the same push. How does their stiffness compare there?", right: "The five-bar is 1.5 times as stiff", wrong: ["The arm is 1.5 times as stiff", "The five-bar is 6 times as stiff", "They are equally stiff everywhere"], why: "Less movement under the same force means stiffer: 18 / 12 = 1.5." },
    { q: "A five-bar's two hand links are in one straight line. Both motors are locked. What can the hand do?", right: "Move a little at right angles to that line", wrong: ["Nothing: locked motors hold it rigidly", "Move only along the line of the two links", "Swing right round one of the motors"], why: "Neither link can resist a push across the line they share." },
  ],
  check: [
    { q: "Why can a parallel robot's moving parts be light?", right: "Its motors can stay on the base", wrong: ["It has fewer links than a serial arm", "It needs no joints at the hand", "Its passive joints supply the torque"], why: "Only the links move; the motors are fixed." },
    { q: "For most parallel robots, which calculation is the straightforward one?", right: "Motor values from the pose of the moving part", wrong: ["Pose of the moving part from motor values", "Both are a single multiplication", "Neither can be calculated"], why: "Each leg can be solved on its own when the pose is known." },
    { q: "Two 18 cm hand links join passive joints that the motors have put 40 cm apart. What happens?", right: "The loop cannot close", wrong: ["The hand sits midway between them", "There are two possible hand positions", "The hand goes to a parallel singularity"], why: "The links together span at most 36 cm." },
  ],
} satisfies LessonQuiz;
