import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "What happens when an Arduino sketch's loop() reaches its last line?", right: "It is called again from the start", wrong: ["The board switches off", "setup() runs again and then loop()", "The program returns to the operating system"], why: "The hidden main calls loop() for ever; setup() runs only after power-on or a reset." },
    { q: "Why does building firmware need a cross-compiler?", right: "The program is built on one kind of processor to run on another", wrong: ["The chip has two processors that must be crossed", "It checks the program twice for errors", "It lets the program run without any memory"], why: "Your computer and the microcontroller understand different instructions." },
    { q: "A loop blinks a light using delay(1000) twice. How often does it reach its button-reading line?", right: "About once every 2 seconds", wrong: ["About a thousand times a second", "About twice a second", "Only once, at start-up"], why: "Each trip waits 1000 ms twice, so the line is reached about every 2000 ms." },
  ],
  check: [
    { q: "Where is firmware kept when the board has no power?", right: "In flash memory", wrong: ["In RAM", "In the watchdog", "On the computer that uploaded it, and nowhere else"], why: "Flash keeps its contents without power; RAM does not." },
    { q: "What should feed the watchdog?", right: "The main loop, after its real work has been done", wrong: ["A part of the program that runs even if the main loop is stuck", "The person at the keyboard", "setup(), once"], why: "Feeding must prove that the important work still happens." },
    { q: "What does the bootloader do?", right: "Receives a new program and stores it on the chip", wrong: ["Translates C++ into instructions", "Cuts motor power after a fault", "Shares the processor between several programs"], why: "Translation happens on your computer; the bootloader only takes in the result." },
  ],
} satisfies LessonQuiz;
