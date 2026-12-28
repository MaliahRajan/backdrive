import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A book lies on a table and you press down on it with one finger. You draw the free body diagram of the book. Which force does not belong on it?", right: "The book’s push down on the table", wrong: ["The table’s push up on the book", "The Earth’s pull on the book", "A finger pressing down on the book"], why: "The diagram of the book holds only forces that act on the book. Its push on the table acts on the table." },
    { q: "A level bar is pivoted in the middle. A 3 N weight hangs 0.4 m to the left. Where must a 4 N weight hang to balance it?", right: "0.3 m to the right", wrong: ["0.4 m to the right", "0.53 m to the right", "0.3 m to the left"], why: "3 × 0.4 = 1.2 N·m anticlockwise, so 4 N needs 1.2 ÷ 4 = 0.3 m on the other side." },
    { q: "A rod on a wall hinge is held level by a cable. You want the cable pull without first finding the hinge force. Where do you take torques?", right: "About the hinge", wrong: ["About the point where the cable joins", "About the far end of the rod", "About the middle of the weight"], why: "A force whose line passes through the pivot has no lever arm, so the unknown hinge force drops out." },
  ],
  check: [
    { q: "Two forces on a part are equal, opposite and along different lines. What happens to a part that starts at rest?", right: "It starts to turn, with no net push", wrong: ["It stays at rest", "It moves off in a straight line", "It moves towards the larger torque’s side"], why: "The forces add to zero, but the couple has a net torque." },
    { q: "A shelf sum gives −2 N for a loose support that can only push. What does that mean?", right: "The shelf will not stay level: it lifts off that support", wrong: ["The support pushes up with 2 N", "The support holds it down with 2 N", "The shelf weighs 2 N less than you thought"], why: "Balance would need a pull, which this support cannot give." },
    { q: "Which statement about static equilibrium is right?", right: "The total force and the total torque are both zero", wrong: ["No forces act at all", "The total force is zero, whatever the torque", "All the forces are equal to each other"], why: "Both conditions are needed. A couple shows that zero force alone is not enough." },
  ],
} satisfies LessonQuiz;
