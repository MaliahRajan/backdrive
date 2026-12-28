import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A loop polls a pin every 20 ms. A sensor gives a single 1 ms pulse. What is most likely?", right: "The pulse is missed", wrong: ["The pulse is stored until the next look", "The loop speeds up to catch it", "The pulse is counted twice"], why: "The pulse lasts 1 ms of a 20 ms gap, so a look rarely falls inside it, and nothing remembers it." },
    { q: "A two-byte count is read with interrupts on while a handler changes it. What can happen?", right: "The result mixes an old byte with a new one", wrong: ["The compiler refuses the program", "The handler waits until the loop has finished its trip", "volatile guarantees the value is whole"], why: "Reading takes two steps and the handler can run between them. volatile does not prevent that." },
    { q: "A timer counts once every 4 µs and has a top value of 249. How often does it signal?", right: "Every 1 ms", wrong: ["Every 0.996 ms", "Every 4 µs", "Every 249 ms"], why: "0 to 249 is 250 counts, and 250 × 4 µs = 1000 µs." },
  ],
  check: [
    { q: "What should a handler usually do?", right: "Record what happened and return quickly", wrong: ["Wait with delay() until the signal settles", "Run the whole control program", "Print a long report"], why: "Other work waits while it runs, and delay() does not work inside it." },
    { q: "What does volatile tell the compiler?", right: "Fetch the value from memory each time, as it can change from outside this code", wrong: ["Make every read of the value a single step", "Turn interrupts off while the value is used", "Keep the value when the power is off"], why: "It stops the compiler reusing a stale copy. It does nothing about multi-step reads." },
    { q: "Why use a timer rather than delay() to run a job every 10 ms?", right: "The hardware keeps counting while the program does other things", wrong: ["A timer makes the job take less time", "A timer means the loop can never be late", "delay() cannot wait as long as 10 ms"], why: "The beat no longer depends on how long the other code takes, though a busy loop can still respond late." },
  ],
} satisfies LessonQuiz;
