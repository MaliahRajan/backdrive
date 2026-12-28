import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Noise adds 1.8 V to wire A and 1.5 V to wire B while A minus B is meant to be −2 V. What does the receiver measure?", right: "−1.7 V", wrong: ["−2 V", "+1.3 V", "+1.8 V"], why: "A gains 0.3 V more than B, so the difference moves from −2 to −1.7 V. It still reads as a 0." },
    { q: "With power off, A to B measures about 120 Ω on a bus meant to have a terminator at both ends. What is most likely?", right: "One of the two terminators is missing", wrong: ["Both terminators are fitted correctly", "A third terminator has been added", "The A and B wires are short-circuited"], why: "Two 120 Ω resistors in parallel give 60 Ω; one alone gives 120 Ω." },
    { q: "Nodes with identifiers 0x200, 0x120 and 0x101 start at the same moment. In which order do their frames go out?", right: "0x101, 0x120, 0x200", wrong: ["0x200, 0x120, 0x101", "In the order the nodes were powered on", "All at once, and all are damaged"], why: "The lowest identifier wins each arbitration; the others try again." },
  ],
  check: [
    { q: "Why are the two wires of a differential pair twisted together?", right: "So that both pick up nearly the same noise, which then cancels", wrong: ["So that the signal travels twice as far round", "So that no ground connection is ever needed", "So that the two signals add up to a larger voltage"], why: "Twisting makes each wire spend equal time near the source." },
    { q: "What does the RS-485 standard fix?", right: "The electrical signals on the pair, not the meaning of the bytes", wrong: ["The message format and device addresses", "The identifier that wins arbitration", "The voltage that powers the devices"], why: "The protocol, such as Modbus, is chosen separately." },
    { q: "A CAN node sends a recessive 1 and reads a dominant 0 while sending its identifier. What does it do?", right: "Stops sending and tries again later", wrong: ["Repeats the bit until the bus reads 1", "Carries on, because its frame has priority", "Switches itself off permanently"], why: "It has lost arbitration to a lower identifier; nothing is damaged." },
  ],
} satisfies LessonQuiz;
