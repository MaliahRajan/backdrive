import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Why is 0.05 added to every beam's score?", right: "So that one wrong reading cannot reduce a good guess to nothing", wrong: ["So that the scores of all beams add up to 1", "To allow for the time the calculation takes", "So that longer beams count for more"], why: "Scores are multiplied, and a single zero would wipe out the guess." },
    { q: "A filter from anywhere has gathered all its particles in one tight cluster. What do you know?", right: "The particles agree, which does not prove the robot is there", wrong: ["The robot is certainly at that place", "The map must be free of errors", "More driving cannot change the answer at all"], why: "A cluster can form at a look-alike place if no particle was near the truth." },
    { q: "Which link does a localiser such as AMCL publish?", right: "From map to odom", wrong: ["From odom to the robot base", "From the robot base to the laser", "From map to the laser"], why: "Odometry already publishes odom to base, so the localiser corrects the link above it." },
  ],
  check: [
    { q: "What does localisation take as given, that SLAM does not?", right: "A map of the place", wrong: ["A sensor with no noise", "Wheels that never slip", "A robot that starts at the origin"], why: "Localisation finds the pose on an existing map." },
    { q: "Why does adding some random particles help after the robot is carried off?", right: "One may land near the new pose and then be copied", wrong: ["They make the sensor less noisy", "They move the old cluster to the right place", "They reset the odometry to zero"], why: "Resampling only copies existing particles, so there must be one near the truth." },
    { q: "What is stored in a likelihood field?", right: "For each map point, the distance to the nearest obstacle", wrong: ["For each map point, the number of robot visits", "For each particle, its past positions", "For each beam, the time of its echo"], why: "A beam end is scored by how near it is to an obstacle." },
  ],
} satisfies LessonQuiz;
