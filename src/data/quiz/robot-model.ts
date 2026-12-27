import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "You rotate the hip. What moves with it?", right: "Everything below it: thigh, knee, shin and foot", wrong: ["Only the thigh", "The trunk and head", "Both legs"], why: "Children move with their parent." },
    { q: "Your real knee stops at 90° but the model allows 150°. What is the risk?", right: "Training learns moves the robot cannot make", wrong: ["The file will not load", "The robot becomes heavier", "Nothing, limits are cosmetic"], why: "A policy exploits whatever the simulator permits." },
    { q: "With the same load, you double kp. The sag…", right: "Roughly halves, while within the force limit", wrong: ["Doubles", "Stays the same", "Becomes zero"], why: "Error equals load divided by kp." },
  ],
  check: [
    { q: "What does forcerange limit?", right: "The torque the actuator can produce", wrong: ["The joint angle", "The simulation speed", "The cable length"], why: "Real motors have a maximum torque." },
    { q: "Why might collision shapes be simpler than visual meshes?", right: "Contact is faster and more stable to compute", wrong: ["Simple shapes weigh nothing", "Meshes cannot be loaded", "To hide the design"], why: "Detail that does not change behaviour only costs time." },
    { q: "Where do good actuator values come from?", right: "Measurements of the real servo", wrong: ["The default settings", "The colour of the part", "Guessing large numbers"], why: "That is system identification." },
  ],
} satisfies LessonQuiz;
