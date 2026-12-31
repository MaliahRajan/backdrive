import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "The running current is 3 A and the wire safely carries 8 A. Using this lesson's rule, which fuse suits?", right: "5 A", wrong: ["2 A", "3 A", "15 A"], why: "3 ÷ 0.75 = 4 A at least and 8 A at most. 3 A leaves no margin and 15 A is more than the wire can carry." },
    { q: "Which wiring lets a stop button work even when the program has frozen?", right: "A latching button and relay cut the motor supply in hardware until reset", wrong: ["The button is read by the program ten times a second", "The button sends a message to the computer over a cable", "The button lights a lamp that tells the program to stop"], why: "Anything that needs the program to act fails when the program does." },
    { q: "Seconds after you connect the battery a part is too hot to touch, but the fuse has not blown. What do you do first?", right: "Disconnect the battery", wrong: ["Wait to see whether the fuse blows", "Feel which other parts are warm", "Fit a smaller fuse with the power on"], why: "A fuse that has not blown does not mean the circuit is healthy." },
  ],
  check: [
    { q: "What does a fuse mainly protect?", right: "The wiring after it from carrying too much current", wrong: ["A person from any electric shock", "Every chip from reversed polarity", "The battery lead between the battery and the fuse"], why: "It opens on too much current, and only for what comes after it." },
    { q: "A fuse blows as soon as you power the robot. What is the right next step?", right: "Find the cause with the power disconnected", wrong: ["Fit a larger fuse", "Bridge it with a piece of wire", "Keep fitting fuses until one holds"], why: "The fuse is reporting a fault or a wrong choice. Forcing power back on risks fire." },
    { q: "A stop button is released after stopping the robot. What should happen?", right: "Nothing moves until a person deliberately starts it again", wrong: ["The robot carries on with its last command", "The robot restarts after a short delay", "The program decides whether to carry on by itself"], why: "A restart nobody asked for can catch someone with their hands in the way." },
  ],
} satisfies LessonQuiz;
