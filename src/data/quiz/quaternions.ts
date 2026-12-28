import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "What is lost at gimbal lock?", right: "The three angles can no longer describe small turns in every direction", wrong: ["The part can no longer physically turn", "The rotation matrix stops existing", "The yaw angle is always reset to zero"], why: "Two angles act about one line, so the description loses a direction. The part itself is unaffected." },
    { q: "Which quaternion, written w, x, y, z, is a turn of 90 degrees about x?", right: "(0.707, 0.707, 0, 0)", wrong: ["(0, 1, 0, 0)", "(0.707, 0, 0, 0.707)", "(90, 1, 0, 0)"], why: "The half angle is 45 degrees, whose cosine and sine are both 0.707." },
    { q: "In the product q1 q2, with turns about fixed axes, which turn is done first?", right: "q2", wrong: ["q1", "The one with the larger w", "Neither, since quaternion products commute"], why: "As with matrices, the one on the right acts first." },
    { q: "A unit quaternion and the same four numbers all negated describe what?", right: "The same orientation", wrong: ["The opposite turn, which undoes the first", "A mirror image of the part", "A turn 180 degrees further on"], why: "q and −q give the same rotation. The opposite turn is the conjugate, which negates only x, y and z." },
  ],
  check: [
    { q: "What does it mean to normalise a quaternion?", right: "Divide all four numbers by their length", wrong: ["Set w to 1", "Make all four numbers positive", "Divide x, y and z by w"], why: "That restores length 1 without changing which way the four numbers point." },
    { q: "Why does code that reads quaternions need to know the library's convention?", right: "Some put w first and others put w last", wrong: ["Some store the angle in degrees in the w slot", "The length is different in each library", "Some can only hold turns about z"], why: "The same list of numbers means a different orientation if the order is misread." },
    { q: "Why does a rotation need q on one side of the point and the conjugate on the other?", right: "Together they turn the point by the full angle and leave a pure point, with w = 0", wrong: ["The conjugate converts degrees to radians", "It is only needed when the axis is z", "It makes the order of two turns stop mattering"], why: "Each side supplies half the turn, which is why q holds the half angle." },
  ],
} satisfies LessonQuiz;
