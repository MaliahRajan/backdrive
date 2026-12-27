import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A stepper has a 0.9° full step. How many full steps make one turn?", right: "400", wrong: ["200", "324", "90"], why: "360 / 0.9 = 400. Its rotor has 100 teeth, since 360 / (4 × 100) = 0.9." },
    { q: "You change a driver from full step to 1/16 and keep the same STEP pulse rate. What happens to the shaft speed?", right: "It drops to a sixteenth", wrong: ["It is unchanged", "It rises sixteen times", "It drops to a quarter"], why: "Each pulse now moves a sixteenth as far, so the same pulse rate covers a sixteenth of the angle." },
    { q: "A basic stepper is held still while the controller sends many more pulses, then let go. What does the controller know afterwards?", right: "Nothing: its count is now wrong and it cannot tell", wrong: ["The driver reports the exact number of lost steps", "The motor catches up by itself", "The STEP pin stops accepting pulses"], why: "A basic stepper system is open loop. It counts what was asked for, not what happened." },
    { q: "A servo maps 1000 µs to 0° and 2000 µs to 180°. What pulse asks for 135°?", right: "1750 µs", wrong: ["1350 µs", "1500 µs", "2350 µs"], why: "1000 + 1000 × 135 / 180 = 1750 µs." },
  ],
  check: [
    { q: "A stepper holds a steady load well below its holding torque. Where is the shaft?", right: "Slightly off the commanded angle, the way the load pushes", wrong: ["Exactly at the commanded angle", "A whole number of full steps behind", "Slightly off it, against the way the load pushes"], why: "Torque is produced only when the shaft is displaced from the field, so a load needs a small displacement." },
    { q: "Why does ramping the step rate help?", right: "The rotor's inertia can then be brought up to speed with the torque available", wrong: ["It raises the holding torque", "It makes each step smaller", "It cools the coils so they pull harder"], why: "A sudden jump in speed asks for a sudden change in motion that the torque cannot supply." },
    { q: "Why should a hobby servo not be powered from a logic pin or a small regulator?", right: "Its motor can draw a large current when starting or blocked", wrong: ["The pulses would become too narrow", "It needs alternating current", "The potentiometer would read backwards"], why: "Stall and start currents can reset or damage the board. Use a suitable supply and share the ground." },
  ],
} satisfies LessonQuiz;
