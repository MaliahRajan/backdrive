import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Which pixel is image[2, 7]?", right: "Row 2, column 7", wrong: ["Row 7, column 2", "Two across and seven down", "Both channel 2 and channel 7"], why: "The row comes first, counting down from 0, then the column." },
    { q: "In OpenCV, a pure red pixel is stored as…", right: "(0, 0, 255)", wrong: ["(255, 0, 0)", "(0, 255, 0)", "(255, 255, 255)"], why: "The order is blue, green, red." },
    { q: "A uint8 pixel is 250 and you add 10 with plain NumPy uint8 arithmetic. What is the result?", right: "4", wrong: ["255", "260", "0"], why: "260 does not fit in 8 bits, so it wraps round: 260 − 256 = 4." },
  ],
  check: [
    { q: "What is the shape of a colour image 320 pixels wide and 240 tall?", right: "(240, 320, 3)", wrong: ["(320, 240, 3)", "(3, 320, 240)", "(240, 320)"], why: "Rows (the height), then columns (the width), then the three channels." },
    { q: "Why can detail lost to clipping not be restored later?", right: "Different brightnesses were all recorded as the same number", wrong: ["Software cannot subtract from 255", "The file is compressed", "The blue channel is stored first"], why: "Once they are equal, nothing says which was brighter." },
    { q: "Noise is independent between shots of a still scene. How many shots must be averaged to halve it?", right: "Four", wrong: ["Two", "Eight", "Sixteen"], why: "The error falls with the square root of the number of shots." },
  ],
} satisfies LessonQuiz;
