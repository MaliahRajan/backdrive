import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "The base may not let the shoulder come closer than 30 cm to an object, the arm reaches 60 cm, and parking is good to 10 cm. Where should you aim?", right: "Between 40 and 50 cm", wrong: ["Between 30 and 60 cm", "Between 20 and 70 cm", "Exactly 60 cm"], why: "Move each end of the window inwards by the error: 30 + 10 and 60 − 10." },
    { q: "Navigation reports success with the default tolerance of 0.25 m. What should happen before reaching?", right: "Measure the object from where the robot now is", wrong: ["Reach along the path planned before driving", "Close the gripper where the map says the box is", "Nothing, because success means exact arrival"], why: "Success only means within the tolerance." },
    { q: "Why fold the arm before driving?", right: "Navigation avoids obstacles only for the outline it was told, and a folded arm also keeps weight low and central", wrong: ["The motors use no power when folded", "The camera cannot run while the arm is out", "Wheels cannot turn when arm joints hold torque"], why: "An outstretched arm can hit things the base misses, and can tip the robot." },
  ],
  check: [
    { q: "What is base placement?", right: "Choosing where the base stops and which way it faces so the arm can do its task", wrong: ["Bolting the arm to the middle of the robot", "Choosing the size of the wheels", "Recording the map of a room"], why: "The arm's reach and the base's size decide which spots work." },
    { q: "An object is 0.5 m ahead. About how far does it appear to shift sideways for a 4° heading error?", right: "35 mm", wrong: ["3.5 mm", "200 mm", "350 mm"], why: "0.5 × 4 × 0.01745 = 0.035 m." },
    { q: "When base and arm move at the same time, what is the hand's velocity?", right: "The sum of the contributions of the wheels and of the arm joints", wrong: ["Only the arm's contribution", "Only the base's contribution", "The larger of the two"], why: "Both move the hand, so both appear in the Jacobian." },
  ],
} satisfies LessonQuiz;
