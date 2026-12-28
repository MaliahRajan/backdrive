import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "An arm has links of 0.30 m and 0.20 m. What is det J with the elbow at 30 degrees?", right: "0.030", wrong: ["0.060", "0.052", "0.000"], why: "0.30 × 0.20 × sin 30° = 0.06 × 0.5 = 0.030." },
    { q: "At one pose, moving the hand at 0.05 m/s takes 4 rad/s at the elbow. The elbow limit is 2 rad/s. What hand speed in that direction is the most you can ask for at this instant?", right: "0.025 m/s", wrong: ["0.05 m/s", "0.10 m/s", "0.4 m/s"], why: "Joint speeds scale with hand speed, so half the elbow speed means half the hand speed." },
    { q: "What does raising the damping value do near a singularity?", right: "Lowers the joint speeds and moves the hand further from what was asked", wrong: ["Removes the singularity from the arm", "Raises the joint speeds so the hand follows more closely", "Keeps the hand exact while lowering the joint speeds"], why: "Damping trades accuracy for smaller joint speeds." },
  ],
  check: [
    { q: "The straight two-link arm points along the x axis. Which hand velocity can no joint speeds give?", right: "Along the x axis", wrong: ["Along the y axis", "Along neither axis: it cannot move at all", "None: every direction is still possible"], why: "Both joints can only push the hand at right angles to the straight arm." },
    { q: "Why does the shoulder angle not appear in det J?", right: "Turning the shoulder turns both columns of J together", wrong: ["The shoulder column of J is always zero", "The shoulder motor cannot reach a singular pose", "The determinant only uses the second link"], why: "The whole arm rotates as one shape, so the angle between the two arrows is unchanged." },
    { q: "A move only needs to end at a pose; the route of the hand does not matter. What avoids the trouble of a nearly straight elbow?", right: "Moving each joint smoothly to its final angle", wrong: ["Following a straight hand line more quickly", "Setting the damping value to zero", "Solving with the Jacobian in larger steps"], why: "Moving in joint angles never needs J to be undone." },
  ],
} satisfies LessonQuiz;
