import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "An encoder's two signals read 11, then 10. Forwards runs 00, 10, 11, 01. Which way did it move?", right: "Backwards", wrong: ["Forwards", "It did not move", "There is no way to tell"], why: "10 comes just before 11 in the forward order." },
    { q: "With 2000 CPR, how big is one count?", right: "0.18°", wrong: ["0.36°", "2°", "18°"], why: "360 / 2000 = 0.18 degrees." },
    { q: "A 12-bit sensor reads 4090 and then 10. How far did it most likely move?", right: "16 counts forward", wrong: ["4080 counts backward", "4080 counts forward", "10 counts forward"], why: "10 − 4090 = −4080, and adding 4096 gives +16." },
  ],
  check: [
    { q: "What does the second signal of a quadrature encoder add?", right: "Direction, and more edges to count", wrong: ["The absolute position", "A higher voltage", "A measure of torque"], why: "Which signal changes first shows the direction." },
    { q: "You work out speed over a longer window. What changes?", right: "It is smoother but later", wrong: ["It is rougher but sooner", "It is smoother and sooner", "Nothing changes"], why: "The answer is an average over the window." },
    { q: "A robot must know its joint angles at power-on without moving. What should it use?", right: "Absolute sensors on the joints", wrong: ["Incremental encoders", "A faster control loop", "A mark that appears once per turn"], why: "Counts and marks need movement before they mean anything." },
  ],
} satisfies LessonQuiz;
