import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Where in the picture does radial distortion move points the most?", right: "Far from the centre, towards the corners", wrong: ["At the principal point", "Equally everywhere", "Only along the bottom row"], why: "The shift grows much faster than the distance from the centre." },
    { q: "Which change to a set of calibration photographs helps most to pin down the focal length?", right: "Tilting the board at different angles", wrong: ["Taking more pictures from exactly the same pose", "Keeping the board flat on to the camera", "Using only the middle of the picture"], why: "Tilt makes near and far parts of the board differ, which separates focal length from distance." },
    { q: "After undistorting with a new camera matrix, which matrix describes the corrected picture?", right: "The new one", wrong: ["The original one", "Neither, a corrected picture has no camera matrix", "The identity matrix"], why: "The corrected picture was made with the new focal lengths and principal point." },
  ],
  check: [
    { q: "What does the reprojection error measure?", right: "How far the fitted model's predicted points are from the found points", wrong: ["How far the focal length is from its true value", "The depth of the board", "The brightness noise in the photographs"], why: "It compares predictions with detections in the pictures used; the true parameters are unknown." },
    { q: "A board has 10 by 7 squares. How many inner corners has it?", right: "9 by 6", wrong: ["10 by 7", "11 by 8", "8 by 5"], why: "Inner corners lie between squares, one fewer each way." },
    { q: "The square size was entered as 1 instead of 30 mm. What is affected?", right: "The units of the board distances, but not the focal length in pixels", wrong: ["The focal length becomes 30 times too small", "The distortion coefficients become wrong", "No corners are found"], why: "The pictures cannot tell a small near board from a large far one, so only the poses change scale." },
  ],
} satisfies LessonQuiz;
