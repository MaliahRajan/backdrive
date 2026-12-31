import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "In a four-bar linkage you turn the crank to one angle and hold it. What can the coupler and rocker still do?", right: "Nothing: their places are settled", wrong: ["Swing freely to any position", "Turn all the way round together", "Move only if a second motor lets them"], why: "For given bar lengths, one angle fixes the whole shape, so one motor is enough." },
    { q: "Crank 40, coupler 90, rocker 60 and ground 120. What can the crank do?", right: "Only swing: 40 + 120 is more than 90 + 60", wrong: ["Turn fully, because the crank is the shortest bar", "Turn fully, because the ground is the longest bar", "Nothing: the four bars cannot be joined at all"], why: "Shortest plus longest is 160 and the other two make 150, so no bar can turn fully. The bars still close at some angles." },
    { q: "A slider-crank has a crank of 20 mm and a rod of 70 mm. How long is its stroke?", right: "40 mm", wrong: ["20 mm", "50 mm", "90 mm"], why: "The stroke is twice the crank: from 70 + 20 = 90 mm down to 70 − 20 = 50 mm." },
  ],
  check: [
    { q: "Which bar of a four-bar linkage joins the crank to the rocker?", right: "The coupler", wrong: ["The ground", "The slider", "The frame"], why: "The coupler touches neither of the fixed pivots." },
    { q: "Why is a transmission angle near 0° bad?", right: "The coupler pushes along the rocker and hardly turns it", wrong: ["The crank is then turning too fast for the motor", "The linkage then has two degrees of freedom to spare", "The rocker then swings further than it was designed to"], why: "Nearly all the force goes into the pivot, so friction and slack can stop the motion." },
    { q: "A slider-crank is at a dead point. You push hard on the slider. What does the crank do?", right: "It gets no turning push from that force", wrong: ["It turns faster than at any other pose", "It reverses and runs the other way round", "It feels the largest torque of the whole turn"], why: "The force passes through the crank's pivot, so its lever arm is zero." },
  ],
} satisfies LessonQuiz;
