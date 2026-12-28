import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A target is 0.5 m from the robot and 0.25 m to its left. What is the curvature of the arc?", right: "2 per metre, turning left", wrong: ["1 per metre, turning left", "4 per metre, turning left", "2 per metre, turning right"], why: "It is 2 × 0.25 / 0.5², and a positive sideways value means left." },
    { q: "A robot weaves from side to side along a straight path. Which change is most likely to help?", right: "A longer lookahead distance", wrong: ["A shorter lookahead distance", "A higher driving speed", "A smaller goal tolerance"], why: "A far target asks for gentler corrections, so the delayed motors overshoot less." },
    { q: "Why does slowing for tight arcs not stop a long lookahead cutting corners?", right: "The arcs it drives are gentle, so the rule does not act", wrong: ["The rule only changes the turn rate, not the speed", "Cutting corners is caused by slow motors alone", "The rule acts only after the robot has arrived"], why: "The fault is where the arc goes, not how sharply it bends." },
  ],
  check: [
    { q: "What point does pure pursuit steer for?", right: "A point on the path at the lookahead distance ahead", wrong: ["The closest point of the path at every step", "The final point of the path from the very start", "The next corner of the path until it is reached"], why: "The target slides along the path as the robot advances." },
    { q: "What is the cross-track error?", right: "The distance from the robot to the nearest point of the path", wrong: ["The distance from the robot to the final goal point", "The angle between the two driving wheels", "The difference between planned and actual speed"], why: "It measures how far off the path the robot is now." },
    { q: "Which of these can pure pursuit on its own not do?", right: "Avoid an obstacle that was not there when the path was planned", wrong: ["Turn the robot towards a point to its left", "Set different speeds for the two wheels", "Follow a path that has a corner in it"], why: "It reads the path and the pose, and nothing about the surroundings." },
  ],
} satisfies LessonQuiz;
