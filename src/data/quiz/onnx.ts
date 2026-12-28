import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "On the robot, two numbers in the observation are swapped. The shapes and types are unchanged. What happens?", right: "The network runs without complaint and gives wrong actions", wrong: ["The file refuses to load", "The runtime puts them back in order", "Only the run time changes"], why: "The file cannot know what each number was meant to be." },
    { q: "A loop runs at 100 Hz. Other work takes 4 ms. How long may the network take at worst?", right: "6 ms", wrong: ["10 ms", "16 ms", "96 ms"], why: "A tick is 1000 ÷ 100 = 10 ms, and 10 − 4 = 6 ms." },
    { q: "With scale 0.5 and zero point 10, what value does the stored number 14 stand for?", right: "2.0", wrong: ["7.0", "12.0", "−2.0"], why: "0.5 × (14 − 10) = 2.0." },
  ],
  check: [
    { q: "What does an ONNX model file hold?", right: "The operations of the network and the arrays they use, with named inputs and outputs", wrong: ["The whole training program and its data", "A video of the robot performing the task", "The meaning and units of every input, checked while running"], why: "The meaning of the inputs is an agreement that you must keep yourself." },
    { q: "A network usually takes 2 ms and occasionally 25 ms in a 20 ms loop. What matters most?", right: "That some ticks are missed, so those actions are late", wrong: ["That the average is well inside the tick", "That 25 ms rounds to one tick", "That the file is small"], why: "The robot feels each late action, not the average." },
    { q: "What does static quantisation need that dynamic quantisation does not?", right: "Sample inputs to choose the activation scales beforehand", wrong: ["A second robot", "A larger network", "The training reward"], why: "Dynamic quantisation works those scales out while running." },
  ],
} satisfies LessonQuiz;
