import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "On the robot, two numbers in the observation are swapped. What happens?", right: "It runs without error and behaves badly", wrong: ["The file refuses to load", "ONNX Runtime reorders them", "Only speed changes"], why: "The network cannot know what a number was meant to be." },
    { q: "How long is one tick at 100 Hz?", right: "10 ms", wrong: ["100 ms", "20 ms", "1 ms"], why: "1000 ms divided by 100." },
    { q: "Going from 32-bit to 8-bit weights makes them take…", right: "About a quarter of the space", wrong: ["Half the space", "The same space", "An eighth of the space"], why: "8 is a quarter of 32." },
  ],
  check: [
    { q: "What does ONNX Runtime do?", right: "Runs models stored in ONNX format", wrong: ["Trains walking from scratch", "Simulates physics", "Designs circuit boards"], why: "It is an inference engine (it has training features too, but that is not its job here)." },
    { q: "Which number matters most for a control loop?", right: "Worst-case latency", wrong: ["Average latency", "File creation date", "Lines of code"], why: "Missed deadlines happen on the slow ticks." },
    { q: "What does static quantisation need that dynamic does not?", right: "Calibration data", wrong: ["A second robot", "A larger network", "A camera"], why: "It picks activation scales before running." },
  ],
} satisfies LessonQuiz;
