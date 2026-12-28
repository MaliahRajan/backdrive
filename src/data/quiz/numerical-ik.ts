import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "In one step of the loop, what do you solve for?", right: "The change in joint angles that J says would remove the miss", wrong: ["The position of the target", "The link lengths", "The speed limit of each motor"], why: "Solve J × change = miss, then add the change to the guess." },
    { q: "The loop returns the elbow bent the other way from where the arm is now. What would most likely have prevented that?", right: "Starting from the arm's current angles", wrong: ["Using smaller link lengths", "Stopping after one step", "Measuring the miss in millimetres"], why: "The loop tends towards a solution near its starting guess." },
    { q: "What does a larger λ do?", right: "Makes steps smaller and calmer, often needing more of them", wrong: ["Makes every step remove the whole miss", "Makes an unreachable target reachable", "Removes the need for the Jacobian"], why: "λ is the price charged for moving the joints." },
  ],
  check: [
    { q: "Why does the loop need a maximum number of steps?", right: "For some targets the miss never falls below the tolerance", wrong: ["NumPy can only solve a fixed number of equations", "Each step must use a different target", "The Jacobian wears out"], why: "An out-of-reach target would otherwise loop for ever." },
    { q: "Why can the plain step be enormous near a straight elbow?", right: "The joints can barely move the hand along the arm, so it takes a huge change to do so", wrong: ["The miss becomes infinite", "The links become longer", "The angles are measured in degrees"], why: "A direction in which J is weak needs a large joint change." },
    { q: "The loop reports success. What must you still check before moving the real arm?", right: "Joint limits, collisions and the path to the pose", wrong: ["Nothing, since the miss is small", "Only that the steps were fewer than ten", "Only that λ was positive"], why: "The loop only solved for the hand position on a model." },
  ],
} satisfies LessonQuiz;
