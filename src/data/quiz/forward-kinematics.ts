import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "θ1 = 40 degrees and θ2 = 25 degrees. At what angle from the x axis does the second link point?", right: "65 degrees", wrong: ["25 degrees", "15 degrees", "40 degrees"], why: "The elbow angle is measured from link 1, so the two add." },
    { q: "Links are 0.20 m and 0.15 m. Both angles are 90 degrees. Where is the hand?", right: "(−0.15, 0.20)", wrong: ["(0.15, 0.20)", "(0, 0.35)", "(0.20, −0.15)"], why: "Link 1 goes up to (0, 0.20); link 2 points at 180 degrees, 0.15 to the left." },
    { q: "Which joint angle decides how far the hand is from the shoulder?", right: "Only the elbow angle θ2", wrong: ["Only the shoulder angle θ1", "Only the sum θ1 + θ2", "Neither: the distance is fixed"], why: "Turning the shoulder swings the arm without changing its shape." },
    { q: "A motor reads 200 degrees at the joint's zero and counts in the same direction as the maths. It reads 170. What is the joint angle?", right: "−30 degrees", wrong: ["+30 degrees", "170 degrees", "370 degrees"], why: "Sign +1 times (170 − 200)." },
  ],
  check: [
    { q: "What does forward kinematics calculate?", right: "The hand position from the joint angles", wrong: ["The joint angles from the hand position", "The motor torques from the load", "The link lengths from the angles"], why: "Angles in, position out." },
    { q: "Links are 0.30 m and 0.10 m with no limits. How close and how far can the hand be from the shoulder?", right: "From 0.20 m to 0.40 m", wrong: ["From 0 m to 0.40 m", "From 0.10 m to 0.30 m", "From 0.20 m to 0.30 m"], why: "L1 − L2 folded, L1 + L2 straight." },
    { q: "The computed hand position is above the table. Is the pose safe?", right: "Not necessarily: another part of the arm may be below it", wrong: ["Yes, the hand is the lowest point of any arm", "Yes, as long as the program raises no error", "No pose above a table can be safe"], why: "The elbow can be under the table while the hand is over it." },
  ],
} satisfies LessonQuiz;
