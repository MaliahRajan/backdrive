import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Your plan says the person watches the robot. What is the best response?", right: "Design so that it stays gentle when they are not watching", wrong: ["Add a line to the manual asking them to watch", "Make the arm faster so it finishes before they look away", "Assume it, since you watched it in every test"], why: "You cannot control where someone looks, so the design must not depend on it." },
    { q: "A robot moves at 0.2 m/s, brakes at 1 m/s² and reacts in 0.1 s. A hand comes at 1.0 m/s. How far away must it be noticed, in this model?", right: "0.34 m", wrong: ["0.30 m", "0.04 m", "0.12 m"], why: "Braking takes 0.2 s. Hand: 1.0 × 0.3 = 0.30 m. Robot: 0.02 + 0.02 = 0.04 m." },
    { q: "In the energy estimate, a moving part's speed is halved. What happens to its energy?", right: "It falls to a quarter", wrong: ["It halves", "It is unchanged", "It falls to an eighth"], why: "Energy depends on the speed times itself: half times half is a quarter." },
  ],
  check: [
    { q: "Why does a robot that pauses mid-job worry a designer?", right: "A person may think it is off and reach in", wrong: ["A pausing robot uses more power", "Pauses make the motors wear faster", "The program forgets where it was"], why: "Waiting and switched off look alike from outside." },
    { q: "Which adds to the protective distance even if the robot moves very slowly?", right: "The reaction time, during which the hand keeps moving", wrong: ["The colour of the robot", "The number of joints in the arm", "The length of the program file"], why: "The hand travels its speed times the reaction time whatever the robot does." },
    { q: "What does a status light do for safety?", right: "It helps a person understand the robot, and does not stop anything", wrong: ["It makes the robot safe by itself", "It replaces the emergency stop", "It lowers the force of a knock"], why: "Signals are help on top of measures that act on the machine." },
  ],
} satisfies LessonQuiz;
