import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A sensor takes 0.2 A at 5 V. What power does it take?", right: "1 W", wrong: ["25 W", "0.04 W", "5.2 W"], why: "P = V × I = 5 × 0.2 = 1 W." },
    { q: "A 7.4 V pack holds 3 Ah. About how much energy is that?", right: "22.2 Wh", wrong: ["3 Wh", "2.47 Wh", "10.4 Wh"], why: "Watt hours are volts times amp hours: 7.4 × 3 = 22.2." },
    { q: "A 1.5 Ah pack is rated 4C for discharge. What is the largest current that rating allows?", right: "6 A", wrong: ["4 A", "1.5 A", "2.67 A"], why: "4 × 1.5 = 6 A." },
  ],
  check: [
    { q: "Why is a robot's run time shorter than stored watt hours divided by its power?", right: "Not all the stored energy should or can be used", wrong: ["Watt hours measure current, not energy", "The battery's amp hours rise as it drains", "Power has no effect on how fast energy goes"], why: "You stop before the pack is too low, and resistance, cold and age take their share." },
    { q: "Three cells of 3.7 V and 2.2 Ah are joined in series. What is the pack?", right: "11.1 V, 2.2 Ah", wrong: ["3.7 V, 6.6 Ah", "11.1 V, 6.6 Ah", "3.7 V, 2.2 Ah"], why: "Series adds voltage. The same charge passes through all three." },
    { q: "Your lithium-ion pack has swollen a little but still powers the robot. What do you do?", right: "Stop using and charging it, and follow safe disposal advice", wrong: ["Use it until the run time drops", "Charge it slowly and keep using it", "Press it flat and tape it up"], why: "Swelling is a sign of damage. A damaged cell can fail with fire." },
  ],
} satisfies LessonQuiz;
