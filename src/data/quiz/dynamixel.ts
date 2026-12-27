import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "What lets a smart servo report its angle?", right: "A position sensor on its output", wrong: ["Counting the bytes it receives", "The length of its cable", "The supply voltage"], why: "The sensor gives the feedback that the controller, and you, rely on." },
    { q: "In FF FF FD 00 01 03 00 01 19 4E, which byte is the servo ID?", right: "The fifth byte: 01", wrong: ["The first byte: FF", "The sixth byte: 03", "The last byte: 4E"], why: "After the four header bytes comes the ID." },
    { q: "You write a goal position and the joint stays still. The reply shows no error. What is the first thing to check?", right: "Whether torque is enabled", wrong: ["The colour of the cable", "Whether the CRC is little-endian", "The size of the gears"], why: "With torque off the value is stored but the motor applies no force." },
  ],
  check: [
    { q: "How many ticks is half a turn on an X-series servo?", right: "2048", wrong: ["180", "4096", "1024"], why: "4096 ticks make one turn." },
    { q: "Why does a packet carry a CRC?", right: "So the receiver can detect damaged bytes", wrong: ["To encrypt the data", "To choose the servo", "To set the speed"], why: "A packet with a wrong CRC is rejected instead of obeyed." },
    { q: "Two servos on one chain both have ID 1. What happens on a read?", right: "Both reply at once and the data collides", wrong: ["The nearer one replies", "The bus picks one at random", "They are renumbered automatically"], why: "IDs must be unique on a bus." },
  ],
} satisfies LessonQuiz;
