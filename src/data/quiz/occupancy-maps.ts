import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A square is at log odds 0. One beam crosses it, adding −0.405, and then another ends in it, adding 0.847. What is its log odds now?", right: "0.442", wrong: ["0.847", "−0.405", "1.252"], why: "Evidence adds: 0 − 0.405 + 0.847 = 0.442." },
    { q: "A beam ends in a wall after crossing three squares. What does the update do?", right: "Lowers the three crossed squares and raises the wall square", wrong: ["Raises all four squares, the wall most", "Raises only the wall square", "Lowers all four squares a little"], why: "The crossed squares must be empty for the beam to get through, and the end square holds what stopped it." },
    { q: "A map was clamped at 3.5 and a square sits at the limit. More beams end in it. What changes?", right: "Nothing: it stays at 3.5", wrong: ["It rises without limit", "It drops back to 0", "It becomes unknown"], why: "The clamp holds the total at the limit." },
  ],
  check: [
    { q: "What does a probability of 0.5 in a square mean?", right: "There is no net evidence either way", wrong: ["Half of the square is covered", "The sensor is broken", "The robot has been there twice"], why: "0.5 is the starting value, and it is also where evidence for and against cancels." },
    { q: "Why does a wrong robot position damage the map?", right: "Readings are written into the wrong squares", wrong: ["The sensor measures shorter distances", "Log odds cannot be added any more", "The squares change their size"], why: "A distance is measured from the robot, so the end point moves with the believed position." },
    { q: "A glass door is in a laser-scanned room. What is a likely result?", right: "The map shows free space where the door is", wrong: ["The map shows a thicker wall there", "The squares there can never be updated", "The robot's position is corrected by the door"], why: "Light can pass through glass, so the beam reports whatever is behind it." },
  ],
} satisfies LessonQuiz;
