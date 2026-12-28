import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A compensated arm is pushed to a new pose and released at rest. With a perfect model, what happens?", right: "It stays at the new pose", wrong: ["It returns to the old pose", "It falls to hanging", "It swings about the new pose for ever"], why: "Gravity is cancelled at every pose, and nothing pulls towards any particular angle." },
    { q: "At level a joint creeps up at 0.66 N·m and down at 0.50 N·m. What is the gravity torque?", right: "0.58 N·m", wrong: ["0.66 N·m", "0.08 N·m", "1.16 N·m"], why: "The average is 0.58; half the difference, 0.08, is the friction." },
    { q: "Compensation is correct, friction is 0.08 N·m, and the level arm picks up a load that adds 0.05 N·m. What happens?", right: "Nothing moves, because friction can resist more than the extra torque", wrong: ["It falls to hanging", "It rises", "It sinks slowly and stops half way"], why: "0.05 N·m is inside the deadband." },
  ],
  check: [
    { q: "Which angle goes into the gravity compensation term?", right: "The angle measured now", wrong: ["The target angle only", "The angle at power-on", "The angle where the arm was last at rest"], why: "The torque must match the weight where the arm actually is." },
    { q: "Why measure the holding torque in both directions?", right: "To cancel dry friction from the average", wrong: ["To measure inertia", "To warm the gearbox", "To double the number of motors tested"], why: "Friction adds going one way and subtracts going the other." },
    { q: "A compensated arm creeps upwards when released. What is the likely cause?", right: "The model sends more torque than gravity takes", wrong: ["The model sends too little torque", "The arm has picked up a heavy payload", "The dry friction is very large"], why: "A rise means the motor beats gravity and friction together." },
  ],
} satisfies LessonQuiz;
