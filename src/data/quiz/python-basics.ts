import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "gap_cm = 50, then gap_cm = gap_cm - 20, then gap_cm = gap_cm - 20. What is gap_cm now?", right: "10", wrong: ["30", "50", "It is an error, because a name cannot equal itself minus 20"], why: "Each line works out the right side first: 50 - 20 is 30, then 30 - 20 is 10." },
    { q: "With the ladder from this part (<= 30 stops, <= 50 gives 10, otherwise 20), what speed does a gap of exactly 50 cm get?", right: "10 cm/s", wrong: ["20 cm/s", "0 cm/s", "Both 10 and then 20 cm/s"], why: "50 <= 30 is False and 50 <= 50 is True, so only the elif block runs." },
    { q: "A loop starts with count = 0 and says while count < 3, adding 1 to count inside. How many times does the block run?", right: "3 times", wrong: ["2 times", "4 times", "It never stops"], why: "It runs with count at 0, 1 and 2. When count is 3 the condition is False." },
    { q: "A program stops and the last line says IndentationError. What should you look at first?", right: "The spaces at the start of the line it names, and of the lines just above", wrong: ["The units of your variables", "Whether a number was divided by zero", "Whether the motors have power"], why: "Indentation errors are about where lines start." },
  ],
  check: [
    { q: "What is the type of the value 20.0?", right: "float", wrong: ["int", "str", "bool"], why: "It has a decimal point, so it is a float even though it is a whole amount." },
    { q: "Which line asks whether speed_cm_s is zero?", right: "if speed_cm_s == 0:", wrong: ["if speed_cm_s = 0:", "speed_cm_s = 0", "if speed_cm_s != 0:"], why: "== compares. A single = gives a name to a value, and != asks whether they differ." },
    { q: "Which numbers does for n in range(2, 5) give?", right: "2, 3 and 4", wrong: ["2, 3, 4 and 5", "0, 1, 2, 3 and 4", "3 and 4"], why: "range starts at the first number and stops before the second." },
  ],
} satisfies LessonQuiz;
