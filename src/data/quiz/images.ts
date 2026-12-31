import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Which pixel is image[2, 7]?", right: "Row 2, column 7", wrong: ["Row 7, column 2", "Two across and seven down", "Both channel 2 and channel 7"], why: "The row comes first, counting down from 0, then the column." },
    { q: "In OpenCV, a pure red pixel is stored as…", right: "(0, 0, 255)", wrong: ["(255, 0, 0)", "(0, 255, 0)", "(255, 255, 255)"], why: "The order is blue, green, red." },
    { q: "A longer exposure makes parts of a picture hit 255. What happens to their detail?", right: "It is lost, because different brightnesses were all recorded as 255", wrong: ["It can be restored by subtracting from every pixel", "It moves into the blue channel", "Nothing, the camera remembers it"], why: "Once the numbers are equal, nothing says which was brighter." },
  ],
  check: [
    { q: "What is the shape of a grey image 320 pixels wide and 240 tall?", right: "(240, 320)", wrong: ["(320, 240)", "(240, 240)", "(320, 320)"], why: "Rows (the height) come first, then columns (the width)." },
    { q: "Which pixels are usually noisiest?", right: "Those in a picture taken in dim light", wrong: ["Those in a brightly lit picture", "Only those on the left edge", "Only the blue ones in daylight"], why: "Noise is strongest in dim light, which is why a lamp helps." },
    { q: "Noise is independent between shots of a still scene. How many shots must be averaged to halve it?", right: "Four", wrong: ["Two", "Eight", "Sixteen"], why: "The error falls with the square root of the number of shots." },
  ],
} satisfies LessonQuiz;
