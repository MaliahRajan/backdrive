import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "An open-loop plan moves a joint 30° using a push and a brake. The real friction is higher than the model's. What happens?", right: "The joint stops short and stays short", wrong: ["The joint notices and pushes longer", "It ends on target but later", "It overshoots the target"], why: "The torques were fixed in advance. More friction means less travel, and nothing measures the shortfall." },
    { q: "A closed-loop joint has a sensor that reads 2° too high. Where does it come to rest for a 40° target, with no other load?", right: "At a true angle of 38°", wrong: ["At 40°", "At 42°", "It never settles"], why: "The loop drives the reading to 40°. A reading of 40° means the joint is really at 38°." },
    { q: "You power a new joint and it rushes away from the target, faster the further it gets. What is the most likely cause?", right: "The correction has the wrong sign", wrong: ["The target is too small", "The friction is too high", "The sensor is slightly offset"], why: "Positive feedback grows the error. A swapped motor or encoder direction does exactly this." },
  ],
  check: [
    { q: "What makes a control system closed loop?", right: "Its commands depend on a measurement of the result", wrong: ["It runs on a computer", "Its motor turns continuously", "It was planned from an accurate model"], why: "The loop is closed when the measured result is fed back into the decision." },
    { q: "Which of these is a disturbance to a robot joint?", right: "Someone bumping the arm", wrong: ["The target angle", "The encoder", "The controller's program"], why: "A disturbance is an outside influence on the thing being controlled that you did not command." },
    { q: "When is open loop a reasonable choice?", right: "When the plant is predictable and a miss is cheap", wrong: ["When loads change often", "When the model is unknown", "When the arm works next to people"], why: "Without measurement, accuracy rests entirely on the prediction being right." },
  ],
} satisfies LessonQuiz;
