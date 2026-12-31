import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "You multiply both Q and R by 10. What happens to the gains?", right: "Nothing: only their ratio matters", wrong: ["They grow ten times", "They shrink ten times", "They grow about three times"], why: "Every run costs ten times more, so the same one is still cheapest." },
    { q: "In the one-number example, the cost-to-go is 1 with no nudges left and 1.5 with one left. Why is it larger?", right: "There is one more step whose cost must be paid", wrong: ["The gain makes the miss grow", "R rises with time", "The model changes between steps"], why: "Each further step adds cost, until the total settles near 1.618." },
    { q: "Your LQR arm holds about 7° below level. Why?", right: "The model has no gravity, so a steady load needs a steady error", wrong: ["The sweep stopped too soon", "LQR only works without friction", "Q was positive"], why: "The torque is zero at zero error. Add the gravity torque or an integral term." },
  ],
  check: [
    { q: "What does the robot use while it runs?", right: "A fixed set of gains worked out beforehand", wrong: ["A new cost at every step", "A list of torques to replay", "A measurement of the inertia"], why: "The sweep is done once. The loop only multiplies and adds." },
    { q: "Which can LQR not guarantee?", right: "That torque stays under the motor's limit", wrong: ["The lowest cost for the model used", "A control law that is linear in the state", "Stability of the modelled system when its conditions hold"], why: "R is a price on torque, not a limit." },
    { q: "Gains computed for a 10 ms loop run every 100 ms. What should you expect on this arm?", right: "Swinging that does not die away", wrong: ["The same response, ten times slower", "Less overshoot", "No change, because the gains are optimal"], why: "They are optimal only for the period in the model." },
  ],
} satisfies LessonQuiz;
