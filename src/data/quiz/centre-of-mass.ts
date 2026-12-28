import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A 3 kg part is at x = 0 and a 1 kg part is at x = 20 cm. Where is their centre of mass?", right: "x = 5 cm", wrong: ["x = 10 cm", "x = 15 cm", "x = 6.7 cm"], why: "(3 × 0 + 1 × 20) ÷ 4 = 5 cm." },
    { q: "A robot's support polygon runs from x = −4 to x = 4 cm and from y = −7 to y = 7 cm. The point under its centre of mass is at (3, 2). What is the stability margin?", right: "1 cm", wrong: ["3 cm", "5 cm", "7 cm"], why: "The distances to the four edges are 1, 7, 5 and 9 cm. The smallest is 1 cm." },
    { q: "Which change makes a box harder to topple by tilting?", right: "Moving its centre of mass lower", wrong: ["Making it narrower", "Moving its centre of mass higher", "Moving its centre of mass towards one edge"], why: "The tipping angle arctan(w / h) grows as h falls. Moving towards an edge makes tipping over that edge easier." },
  ],
  check: [
    { q: "A robot stands still on two feet with the point under its centre of mass in the gap between them. What happens?", right: "It can stay standing", wrong: ["It tips because nothing is under the point", "It tips towards the heavier foot", "It can stand only if the feet are touching"], why: "The support polygon includes the space between the feet." },
    { q: "Before a standing biped lifts its left foot slowly, what must it do?", right: "Move its centre of mass over the right foot", wrong: ["Move its centre of mass over the left foot", "Centre its mass between the feet", "Lower its torso as far as it can"], why: "After lifting, only the right foot supports it." },
    { q: "When is the standing test with the centre of mass not enough on its own?", right: "When the body is accelerating noticeably", wrong: ["When the robot is heavy", "When both feet are on flat ground and it is still", "When the centre of mass is inside a hollow part"], why: "The test assumes the robot is still." },
  ],
} satisfies LessonQuiz;
