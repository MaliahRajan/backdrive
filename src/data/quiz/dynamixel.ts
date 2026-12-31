import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Two new servos are on one cable, both with ID 1. You ask ID 1 for its position. What happens?", right: "Both reply at once and the data collides", wrong: ["The nearer one replies", "One is picked at random", "They are renumbered by themselves"], why: "Give each servo its own ID, one at a time." },
    { q: "What value do you write to address 116 to ask for 270 degrees?", right: "3072", wrong: ["270", "1024", "4096"], why: "270 / 360 × 4096 = 3072." },
    { q: "A servo's light is blinking, it has gone limp, and switching torque on does not bring it back. What next?", right: "Read the hardware error, fix the cause, then restart it", wrong: ["Raise the drive limit", "Send the same goal again", "Raise the speed limit"], why: "After a shutdown a restart is needed, and the cause must be fixed first." },
  ],
  check: [
    { q: "Why does a packet end with a CRC?", right: "So damaged bytes are noticed", wrong: ["To hide the data", "To choose which servo answers", "To set the speed"], why: "A packet whose check does not match is ignored." },
    { q: "What does a profile velocity of 0 mean?", right: "No speed limit: move as fast as possible", wrong: ["Do not move", "Move as slowly as possible", "Keep the last speed"], why: "Set a non-zero value before the first move." },
    { q: "You try to change the operating mode while torque is on. What happens?", right: "The servo refuses with an error", wrong: ["The mode changes at once", "The servo restarts", "The joint jumps to zero"], why: "Those settings are locked while torque is on." },
  ],
} satisfies LessonQuiz;
