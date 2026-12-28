import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A linear regulator makes 5 V from 9 V and supplies 0.5 A. How much heat does it give off?", right: "2 W", wrong: ["2.5 W", "4.5 W", "0.5 W"], why: "The heat is (9 - 5) × 0.5 = 2 W. 2.5 W is what the load receives and 4.5 W is what comes in." },
    { q: "A switching regulator delivers 10 W and is 80% efficient. How much power does it take from the battery?", right: "12.5 W", wrong: ["8 W", "12 W", "10 W"], why: "Input is output divided by efficiency: 10 ÷ 0.8 = 12.5 W." },
    { q: "A 6 V supply feeds a 5 V linear regulator that needs 2 V spare. What comes out, in the lesson's simple model?", right: "About 4 V", wrong: ["5 V", "6 V", "0 V"], why: "Below the dropout limit the output follows the input down: 6 - 2 = 4 V." },
  ],
  check: [
    { q: "What happens to the power a linear regulator takes in but does not pass on?", right: "It is turned into heat in the regulator", wrong: ["It is returned to the battery", "It is stored for later use", "It is shared out among the motors"], why: "The difference times the current is heat." },
    { q: "A robot restarts each time its motors start. What is the most likely reason?", right: "The supply dips too far while the motors draw a large current", wrong: ["The program has a spelling mistake", "The regulator is raising the voltage too high", "The motors are sending too much data"], why: "Starting motors draw a large current, which drops voltage across the battery and wiring." },
    { q: "Which change reduces the dip that the computer sees?", right: "Shorter, thicker supply wires", wrong: ["Longer, thinner supply wires", "A regulator that needs more spare voltage", "Starting both motors at full power at once"], why: "Less resistance means less voltage lost for the same current." },
  ],
} satisfies LessonQuiz;
