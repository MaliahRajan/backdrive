import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "One count is 0.1 mm and the wheels are 200 mm apart. The left count rose by 900 and the right by 1100. What are the distance and turn?", right: "100 mm and 0.1 rad to the left", wrong: ["200 mm and 0.1 rad to the left", "100 mm and 0.1 rad to the right", "100 mm and 1 rad to the left"], why: "The wheels rolled 90 mm and 110 mm. The middle went 100 mm, and the turn is 20 / 200 = 0.1 rad, anticlockwise because the right wheel went further." },
    { q: "The pose is at the origin facing 0°. A step has ds = 1 m and turn = 60°. Using the half-way heading, where does odometry put the robot?", right: "x = 0.87 m, y = 0.50 m", wrong: ["x = 0.50 m, y = 0.87 m", "x = 1.00 m, y = 0.00 m", "x = 0.50 m, y = 0.50 m"], why: "The half-way heading is 30°, so the step is cos 30° = 0.87 along x and sin 30° = 0.50 along y." },
    { q: "Which of these is a random error rather than a systematic one?", right: "A wheel slipping on a spilled drink", wrong: ["A wheel that is 1% larger than the program says", "A wheel spacing entered 3 mm too small", "A wheel radius measured with a worn ruler"], why: "Slip differs from run to run. The other three are wrong by the same amount every time." },
    { q: "A stance foot is 3 cm ahead of the hip, and later 2 cm behind it, without sliding. How did the body move?", right: "5 cm forwards", wrong: ["1 cm forwards", "5 cm backwards", "1 cm backwards"], why: "Relative to the hip the foot moved 5 cm backwards. The foot is still, so the body moved 5 cm forwards." },
  ],
  check: [
    { q: "Why does a small heading error matter more than a small distance error?", right: "Every later step is laid down in the wrong direction", wrong: ["Encoders count angles less finely than distances", "The heading is updated less often than the position", "Distance errors cancel out on their own over time"], why: "The position error from a wrong heading grows with the distance driven afterwards." },
    { q: "A square driven to the left closes well, but one driven to the right misses badly. What is most likely?", right: "Two systematic errors that cancel in one direction", wrong: ["The floor is only slippery when turning right", "The encoders count only in one direction", "Odometry is exact for left turns only"], why: "A wrong wheel spacing and unequal wheels can offset each other one way round and add the other way." },
    { q: "What can odometry alone never do?", right: "Notice from outside that its pose is wrong", wrong: ["Work out a change of heading", "Give an estimate of speed", "Handle a robot that drives backwards"], why: "It only adds up its own measurements. Finding an error needs something that looks at the world." },
  ],
} satisfies LessonQuiz;
