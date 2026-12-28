import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A sensor says “door” and is right 8 times in 10. Two particles are at doors and six at walls. What share of the total weight do the door particles hold?", right: "4/7, about 0.57", wrong: ["0.8, matching the sensor", "0.25, matching the count", "2/8 of 0.8, which is 0.2"], why: "Door weights are 2 × 0.8 = 1.6 and wall weights 6 × 0.2 = 1.2, so the doors hold 1.6 / 2.8." },
    { q: "Why is noise added when particles are moved?", right: "To spread copies apart in line with real motion error", wrong: ["To make the sensor likelihoods add up to one", "To remove particles with very small weights", "To make the computer's work a bit lighter"], why: "Without noise, resampled twins stay identical and the cloud collapses." },
    { q: "A tight, wrong cloud has no particle near the truth. Which change gives the filter a way back?", right: "Replace a few particles with random ones", wrong: ["Resample twice after each reading", "Make the sensor model never wrong", "Use the average of the particles"], why: "Only new particles can appear where none exist. The others only rearrange what is there." },
    { q: "In the room, the sensor measures distance to one post only. What does the first reading alone leave?", right: "A ring of possible positions round the post", wrong: ["A single point at the right distance", "A straight line towards the post", "Two points, one on each side"], why: "Every position at that distance explains the reading equally well." },
  ],
  check: [
    { q: "What does a cluster of many particles mean?", right: "The filter believes the state is probably there", wrong: ["The sensor is reading the same value twice", "The robot has moved very little lately", "The weights have been set to zero there"], why: "The density of particles stands for probability." },
    { q: "Which belief can particles hold that a single Kalman bump cannot?", right: "Two separate places that are both likely", wrong: ["One place with a small doubt", "One place with a large doubt", "A mean with an unknown value"], why: "A Gaussian has one peak. A crowd can have several." },
    { q: "Why do particle filters struggle with many state variables?", right: "The number of particles needed grows very fast", wrong: ["The resampling step stops working in two dimensions", "Likelihoods cannot be multiplied together", "Motion noise can only be added to one variable"], why: "Covering a larger space equally well needs many more points." },
  ],
} satisfies LessonQuiz;
