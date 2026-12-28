import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "f = 600 pixels, baseline 0.1 m, disparity 30 pixels. What is the depth?", right: "2 m", wrong: ["0.5 m", "18 m", "1.8 m"], why: "600 x 0.1 / 30 = 2." },
    { q: "Where is block matching most likely to give a confident wrong answer?", right: "On a regular striped surface", wrong: ["On a randomly speckled surface", "On a sharp unique spot", "On a textured poster facing the cameras"], why: "A repeating pattern matches equally well at several shifts." },
    { q: "At 1 m one pixel of disparity is worth 3 cm. Roughly what is it worth at 3 m?", right: "27 cm", wrong: ["9 cm", "3 cm", "6 cm"], why: "The change grows with the square of the depth: 3 x 3 = 9 times." },
  ],
  check: [
    { q: "What does rectification achieve?", right: "Matching points lie on the same row", wrong: ["Both pictures become identical", "Every pixel gets a depth", "The baseline becomes zero"], why: "The search can then run along one row." },
    { q: "Why can a pixel beside a near object have no partner?", right: "The other camera cannot see that spot", wrong: ["Its disparity is negative", "The pixel is too bright to be real", "Block matching only works in the centre"], why: "The object hides it from one viewpoint." },
    { q: "What is a cost of widening the baseline?", right: "More of the scene is seen by only one camera", wrong: ["Far depths become less precise", "The disparity of near things shrinks", "The focal length changes"], why: "The two viewpoints differ more." },
  ],
} satisfies LessonQuiz;
