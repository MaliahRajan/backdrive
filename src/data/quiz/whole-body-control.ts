import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A task's Jacobian is the single row J = (1, 0): only the first joint affects it. Which joint change is in its null space?", right: "(0, 0.3)", wrong: ["(0.3, 0)", "(0.3, −0.3)", "(0.3, 0.3)"], why: "J times (0, 0.3) is 0, so the quantity does not change." },
    { q: "Balance has strict priority over reaching. The hand target is out of reach of any balanced pose. What happens?", right: "Balance is kept and the hand stops short", wrong: ["The error is split equally between the two", "The hand arrives and the robot leans as far as needed", "The balance task is switched off until the hand arrives"], why: "The lower task may only use motions that leave the higher one unchanged." },
    { q: "A motion would need the floor to pull down at the toe. What does that mean?", right: "The motion cannot be done with the foot flat on the floor", wrong: ["The toe motor must supply more torque", "The friction coefficient is too high", "The robot needs a heavier trunk in the programme"], why: "A floor in contact can push but not pull, whatever the motors do." },
  ],
  check: [
    { q: "What is the main drawback of a weighted sum compared with strict priority?", right: "The task that must not fail can still be partly given up to help a less important one", wrong: ["It cannot handle more than two tasks", "It never needs damping", "It needs no Jacobians, so it is less exact"], why: "Every error counts in one total, so some of the important one may be accepted to reduce another." },
    { q: "A robot with 7 joints holds its hand at a fixed position and orientation, six numbers. What can it still do?", right: "Move one freedom, such as the elbow, without moving the hand", wrong: ["Nothing: all joints are used", "Move the hand in one more direction", "Move any seven joints independently"], why: "Seven minus six leaves one, away from singularities." },
    { q: "Why do joint limits lead to a quadratic programme rather than only a null space projector?", right: "A limit is an inequality, and projectors handle equations", wrong: ["Limits make the Jacobian square", "A projector can only be used with two joints", "Quadratic programmes need no model of the robot"], why: "Staying below an angle is a one-sided condition." },
  ],
} satisfies LessonQuiz;
