import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A planned push and brake should move a joint 30°. The real friction is higher than you thought. What happens?", right: "The joint stops short and stays short", wrong: ["The joint notices and pushes longer", "It ends on target but later", "It swings past the target"], why: "The pushes were fixed in advance. Nothing measures the shortfall." },
    { q: "A closed-loop joint has a sensor that reads 2° too high. The target is 40° and nothing else pulls on it. Where does it rest?", right: "At a true angle of 38°", wrong: ["At 40°", "At 42°", "It never rests"], why: "The loop drives the reading to 40°, and that reading means the joint is really at 38°." },
    { q: "A new joint rushes away from the target, faster the further it gets. What is the most likely cause?", right: "The correction has the wrong sign", wrong: ["The target is too small", "The friction is too high", "The sensor is slightly offset"], why: "Positive feedback grows the error. Swapped motor wires or a backwards encoder do this." },
  ],
  check: [
    { q: "What makes control closed loop?", right: "Its commands depend on a measurement of the result", wrong: ["It runs on a computer", "Its motor turns all the time", "It was planned carefully"], why: "The loop is closed when the measured result goes back into the decision." },
    { q: "Which of these is a disturbance to a robot joint?", right: "Someone bumping the arm", wrong: ["The target angle", "The encoder", "The controller's program"], why: "A disturbance acts on the arm without being commanded." },
    { q: "When is open loop a reasonable choice?", right: "When the machine is predictable and a miss is cheap", wrong: ["When loads change often", "When nobody knows the friction", "When the arm works next to people"], why: "With no measurement, accuracy rests entirely on the prediction." },
  ],
} satisfies LessonQuiz;
