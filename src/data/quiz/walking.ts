import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A tracking term of 0.5 has weight 2 and a penalty measure of 3 has weight −0.1. What is the step's reward?", right: "0.7", wrong: ["1.3", "3.5", "2.5"], why: "2 × 0.5 − 0.1 × 3 = 0.7." },
    { q: "You pay for forward movement and ignore backward movement. What is the loophole?", right: "Moving back and forth to be paid again for the same ground", wrong: ["Falling as soon as the episode begins", "Standing perfectly still at the start", "Walking to the goal more slowly"], why: "Nothing is taken back on the way home, so the same metres are sold many times." },
    { q: "Two runs used different weights. What is the fair way to compare them?", right: "Measure the same behaviours in both and watch them", wrong: ["Take the run with the higher total return", "Take the run whose largest weight is bigger", "Take the run that had fewer reward terms"], why: "Their returns are on different scales; unchanged measures are comparable." },
  ],
  check: [
    { q: "Each step upright costs a point and falling is free. What may the robot learn?", right: "To fall as early as it can", wrong: ["To walk as smoothly as it can", "To stand still for the whole episode", "To walk past the goal and keep going"], why: "Ending the episode stops the charges." },
    { q: "Why might a smoothness penalty start small and be raised later?", right: "So early clumsy attempts are not punished before walking appears", wrong: ["So the simulator runs faster at the start", "So the robot's motors can warm up", "So the observation can be made smaller"], why: "A strict penalty at the start can make not moving the best choice." },
    { q: "A speed tracking term is very wide. What is the risk?", right: "A robot that ignores the command still earns most of the points", wrong: ["The term becomes negative for large errors", "The return can no longer be added up", "The robot is forced to move faster than asked"], why: "A wide term barely distinguishes a miss from a hit." },
  ],
} satisfies LessonQuiz;
