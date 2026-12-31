import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Which sensor or motion rule would a plain Kalman filter handle without change?", right: "A reading that equals the position plus noise", wrong: ["The range to a post on the floor", "The bearing to a post on the floor", "A step along the robot's heading angle"], why: "Only a reading that is a fixed multiple and sum of the state fits H x. The others involve square roots, angles or cosines of the state." },
    { q: "A robot turns on the spot near a post. Which of the two readings changes?", right: "The bearing, but not the range", wrong: ["The range, but not the bearing", "Both by the same amount", "Neither of them"], why: "Turning changes the angle from straight ahead to the post, and not the distance to it." },
    { q: "A filter expects a bearing of 175° and reads −178°. What surprise should it use?", right: "+7°", wrong: ["−353°", "−3°", "+3°"], why: "−178 − 175 = −353. Adding one whole turn gives 7 degrees." },
  ],
  check: [
    { q: "In an extended Kalman filter, what are the Jacobians used for?", right: "Passing the doubt P through the curved models", wrong: ["Moving the estimate itself forward in time", "Choosing the sensor noise R from the readings", "Removing outlying readings before the update"], why: "The estimate moves with the true formulas. The Jacobians carry the covariance and set the gain." },
    { q: "Why can a poor first guess spoil an EKF?", right: "The models are flattened at the wrong place", wrong: ["The Kalman gain is then always zero", "The sensor noise R grows without limit", "The matrices can no longer be inverted"], why: "Linearisation is only good near the point it is taken at." },
    { q: "The same code is given an angle reading of 359° where it expects 1°. Which fix is needed?", right: "Wrap the difference into the range −180° to 180°", wrong: ["Increase the process noise Q a great deal", "Use degrees for H and radians for F", "Skip every reading that is above 180°"], why: "The two directions are 2 degrees apart. Wrapping the difference makes the arithmetic agree." },
  ],
} satisfies LessonQuiz;
