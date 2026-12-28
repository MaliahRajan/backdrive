import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A lamp is in a complete circuit with a battery. How does the current leaving the lamp compare with the current entering it?", right: "It is the same", wrong: ["It is smaller, because the lamp uses some up", "It is zero, because the lamp uses it all", "It is larger, because the lamp adds charge"], why: "Charge is not used up. The lamp takes energy, not current." },
    { q: "A 100 Ω resistor has 5 V across it. What current flows?", right: "0.05 A", wrong: ["20 A", "500 A", "0.5 A"], why: "I = V ÷ R = 5 ÷ 100 = 0.05 A, or 50 mA." },
    { q: "Three 30 Ω resistors are joined in series. What is their combined resistance?", right: "90 Ω", wrong: ["10 Ω", "30 Ω", "27 000 Ω"], why: "In series the resistances add. 10 Ω would be the three in parallel." },
  ],
  check: [
    { q: "What is needed for a steady current to flow from a battery?", right: "A voltage and a complete path back to the battery", wrong: ["A voltage and a wire from one terminal only", "A complete path with no source in it", "An insulator between the terminals"], why: "The voltage pushes, and the circuit gives the charge somewhere to go." },
    { q: "A source holds its voltage steady. You add another resistor in parallel. The current from the source…", right: "goes up", wrong: ["goes down", "stays the same", "stops"], why: "The new branch draws its own current on top of the others." },
    { q: "Why is a short circuit across a battery dangerous?", right: "Very little resistance lets a very large current flow and heat things", wrong: ["The voltage rises far above the battery's rating", "The current has no path, so charge piles up", "It reverses the battery's plus and minus"], why: "Current is voltage divided by resistance, and the resistance is nearly zero." },
  ],
} satisfies LessonQuiz;
