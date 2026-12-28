import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A 2-cell battery gives 7.4 V. The board accepts it. Should XL330 servos on its connectors run from it?", right: "No: they are rated up to 6 V and get the input directly", wrong: ["Yes: the board's regulator protects them", "Yes: the board accepts 5 to 28 V", "Only if the Pi is powered first"], why: "The regulator feeds the Pi. The servo connectors carry the input voltage." },
    { q: "Motor current of 4 A returns through a ground wire of 0.05 Ω that a sensor signal also relies on. How far apart are the two grounds?", right: "0.2 V", wrong: ["0.0125 V", "80 V", "4.05 V"], why: "Ohm's law: 4 A × 0.05 Ω = 0.2 V." },
    { q: "Which of these pins is free on the Robot HAT for a new switch?", right: "GPIO 17", wrong: ["GPIO 3", "GPIO 14", "GPIO 19"], why: "3 is the I²C clock, 14 sends to the servos and 19 carries the audio frame clock." },
    { q: "A new board fails after you connect the sensor, one servo and audio all at once. What should you do?", right: "Switch off, disconnect them and add them back one at a time", wrong: ["Raise the supply voltage and try again", "Swap parts while the power stays on", "Reinstall the operating system first"], why: "Adding one thing at a time leaves one likely cause for each failure." },
  ],
  check: [
    { q: "What does an IMU measure?", right: "Acceleration and rotation", wrong: ["Battery charge", "Distance to a wall", "Motor current"], why: "That is what lets a robot know which way is down." },
    { q: "Which link carries the audio samples on this board?", right: "I²S", wrong: ["I²C", "The servo serial line", "A Qwiic socket"], why: "I²C sets the audio chip up; I²S streams the sound." },
    { q: "Why must two boards that exchange signals share a ground?", right: "So that both measure the signal's voltage from the same reference", wrong: ["So that the ground can carry the data clock", "So that both boards run at the same voltage", "So that the signal wire needs no protection"], why: "A voltage is a difference between two points." },
  ],
} satisfies LessonQuiz;
