import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A stepper has a 0.9° full step. How many full steps make one turn?", right: "400", wrong: ["200", "324", "90"], why: "360 / 0.9 = 400." },
    { q: "A stepper jumps straight to a high speed with a heavy arm and the field runs far ahead. What happens?", right: "It loses steps and the driver does not know", wrong: ["It stops and reports an error", "It catches up by itself later", "It turns faster than asked"], why: "A basic stepper system is open loop." },
    { q: "A servo maps 1000 µs to 0° and 2000 µs to 180°. What pulse asks for 135°?", right: "1750 µs", wrong: ["1350 µs", "1500 µs", "2350 µs"], why: "1000 + 1000 × 135 / 180 = 1750 µs." },
  ],
  check: [
    { q: "A stepper holds a steady load well below its holding torque. Where is the shaft?", right: "Slightly off the commanded angle, the way the load pushes", wrong: ["Exactly at the commanded angle", "A whole number of full steps behind", "Slightly off it, against the way the load pushes"], why: "The shaft only pushes when it is out of line with the field." },
    { q: "Why does ramping the pulse rate help?", right: "The arm is brought up to speed with torque the motor has", wrong: ["It raises the holding torque", "It makes each step smaller", "It cools the coils"], why: "A sudden jump in speed asks for more torque than there is." },
    { q: "Why should a hobby servo not be powered from a small regulator on your board?", right: "Its motor can draw a large current when starting or blocked", wrong: ["The pulses would become too narrow", "It needs alternating current", "The sensor would read backwards"], why: "Use a suitable supply and join the grounds." },
  ],
} satisfies LessonQuiz;
