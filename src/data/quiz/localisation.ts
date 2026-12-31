import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Why is 0.05 added to every beam's score?", right: "So that one wrong reading cannot reduce a good guess to nothing", wrong: ["So that the scores of all beams add up to 1", "To allow for the time the calculation takes", "So that longer beams count for more"], why: "Scores are multiplied, and a single zero would wipe out the guess." },
    { q: "A filter from anywhere has gathered all its particles in one tight cluster. What do you know?", right: "The particles agree, which does not prove the robot is there", wrong: ["The robot is certainly at that place", "The map must be free of errors", "More driving cannot change the answer at all"], why: "A cluster can form at a look-alike place if no particle was near the truth." },
    { q: "You carry a localising robot to another room. It adds no fresh random particles. What usually happens?", right: "It goes on believing it is somewhere else", wrong: ["It notices at once and starts again", "Its lidar stops measuring", "The map updates to match"], why: "Copying old particles never creates one at the new place." },
  ],
  check: [
    { q: "What does localisation take as given, that SLAM does not?", right: "A map of the place", wrong: ["A sensor with no noise", "Wheels that never slip", "A robot that starts at the origin"], why: "Localisation finds the pose on an existing map." },
    { q: "Why does adding some random particles help after the robot is carried off?", right: "One may land near the new pose and then be copied", wrong: ["They make the sensor less noisy", "They move the old cluster to the right place", "They reset the odometry to zero"], why: "Resampling only copies existing particles, so there must be one near the truth." },
    { q: "The particles have gathered tightly in one of two rooms that look alike. What should you conclude?", right: "They agree, but they may be in the wrong room", wrong: ["They are certainly in the right room", "The lidar has failed", "The map must be redrawn"], why: "Agreement shows the guesses are alike, not that they are true. More driving or fresh particles can settle it." },
  ],
} satisfies LessonQuiz;
