import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "What do you give an imitation learner instead of a reward?", right: "Demonstrations", wrong: ["A circuit diagram", "A physics engine", "A larger battery"], why: "It learns to reproduce the actions you showed." },
    { q: "Your demonstrations all start at the same spot. The object is moved 10 cm. What is likely?", right: "The policy fails, because it has not seen this", wrong: ["It adapts perfectly", "It asks for a new demonstration", "It runs faster"], why: "Behaviour outside the data is unreliable." },
    { q: "Which makes the better dataset?", right: "50 episodes with varied start positions", wrong: ["50 identical episodes", "1 very long episode", "50 episodes with the camera moved each time without reason"], why: "Vary what will vary in use; keep the setup otherwise consistent." },
  ],
  check: [
    { q: "What is teleoperation?", right: "A person controlling the robot directly", wrong: ["A robot controlling itself", "Sending email from a robot", "Simulating a robot"], why: "It is how demonstrations are recorded." },
    { q: "Why do errors snowball in behaviour cloning?", right: "Each mistake leads to states that are less familiar", wrong: ["The battery drains", "The files get larger", "Cameras get slower"], why: "The policy is weakest exactly where its mistakes take it." },
    { q: "At run time the camera is renamed and moved. What happens?", right: "The policy gets inputs it does not expect", wrong: ["Nothing changes", "It retrains itself", "It ignores all cameras and still works"], why: "Keep cameras identical between recording and running." },
  ],
} satisfies LessonQuiz;
