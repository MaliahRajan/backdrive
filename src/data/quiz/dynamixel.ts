import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A 0.2 kg gripper sits 0.15 m from a level XL330-M288 joint at 5 V (stall torque 0.52 N·m). About what share of stall torque does holding it take?", right: "About 57 percent", wrong: ["About 6 percent", "About 29 percent", "More than 100 percent"], why: "0.2 × 9.81 × 0.15 = 0.29 N·m, and 0.29 / 0.52 is about 0.57. That is a lot to hold continuously." },
    { q: "In FF FF FD 00 05 03 00 01 followed by two CRC bytes, what is being asked?", right: "Servo 5 is pinged", wrong: ["Servo 3 is pinged", "Address 5 is read", "Servo 1 is pinged"], why: "After the four header bytes come the ID (05), the length (03 00) and the instruction (01, ping)." },
    { q: "What value do you write to address 116 to ask for 270 degrees?", right: "3072", wrong: ["270", "1024", "4096"], why: "270 / 360 × 4096 = 3072." },
    { q: "A servo's LED is blinking, it has gone limp, and writing 1 to torque enable does not bring it back. What next?", right: "Read the hardware error status, fix the cause, then reboot it", wrong: ["Raise the goal PWM", "Send the same goal again", "Increase the profile velocity"], why: "After a shutdown only a reboot or power cycle allows torque again, and the cause should be fixed first." },
  ],
  check: [
    { q: "Why does a packet carry a CRC?", right: "So the receiver can detect damaged bytes", wrong: ["To encrypt the data", "To choose which servo answers", "To set the speed"], why: "A packet whose CRC does not match is rejected, not obeyed." },
    { q: "Two servos on one chain both have ID 1. What happens on a read?", right: "Both reply at once and the data collides", wrong: ["The nearer one replies", "The bus picks one at random", "They are renumbered automatically"], why: "IDs must be unique on a bus." },
    { q: "What does a profile velocity of 0 mean on this servo?", right: "No speed limit: move as fast as possible", wrong: ["Do not move", "Move at the slowest speed", "Keep the previous speed"], why: "Set a non-zero value before the first movement." },
  ],
} satisfies LessonQuiz;
