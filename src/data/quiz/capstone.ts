import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Three steps each succeed 80 times in 100, independently. About how often does all three succeed?", right: "About 51 in 100", wrong: ["80 in 100", "240 in 100", "About 20 in 100"], why: "0.8 × 0.8 × 0.8 = 0.512." },
    { q: "The detector threshold is raised. What is the likely trade?", right: "Fewer wrong objects, but more cases where nothing is accepted", wrong: ["More wrong objects and more detections", "A better gripper", "Less drift on the way home"], why: "A fussier rule rejects the decoy and some real blocks." },
    { q: "A team tunes on 20 runs and reports the score from those same runs. What is wrong?", right: "The settings were fitted to those runs, so the score is flattering", wrong: ["Twenty runs is always enough", "Scores cannot come from simulation", "Nothing is wrong"], why: "Judge on runs that played no part in the choosing." },
  ],
  check: [
    { q: "Which outcome is the most dangerous to leave uncounted?", right: "Reported done but wrong", wrong: ["Gave up and said so", "Took a few seconds longer", "Looked twice before seeing it"], why: "Nobody acts on a failure that they are told is a success." },
    { q: "What does the toy simulation test well?", right: "The order of steps and what happens when one fails", wrong: ["Friction between gripper and block", "The strength of the motors", "How the camera copes with glare"], why: "It has no physics and no images." },
    { q: "Why give retries a limit?", right: "So the robot stops and reports instead of trying for ever", wrong: ["Because each retry doubles the threshold", "Because Python allows only three", "So that it reports success sooner"], why: "An honest give up is better than an endless loop." },
  ],
} satisfies LessonQuiz;
