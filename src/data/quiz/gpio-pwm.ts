import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A 3.3 V pin drives an LED that drops 2.1 V through a 240 Ω resistor. What current flows, ignoring resistance inside the pin?", right: "5 mA", wrong: ["13.75 mA", "8.75 mA", "50 mA"], why: "The resistor has 3.3 - 2.1 = 1.2 V across it, and 1.2 ÷ 240 = 0.005 A." },
    { q: "An input has a pull-down resistor, and a button connects the pin to 3.3 V. What does the pin read when the button is released?", right: "Low", wrong: ["High", "A random value", "Half of the supply"], why: "With the switch open the resistor holds the pin at ground." },
    { q: "A 3.3 V pin runs PWM at a 60% duty cycle. What is the average voltage?", right: "1.98 V", wrong: ["3.3 V", "1.32 V", "0.60 V"], why: "0.6 × 3.3 = 1.98 V." },
  ],
  check: [
    { q: "Why must a small motor not be wired straight to a pin?", right: "It needs far more current than the pin can safely give", wrong: ["A pin can only read, never drive", "Motors need a voltage that alternates, which no board has", "The pin would turn it too slowly to see"], why: "Use a motor driver, with the pin giving only the signal." },
    { q: "What is wrong with an input pin that is connected to nothing?", right: "Its reading may be high or low by chance", wrong: ["It always reads high", "It always reads low", "It supplies a large current"], why: "Nothing sets its voltage, so it floats." },
    { q: "In PWM, what does the frequency set?", right: "How many on and off periods happen each second", wrong: ["The share of each period spent on", "The voltage of each pulse", "The largest current the pin can give"], why: "The share of time on is the duty cycle." },
  ],
} satisfies LessonQuiz;
