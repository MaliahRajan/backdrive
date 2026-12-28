import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A point moves from 1 m to 4 m away, keeping the same X. What happens to its distance from the principal point in the picture?", right: "It becomes a quarter", wrong: ["It halves", "It stays the same", "It becomes four times as large"], why: "The distance is f X / Z, and Z is four times as large." },
    { q: "A picture is resized from 640 by 480 to 320 by 240. What happens to fx and cx?", right: "Both halve", wrong: ["Neither changes", "Only cx halves", "Both double"], why: "They are measured in pixels, and each pixel now covers twice as much of the view." },
    { q: "What does one pixel tell you about where a point is?", right: "The direction from the camera, but not the distance", wrong: ["The full 3D position", "The distance, but not the direction", "Nothing at all"], why: "All points on one ray through the pinhole share a pixel." },
  ],
  check: [
    { q: "With X right, Y down, Z forward, f = 500, centre (320, 240): where does (0, -0.2, 1) land?", right: "(320, 140)", wrong: ["(320, 340)", "(220, 240)", "(420, 240)"], why: "Negative Y is up, so v = 240 - 100." },
    { q: "Why check that Z is positive before using a projected pixel?", right: "The formula also gives pixels for points behind the camera", wrong: ["A negative Z makes NumPy fail", "Pixels cannot be fractions", "The focal length would change sign"], why: "Changing the sign of X, Y and Z together leaves the pixel unchanged." },
    { q: "Which belongs to the extrinsic parameters?", right: "Where the camera is mounted and which way it points", wrong: ["The focal length", "The principal point", "The number of pixels"], why: "Extrinsics relate the camera frame to another frame; the others are properties of the camera itself." },
  ],
} satisfies LessonQuiz;
