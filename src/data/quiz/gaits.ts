import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A foot sweeps 12 cm back under the body during each stance. The cycle is 2 s and the duty factor 0.75. How fast does the robot travel?", right: "8 cm/s", wrong: ["6 cm/s", "24 cm/s", "9 cm/s"], why: "Stance lasts 0.75 × 2 = 1.5 s, and 12 / 1.5 = 8 cm/s." },
    { q: "A four-legged robot with point feet keeps at least three feet down at all times. Is it statically stable?", right: "Only if the point under its centre of mass stays inside each triangle of support", wrong: ["Yes, three feet always make it stable", "No, a gait needs all four feet down to be stable", "Only if it uses the trot offsets"], why: "A triangle can miss the centre of mass, as the gait that goes round the body does." },
    { q: "A two-legged walker wants to stop. Where should it put its next foot, in the pendulum model?", right: "On the capture point", wrong: ["Under its centre of mass, however fast it is going", "A little short of the capture point", "As far ahead as the leg can reach"], why: "Pushing from the capture point brings the body to rest above it." },
  ],
  check: [
    { q: "Two gaits have the same offsets. One has a duty factor of 0.6, the other 0.4. In a trot, what is new at 0.4?", right: "There are moments with no foot on the floor", wrong: ["All four feet are sometimes down together", "The feet swing in a different order", "The robot must travel backwards"], why: "Each diagonal pair covers only 0.4 of the cycle, and two of them leave 0.2 uncovered." },
    { q: "In a walk with one swinging leg at a time, why sway the body before lifting a foot?", right: "To move the centre of mass well inside the triangle that will be left", wrong: ["To make the swinging leg lighter", "To lengthen the cycle", "To put the centre of mass over the foot about to lift"], why: "The margin without sway is only a few millimetres." },
    { q: "Why can a stiff-legged walker not walk arbitrarily fast?", right: "Gravity cannot bend the body's path round the foot sharply enough", wrong: ["The floor's friction rises with speed", "The duty factor cannot go below 0.9", "The centre of mass stops being inside the body"], why: "Moving on an arc needs v² / l downwards, and only gravity, g, provides it." },
  ],
} satisfies LessonQuiz;
