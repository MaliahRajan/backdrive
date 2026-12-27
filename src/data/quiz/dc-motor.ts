import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A motor has Kt = 0.02 N·m/A. What current gives 0.03 N·m?", right: "1.5 A", wrong: ["0.6 mA", "0.67 A", "3 A"], why: "Torque is Kt × I, so I = 0.03 / 0.02 = 1.5 A." },
    { q: "The example motor (3 Ω, Ke = 0.01) runs at 400 rad/s from 6 V. What current does it draw?", right: "0.67 A", wrong: ["2 A", "1.33 A", "0 A"], why: "Back-EMF is 0.01 × 400 = 4 V. The 2 V left over drives 2 / 3 = 0.67 A through the winding." },
    { q: "You halve the current in a stalled motor. What happens to the heat in the winding?", right: "It drops to a quarter", wrong: ["It drops to a half", "It stays the same", "It drops to an eighth"], why: "Heat is I² × R, so half the current gives a quarter of the heat (before the small change in R with temperature)." },
    { q: "On a 6 V supply you drive a motor with 25% PWM, braking in the off time, at a high frequency. What steady voltage does it behave like?", right: "1.5 V", wrong: ["6 V", "4.5 V", "0.25 V"], why: "The average voltage is duty × supply = 0.25 × 6 = 1.5 V." },
  ],
  check: [
    { q: "Why does a motor draw its largest current at the instant it is switched on?", right: "It is not turning yet, so there is no back-EMF", wrong: ["The magnets are not yet magnetised", "The resistance is zero until it warms", "Torque constant is larger at rest"], why: "At zero speed only the winding resistance limits the steady current (inductance delays it very briefly)." },
    { q: "Both switches on the same side of an H-bridge close together. What happens?", right: "The supply is shorted through them", wrong: ["The motor brakes gently", "The motor runs at double speed", "Nothing, the motor coasts"], why: "That path goes from the supply straight to ground with no motor in it. It is called shoot-through." },
    { q: "A motor turns with a constant load. You raise the voltage. In the ideal steady state, what changes?", right: "Speed rises; current stays the same", wrong: ["Current rises; speed stays the same", "Both rise in proportion", "Torque produced rises and stays higher"], why: "The load fixes the torque, so it fixes the current. The extra voltage is taken up by back-EMF, which means more speed." },
  ],
} satisfies LessonQuiz;
