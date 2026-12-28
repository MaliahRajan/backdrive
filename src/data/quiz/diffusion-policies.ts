import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "In training a diffusion policy as described here, what is the network's wanted output?", right: "The noise that was mixed into the demonstrated action", wrong: ["The noise schedule", "A score from the environment", "The success rate"], why: "We draw the noise ourselves, so the right answer is known for every example." },
    { q: "Demonstrations are split evenly between -1 and +1. You denoise from pure noise in one step. What action do you get?", right: "About 0", wrong: ["About +1 every time", "About -1 or +1 at random", "A value far above 1"], why: "At the highest level the best guess is the average of all demonstrations." },
    { q: "Why denoise a whole chunk together rather than each move separately?", right: "The moves then agree on the same way of doing the task", wrong: ["It removes the need for demonstrations", "It makes each denoising step unnecessary", "It lets the robot ignore the camera"], why: "Separate moves can each pick a different side." },
  ],
  check: [
    { q: "The share of the clean action left is 0.25, the clean action is 1 and the noise is 0. What is the noisy value?", right: "0.5", wrong: ["0.25", "0.75", "1"], why: "The clean part is multiplied by the square root of 0.25." },
    { q: "Going from 100 denoising steps to 10 with the same trained network mainly changes what?", right: "The time one prediction takes, with possibly some loss in quality", wrong: ["The number of demonstrations used", "The number of joints", "Nothing at all, ever"], why: "Each step is a pass of the network." },
    { q: "A policy predicts 16 actions and carries out 8. What is the 8 called in the paper?", right: "The action horizon", wrong: ["The prediction horizon", "The observation horizon", "The noise level"], why: "Those are the actions carried out before predicting again." },
  ],
} satisfies LessonQuiz;
