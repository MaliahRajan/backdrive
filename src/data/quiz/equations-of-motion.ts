import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "The course joint (J = 0.02, b = 0.05) is level, at rest, and the motor gives 1.181 N·m upwards. What is its acceleration?", right: "10 rad/s² upwards", wrong: ["59 rad/s² upwards", "49 rad/s² downwards", "Zero"], why: "Gravity takes 0.981 N·m. The 0.2 N·m left over divided by 0.02 is 10 rad/s²." },
    { q: "At an elbow bend of 180°, M12 = −0.0015. The arm is at rest, flat on a table, and only the elbow speeds up forwards at 10 rad/s². What must the shoulder motor do?", right: "Give 0.015 N·m backwards", wrong: ["Give 0.015 N·m forwards", "Give nothing, because the shoulder is not moving", "Give 0.15 N·m forwards"], why: "Shoulder torque is M12 × 10 = −0.015 N·m." },
    { q: "The elbow is locked bent at 90° and the shoulder's speed doubles, with no acceleration. How does the elbow's velocity torque change?", right: "It becomes four times as large", wrong: ["It doubles", "It stays the same", "It halves"], why: "The term is h × shoulder speed squared." },
  ],
  check: [
    { q: "Which problem is inverse dynamics?", right: "Finding the torques that will produce a wanted motion", wrong: ["Finding the motion that given torques will produce", "Finding the joint angles that put the hand at a point", "Finding the masses from recorded motion"], why: "Inverse dynamics runs from motion to torque." },
    { q: "Why does the mass matrix of the two-link arm not depend on the shoulder angle?", right: "Turning the whole arm about the shoulder does not change its shape", wrong: ["The shoulder carries no mass", "Gravity is left out of the whole equation", "The shoulder motor is stronger than the elbow motor"], why: "Inertia about the joints depends on where the parts are relative to one another." },
    { q: "An arm moves with every joint at a steady speed. Which statement is right?", right: "Velocity torques and gravity torques may still be needed", wrong: ["No torque is needed, since nothing accelerates", "Only the mass matrix term is needed", "Only the first joint needs torque"], why: "Steady joint speeds still bend the paths of the masses." },
  ],
} satisfies LessonQuiz;
