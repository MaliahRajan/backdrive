import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Which statement about the free arm's upright position is right?", right: "It is an equilibrium, and it is unstable", wrong: ["It is not an equilibrium", "It is asymptotically stable", "It is stable only if there is friction"], why: "Gravity gives no torque there, but any nudge grows." },
    { q: "The free arm passes some angle at 2 rad/s, with b = 0.05. How fast is V changing?", right: "Falling at 0.2 J/s", wrong: ["Falling at 0.1 J/s", "Rising at 0.2 J/s", "Not changing"], why: "−b × speed² = −0.05 × 4 = −0.2." },
    { q: "With gravity cancelled exactly and continuous control, Kp = 2 and Kd = −0.02. With b = 0.05, what does the proof say?", right: "V still never rises, because b + Kd is positive", wrong: ["It is unstable, because Kd is negative", "Nothing, since the proof needs Kd above 1", "V rises at first and then falls"], why: "The rate is −(b + Kd) × speed², and b + Kd = 0.03." },
  ],
  check: [
    { q: "What must a Lyapunov function do?", right: "Be lowest at the target and never rise as the system moves", wrong: ["Be equal to the energy in joules", "Fall at a constant rate", "Be zero everywhere along the motion"], why: "Energy is one good choice, not a requirement." },
    { q: "V never rises but is flat whenever the speed is zero. What else must be checked?", right: "That the system cannot stay for ever anywhere but the target while V is flat", wrong: ["That V is negative somewhere", "That the gains are integers", "Nothing at all"], why: "This is LaSalle's principle." },
    { q: "Why can a controller proved stable still run away on a computer?", right: "The proof assumed the torque follows the state at every instant", wrong: ["Computers cannot work out squares", "Lyapunov functions work only for pendulums", "The proof assumed there is no friction"], why: "A held, delayed torque is a different system." },
  ],
} satisfies LessonQuiz;
