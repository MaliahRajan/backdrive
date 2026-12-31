import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Two sensors report one speed, 1.0 and 2.0 m/s, and claim the same doubt. What does the filter's weighting give?", right: "1.5 m/s", wrong: ["1.0 m/s", "2.0 m/s", "3.0 m/s"], why: "Equal claimed doubts give equal weights, so the answer is the average." },
    { q: "Fixes arrive every 2 s. What does the filter do at a tick without a fix?", right: "It predicts only, and its doubt grows", wrong: ["It reuses the last fix again", "It waits and does nothing", "It corrects, and its doubt shrinks"], why: "A correction is made once for each new reading. Reusing one would count it twice." },
    { q: "In the 15-value list, which entries should be true for a gyro that reports only turn rate about the upright axis?", right: "vyaw only", wrong: ["yaw only", "vyaw and yaw", "vroll only"], why: "The gyro measures the rate of yaw, not the angle, and roll is a different axis." },
  ],
  check: [
    { q: "Why add a gyro to wheel odometry?", right: "It measures turning even when a wheel slips", wrong: ["It gives the robot's position in the room", "It removes all drift from the heading", "It measures forward distance better than wheels"], why: "A gyro senses rotation of the body itself. Its bias still drifts, and it says nothing about position." },
    { q: "A filter ignores a good gyro and follows slipping wheels. What is the likeliest setting at fault?", right: "The wheels' variance is claimed far too small", wrong: ["The gyro's variance is claimed far too small", "The filter rate is set too high for the data", "The odometry frame is named base_link"], why: "Inputs are weighted by claimed variance. A tiny one for the wheels hands them nearly all the weight." },
    { q: "A jumping position source belongs in a filter whose world frame is which?", right: "map", wrong: ["odom", "base_link", "imu_link"], why: "REP 105 allows map to jump, while odom must stay continuous." },
  ],
} satisfies LessonQuiz;
