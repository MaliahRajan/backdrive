import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Where in the picture does radial distortion move points the most?", right: "Far from the centre, towards the corners", wrong: ["At the principal point", "Equally everywhere", "Only along the bottom row"], why: "The shift grows much faster than the distance from the centre." },
    { q: "Which change to a set of calibration photographs helps most to pin down the focal length?", right: "Tilting the board at different angles", wrong: ["Taking more pictures from exactly the same pose", "Keeping the board flat on to the camera", "Using only the middle of the picture"], why: "Tilt makes near and far parts of the board differ, which separates focal length from distance." },
    { q: "Which is a check the calibration fit never saw?", right: "Whether a long straight edge in a new picture comes out straight", wrong: ["The reprojection error of the fit", "The number of photographs used", "The number of inner corners on the board"], why: "A small fitting error only shows that the pictures used are explained." },
  ],
  check: [
    { q: "What does the reprojection error measure?", right: "How far the fitted model's predicted points are from the found points", wrong: ["How far the focal length is from its true value", "The depth of the board", "The brightness noise in the photographs"], why: "It compares predictions with detections in the pictures used; the true parameters are unknown." },
    { q: "A board has 10 by 7 squares. How many inner corners has it?", right: "9 by 6", wrong: ["10 by 7", "11 by 8", "8 by 5"], why: "Inner corners lie between squares, one fewer each way." },
    { q: "You change the focus of a calibrated camera. What now?", right: "Calibrate it again", wrong: ["Nothing, the numbers never change", "Halve the distortion numbers", "Swap fx and fy"], why: "A calibration belongs to one focus and zoom setting." },
  ],
} satisfies LessonQuiz;
