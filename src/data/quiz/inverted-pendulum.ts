import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A standing robot is modelled by a = (g / h)(x − p). Its mass is at x = 3 cm and at rest. Where must p be for it to start moving back towards the ankle?", right: "More than 3 cm ahead of the ankle", wrong: ["At the ankle, 0 cm", "Between 0 and 3 cm ahead", "Exactly 3 cm ahead"], why: "To move back, the acceleration must be negative, so x − p must be negative: p beyond the mass." },
    { q: "With ω = 5 per second, a mass is 2 cm ahead of the ankle and moving forwards at 0.2 m/s. Where is the capture point?", right: "6 cm ahead of the ankle", wrong: ["4 cm ahead of the ankle", "2 cm behind the ankle", "22 cm ahead of the ankle"], why: "0.02 + 0.2 / 5 = 0.06 m." },
    { q: "The capture point of a standing robot has moved past its toes. Which action can still save it, within the pendulum model?", right: "Stepping so that a foot covers where the capture point will be", wrong: ["Raising the ankle torque with a stronger motor", "Holding every joint as stiffly as possible", "Raising the gain on the speed term"], why: "The centre of pressure cannot leave the foot, whatever the motors do, so the foot has to move." },
  ],
  check: [
    { q: "Why can the centre of pressure not be placed 20 cm ahead of a foot that is 14 cm long?", right: "The floor can only push where the foot touches it", wrong: ["The ankle motor is never strong enough for any foot", "The model does not allow negative accelerations", "The centre of mass must stay over the ankle"], why: "All the pushes come from the contact area, so their combined point lies inside it." },
    { q: "Two robots have the same feet. One has its mass twice as high. In the linear inverted pendulum model, which statement is true?", right: "The taller one falls more slowly, and a smaller bump speed puts its capture point past the toes", wrong: ["The taller one falls faster and can take a larger bump speed", "Height makes no difference, because mass cancels", "The taller one falls more slowly and can take a larger bump speed"], why: "A larger h gives a smaller ω: growth is slower, but v / ω is larger for the same v." },
    { q: "An LQR controller for this model is stable in simulation with no limits. Why can the real robot still fall?", right: "It may ask for a centre of pressure outside the foot, which the floor cannot supply", wrong: ["LQR only works for pendulums that hang down", "The controller has no speed term", "A linear model can never be controlled"], why: "The design assumed p could be anywhere." },
  ],
} satisfies LessonQuiz;
