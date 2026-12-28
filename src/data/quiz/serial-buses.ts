import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A UART sends at 57600 baud with one start bit, eight data bits and one stop bit. What is the most bytes it can send in one second?", right: "5760", wrong: ["7200", "57600", "6400"], why: "Each byte costs ten bit times, so 57600 ÷ 10 = 5760." },
    { q: "Your I²C bus works at 100 kHz and fails at 400 kHz after you lengthened the cable. What is the most likely cause?", right: "The line now rises too slowly for the shorter clock ticks", wrong: ["The sensor's address changes at higher speeds", "The longer cable needs its TX and RX wires crossed", "The longer cable makes a chip drive the line high too hard"], why: "More cable means more capacitance, so the pull-up takes longer to raise the line. An I²C chip never drives it high." },
    { q: "You have a controller and three SPI sensors that share SCK, COPI and CIPO. How many wires, besides ground and power, leave the controller?", right: "6", wrong: ["3", "4", "12"], why: "Three shared wires plus one chip select for each of the three sensors." },
  ],
  check: [
    { q: "Why must two boards on a UART share a ground?", right: "A voltage is measured between two points, so high and low need a common reference", wrong: ["Ground carries the clock signal", "Without it the baud rate doubles", "Ground is where the data bits are returned to be checked"], why: "The receiver can only judge the data wire against its own ground." },
    { q: "Who pulls an I²C line high?", right: "A pull-up resistor, when every chip has let go", wrong: ["The controller's output", "The target that is sending", "The acknowledge bit"], why: "I²C outputs are open drain: they pull low or let go." },
    { q: "How does an SPI controller choose which chip it is talking to?", right: "By pulling that chip's select wire low", wrong: ["By sending the chip's address first", "By changing the clock speed", "By waiting for the chip to acknowledge"], why: "SPI has no addresses; each chip has its own select line." },
  ],
} satisfies LessonQuiz;
