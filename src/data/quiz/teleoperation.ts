import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A follower's joint counts in the opposite direction from the leader's. What must the software do?", right: "Flip the sign of that joint's angle before sending it", wrong: ["Add 360 degrees to the reading", "Send the reading twice as often", "Lower the follower's speed limit"], why: "A mirrored motor needs the angle's sign reversed, as well as the right zero." },
    { q: "A follower is pressing on a sponge. Which value should be stored as the action?", right: "The leader's joint angle", wrong: ["The follower's joint angle", "The difference between two camera pictures", "The angle from the previous episode"], why: "The push is set by how far the command is beyond where the follower got." },
    { q: "Which session plan gives a policy the most useful data?", right: "The same grasp style each time, with the box in varied places", wrong: ["A different grasp style each time, with the box in one place", "The box in one place and one grasp style", "Varied camera positions, changed for no reason between episodes"], why: "Vary what will vary in use, and keep the rest consistent." },
  ],
  check: [
    { q: "What does joint-space mapping need that a hand-position controller does not?", right: "An input device with matching joints", wrong: ["An inverse kinematics solver", "A list of reachable targets", "A map of the room"], why: "Each leader joint drives one follower joint, so the leader must have them." },
    { q: "A delay grows but the person holds still at the end. What mainly gets worse?", right: "How far the follower trails during the movement", wrong: ["The final position of the follower", "The follower's zero", "The number of ticks in a turn"], why: "The goals arrive later but are the same goals." },
    { q: "Why calibrate both arms before teleoperating?", right: "So that the same number means the same pose on both", wrong: ["So that the cameras have the same frame rate", "So that the motors use less current", "So that the delay becomes zero"], why: "Each joint's zero depends on how it was assembled." },
  ],
} satisfies LessonQuiz;
