import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A job must cut the motors within a few milliseconds if a bumper is hit. Where does it best belong?", right: "In the microcontroller's own program", wrong: ["In a web page served by the single-board computer", "In a script on your laptop over Wi-Fi", "In the program that searches camera pictures, after each picture"], why: "It must never wait for other work, and the microcontroller runs nothing you did not put there." },
    { q: "A loop should run every 10 ms and its work takes 4 ms. It starts 7 ms late. What happens to its deadline?", right: "It is missed, by 1 ms", wrong: ["It is met with 3 ms to spare", "It is missed, by 7 ms", "It is met with nothing to spare"], why: "It finishes 7 + 4 = 11 ms after it was due, and the next one was due at 10 ms." },
    { q: "Which figure should size the regulator for a single-board computer?", right: "The maker's recommended supply current", wrong: ["The typical bare-board current", "The current of one GPIO pin", "The current with the board switched off"], why: "Peaks and added devices need more than the typical figure." },
  ],
  check: [
    { q: "What does an operating system do that can make your loop late?", right: "It shares the processor among programs, so yours may have to wait", wrong: ["It changes the numbers in your program", "It lowers the battery voltage on purpose", "It runs your program only once"], why: "Your program does not choose when its turn comes." },
    { q: "Which describes a microcontroller's program?", right: "It starts at power on and typically sets up, then loops", wrong: ["It is started by clicking an icon", "It needs Linux to be loaded first", "It runs once and then deletes itself"], why: "The stored firmware is all that runs." },
    { q: "To judge whether a loop meets its deadlines, which lateness matters most?", right: "The worst", wrong: ["The average", "The smallest", "The first one measured"], why: "One long delay can be harmful even when the average is tiny." },
  ],
} satisfies LessonQuiz;
