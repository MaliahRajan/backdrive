import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A box presses on a level floor with 50 N and the static coefficient is 0.4. You push it with 15 N and it does not move. What is the friction force?", right: "15 N", wrong: ["20 N", "50 N", "6 N"], why: "20 N is the most available. Friction is only as large as is needed to stop sliding, here 15 N." },
    { q: "A floor has a coefficient of 0.3. The floor's force on a foot has 40 N along the normal and 16 N sideways. Does the foot hold?", right: "No: the sideways limit is 12 N", wrong: ["Yes: 16 N is less than 40 N", "Yes: the limit is 120 N", "No: any sideways force makes it slip"], why: "0.3 × 40 = 12 N, and 16 N is more than that." },
    { q: "A coin starts to slide when a book is tilted to 20 degrees. What is the static coefficient, roughly?", right: "0.36", wrong: ["0.34", "0.94", "2.75"], why: "The coefficient is the tangent of the slip angle: tan 20° = 0.364." },
  ],
  check: [
    { q: "A foot slips at a certain leg angle. Which change can stop it, on the same floor?", right: "Putting the foot more nearly under the hip", wrong: ["Pushing much harder at the same angle", "Pushing much more gently at the same angle", "Making the foot's sole longer, in this model"], why: "Only the angle of the force and the coefficient decide." },
    { q: "Which force can a plain floor never give a foot?", right: "A pull downwards", wrong: ["A push upwards", "A force along the floor", "A force at a slant inside the cone"], why: "Contact can push but not pull." },
    { q: "Level floor, μ = 0.2, all wheels braking. What is the largest deceleration, about?", right: "2 m/s²", wrong: ["0.2 m/s²", "9.8 m/s²", "49 m/s²"], why: "μ g = 0.2 × 9.81 = 1.96 m/s²." },
  ],
} satisfies LessonQuiz;
