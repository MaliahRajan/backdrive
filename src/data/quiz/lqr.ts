import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "You multiply both Q and R by 10. What happens to the LQR gain?", right: "Nothing: only their ratio matters", wrong: ["It grows 10 times", "It shrinks 10 times", "It grows about 3 times"], why: "Every cost is 10 times larger, so the same choices are still the cheapest." },
    { q: "In the one-number example (q = r = 1), the cost-to-go with no nudges left is x². With one nudge left it is 1.5x². Why is it larger?", right: "There is one more step whose cost must be paid", wrong: ["The gain makes the state grow", "R increases with time", "The model changes between steps"], why: "More remaining steps add more non-negative cost, until the total settles near 1.618x²." },
    { q: "You raise the acceptable torque in Bryson's rule from 1 to 5 N·m. What happens?", right: "R falls, so the gains rise and the peak torque grows", wrong: ["R rises, so the gains fall", "The gains stay the same", "The motor limit moves to 5 N·m"], why: "R is 1 over the square of that number. Cheaper torque means the controller uses more of it." },
    { q: "Your LQR arm holds level about 7° low. What is the cause?", right: "The model and cost contain no gravity, so a steady load needs a steady error", wrong: ["The Riccati iteration stopped too soon", "LQR only works without friction", "Q was positive"], why: "u = −Kx is zero at zero error. Add the gravity torque as feedforward, or add an integral state." },
  ],
  check: [
    { q: "What does the Riccati iteration produce that you use while the robot runs?", right: "A fixed gain matrix K, computed beforehand", wrong: ["A new cost at every step", "A planned list of future torques that must be replayed", "A measurement of the inertia"], why: "The heavy calculation is done once. The running loop is a multiplication and a sum." },
    { q: "Which of these can LQR not guarantee?", right: "That torque stays under the motor limit", wrong: ["The lowest quadratic cost for the model used", "A control law that is linear in the state", "Stability of the modelled system when its conditions hold"], why: "R only makes large torque expensive. It is a penalty, not a limit." },
    { q: "A gain was computed for a 10 ms loop but runs every 100 ms. What should you expect on this arm?", right: "Growing oscillation", wrong: ["The same response, ten times slower", "Less overshoot", "No change, because K is optimal"], why: "The optimality holds only for the period in the model." },
  ],
} satisfies LessonQuiz;
