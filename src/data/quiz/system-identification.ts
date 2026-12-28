import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "In τ = J q̈ + b q̇ + c sign(q̇) + g cos q, which row belongs to an instant at level, moving forwards at 3 rad/s without accelerating?", right: "0, 3, 1, 1", wrong: ["3, 0, 1, 0", "0, 3, 3, 0", "1, 3, 1, 0"], why: "Acceleration 0, speed 3, sign +1, and cos 0 = 1." },
    { q: "A joint is recorded only while held still at many angles. Which number can be found?", right: "The gravity torque g", wrong: ["The inertia J", "The viscous friction b", "All four"], why: "Speed, its sign and acceleration are zero, so only the cos q column is stirred. Dry friction at rest also blurs the torque." },
    { q: "A fit has a tiny miss on its own recording and a large miss on a new motion. What does that suggest?", right: "The recording did not excite the terms enough to separate them", wrong: ["The fit is excellent", "The new motion is broken by definition", "Least squares failed to converge"], why: "Numbers that trade against each other in one motion show their error in another." },
  ],
  check: [
    { q: "What makes the joint model suitable for direct least squares?", right: "Each unknown multiplies a measured quantity, and the products add", wrong: ["It contains a cosine of the angle", "There are fewer than five unknowns", "The motion is a sine wave"], why: "The cosine is fine because it is of a measured angle, not of an unknown." },
    { q: "Why does differencing over a very short time harm the fit?", right: "Encoder steps become large errors in acceleration", wrong: ["The encoder stops counting", "The torque changes sign", "Least squares needs few rows"], why: "The error is divided by the time squared." },
    { q: "The fitted inertia is negative. What should you do?", right: "Distrust the recording or the processing and find the fault", wrong: ["Use it, since the fit is optimal", "Flip the sign and carry on", "Delete the inertia term"], why: "A real body cannot have negative inertia." },
  ],
} satisfies LessonQuiz;
