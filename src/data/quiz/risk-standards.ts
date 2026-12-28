import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Which is written as an event you can judge?", right: "A tool bridges the battery terminals during repair and causes a burn", wrong: ["Battery", "The robot's electronics", "Electricity is dangerous"], why: "An event says who, doing what, and what goes wrong." },
    { q: "On the lesson's scale, severity 3 and likelihood 2 give which score, and is it above the limit of 4?", right: "6, above the limit", wrong: ["5, above the limit", "6, below the limit", "9, above the limit"], why: "3 × 2 = 6, and 6 is more than 4." },
    { q: "Which measure comes first in the hierarchy of controls when it is possible?", right: "Removing the hazard", wrong: ["A warning sign", "Training the user", "Wearing safety glasses"], why: "Elimination is at the top; signs, training and protective equipment come lower." },
  ],
  check: [
    { q: "Why look at repair and setup as well as normal work?", right: "Hands are then close and guards or covers may be off", wrong: ["Robots move faster during repair", "Standards apply only to repair", "Normal work has no hazards"], why: "Non-routine tasks bring people into places they normally are not." },
    { q: "Two hazards both score 4: one is 4 × 1, one is 1 × 4. What should you take from this?", right: "The product hides how different they are, so look at severe ones separately", wrong: ["They are the same risk in every way", "The severe one can be ignored", "The likely one has no risk"], why: "A rare fire and a frequent bump are not alike." },
    { q: "Your register has every score at 4 or less. What does that show?", right: "That by your own judgement the listed hazards are reduced, not that the robot meets a standard", wrong: ["The robot complies with ISO 10218", "The robot cannot hurt anyone", "No further assessment is ever needed"], why: "Scores and scale are your own, and changes reopen the question." },
  ],
} satisfies LessonQuiz;
