import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A cable crosses a joint well above its axis and is pulled tight when the joint bends down. Which change helps most?", right: "Move it closer to the axis and give it enough length for the widest pose", wrong: ["Shorten it so there is no loop", "Tie it more tightly at both ends", "Solder along the bending part to strengthen it"], why: "Near the axis the distance between ties changes less and never exceeds the straight length. Shortening or stiffening makes the failure worse." },
    { q: "Two branches draw 2 A and 0.5 A, and a third draws 1 A, all from one shared feed. What does the feed carry at most?", right: "3.5 A", wrong: ["2 A", "1.17 A", "1 A"], why: "The shared wire carries the sum of all the branches after it." },
    { q: "A data link fails only while a motor strains, and the two ends share the motor's ground wire. What is the likeliest cause?", right: "The return current is shifting the ground that the signal is judged against", wrong: ["The data wire is too thick", "The fuse is slowing the signal", "The labels are wrong"], why: "Current in a resistive ground wire raises one end relative to the other, and only while the current flows." },
    { q: "In a chain of supply, three leads and three servos, only the last servo is silent. What is a good first test?", right: "Ping the middle servo, to clear or condemn half the chain at once", wrong: ["Replace every lead", "Raise the supply voltage until it answers", "Rewrite the program's read function"], why: "Halving rules out many parts with one test, and changes nothing on the robot." },
  ],
  check: [
    { q: "What is a service loop?", right: "Spare cable length left on purpose so parts can move or come off without pulling", wrong: ["A program loop that checks the wiring", "A second ground wire joined at both ends", "A knot tied to stop a cable slipping"], why: "It is planned slack. It still needs somewhere to go without catching." },
    { q: "Why label both ends of each wire?", right: "So that either end can be identified and matched to the wiring list without tracing it", wrong: ["To increase the current it can carry", "To stop noise getting in", "So that the fuse rating can be lowered"], why: "Labels are for the person assembling and repairing; they have no electrical effect." },
    { q: "Before first power, why move every joint by hand through its full range?", right: "To find places where a cable is stretched, trapped or rubbing", wrong: ["To charge the servos", "To set the servo IDs", "To warm the wires"], why: "Route faults show only in some poses, and are cheap to fix before anything is powered." },
  ],
} satisfies LessonQuiz;
