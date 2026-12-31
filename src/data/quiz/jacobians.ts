import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A hinge is 0.4 m from the hand and turns at 2 rad/s, with all other joints still. How fast is the hand?", right: "0.8 m/s, at right angles to the line from the hinge", wrong: ["0.8 m/s, directly away from the hinge", "0.2 m/s, at right angles to the line from the hinge", "2 m/s, along the last link"], why: "Speed is radius times turning rate, and a turning point moves at right angles to its radius." },
    { q: "A solved motion needs 30°/s and 120°/s, and the limit is 60°/s. How do you keep the hand's direction?", right: "Send 15°/s and 60°/s", wrong: ["Send 30°/s and 60°/s", "Send 60°/s and 60°/s", "Send 0°/s and 60°/s"], why: "Scale every joint by the same factor, 60/120." },
    { q: "What gives the joint torques for a force F applied by the hand?", right: "The transpose of J times F", wrong: ["J times F", "The inverse of J times F", "F divided by the determinant of J"], why: "Each joint torque is its column of J matched against the force: τ = Jᵀ F." },
  ],
  check: [
    { q: "In hand velocity = J × joint velocities, what is one column of J?", right: "The hand velocity produced by one joint moving at one unit of speed, the others still", wrong: ["The velocities of all joints for one hand direction", "The position of one joint", "The torque limit of one motor"], why: "Multiplying J by a vector with a single 1 picks out one column." },
    { q: "Why must J be rebuilt during a long movement?", right: "It depends on the pose, which keeps changing", wrong: ["It depends on the time since start", "Computers forget matrices", "The link lengths change as the arm moves"], why: "Each column depends on where the joints and the hand are now." },
    { q: "What happens to the joint speeds needed near a straight elbow, for hand motion along the arm?", right: "They grow very large", wrong: ["They fall to zero", "They stay the same", "They become equal to each other"], why: "Both joints move the hand almost only sideways, so moving along the arm takes huge opposing speeds." },
  ],
} satisfies LessonQuiz;
