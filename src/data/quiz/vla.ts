import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "What does the robot gain when word knowledge is borrowed from text and pictures?", right: "It can apply skills it has to things named in new ways", wrong: ["It learns new movements from the words alone", "It no longer needs a camera", "It needs no robot data at all"], why: "The movements still come from robot data." },
    { q: "A range of 40 cm is cut into 256 bins and the middle of a bin is sent. What is the worst rounding error, about?", right: "0.08 cm", wrong: ["0.16 cm", "0.63 cm", "20 cm"], why: "A bin is 40 / 256 = 0.156 cm wide, and the error is at most half of that." },
    { q: "A model takes 2 s to produce 10 actions for a robot that runs 10 actions a second. What happens if each run starts when the previous chunk starts?", right: "The robot runs out of actions and has to wait", wrong: ["The actions play twice as fast", "Nothing, because chunks remove all delay", "The model needs fewer words"], why: "The chunk lasts 1 s and the next one takes 2 s." },
  ],
  check: [
    { q: "Which three things are typically put into a VLA?", right: "Camera pictures, an instruction and joint positions", wrong: ["Motor currents, a map and a reward", "A reward, a value table and words", "Only the instruction"], why: "Those are the inputs described in this lesson." },
    { q: "In a model like π0, what does the action expert do?", right: "Produces the action numbers, guided by what the vision-language model read", wrong: ["Gives the robot a reward", "Records the demonstrations", "Replaces the cameras"], why: "It is a second network that generates actions by flow matching." },
    { q: "Why does FAST rewrite a chunk as cosine waves before making tokens?", right: "A smooth movement then needs only a few numbers", wrong: ["Robots can only move in waves", "It removes the need for an instruction", "It makes every bin wider"], why: "Most amounts round to zero." },
  ],
} satisfies LessonQuiz;
