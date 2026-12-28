import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A 10-bit converter with a 3.3 V reference reads 512. What is the voltage?", right: "1.65 V", wrong: ["0.51 V", "3.30 V", "5.12 V"], why: "512 of 1024 steps is half of the range." },
    { q: "A divider has 30 kΩ on top and 10 kΩ at the bottom. What reaches the pin from 12 V?", right: "3 V", wrong: ["4 V", "9 V", "1.2 V"], why: "12 × 10 ÷ 40 = 3 V." },
    { q: "A 12 Hz signal is read 10 times a second. What frequency do the readings appear to have?", right: "2 Hz", wrong: ["12 Hz", "10 Hz", "5 Hz"], why: "The readings match a wave 12 - 10 = 2 times a second." },
  ],
  check: [
    { q: "What do more bits in a converter give you?", right: "Smaller steps between readings", wrong: ["A more accurate reference voltage", "Faster changes in the signal", "Protection against too high a voltage"], why: "Bits set how finely the range is cut." },
    { q: "You want to follow a signal that changes up to 20 times a second. Which sample rate is a sensible choice?", right: "200 Hz", wrong: ["20 Hz", "40 Hz", "10 Hz"], why: "The rate must be more than 40 Hz, and several times more shows the shape." },
    { q: "Which problem does averaging several readings reduce?", right: "Random noise", wrong: ["A wrong resistor value", "A wrong reference voltage", "A voltage above the pin's limit"], why: "Random errors partly cancel; a fixed error stays in every reading." },
  ],
} satisfies LessonQuiz;
