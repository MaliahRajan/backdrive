import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "P = [4, 0; 0, 1], F = [1, 1; 0, 1] and there is no process noise. What is F P Fᵀ?", right: "[5, 1; 1, 1]", wrong: ["[4, 0; 0, 1]", "[5, 0; 0, 1]", "[4, 1; 1, 1]"], why: "The position variance is 4 + 1 from the speed doubt, and the covariance becomes 1 × 1 = 1. The speed variance stays 1." },
    { q: "P = [8, 2; 2, 4], H = [1, 0] and R = 8. What is the gain K?", right: "(0.5, 0.125)", wrong: ["(1, 0.25)", "(0.5, 0.25)", "(0.5, 0)"], why: "S = 8 + 8 = 16, and K is the first column of P divided by S: 8/16 and 2/16." },
    { q: "The sensor measures speed only, and the state is position and speed. What happens to the position variance as readings arrive?", right: "It keeps growing", wrong: ["It settles to the sensor variance", "It falls to zero", "It stays at its first value"], why: "Speed readings never say where the robot started, and each step adds more doubt to the summed position." },
  ],
  check: [
    { q: "In the filter for position and speed, why can a position reading change the speed estimate?", right: "P holds a covariance linking the two errors", wrong: ["H contains the time step", "R is larger than P", "The sensor secretly measures speed"], why: "The speed gain is that covariance divided by S. With zero covariance the gain for speed would be zero." },
    { q: "Which matrix says what the sensor should read in a given state?", right: "H", wrong: ["F", "Q", "K"], why: "H turns a state into an expected reading. F moves the state in time." },
    { q: "A robot brakes and the filter keeps reporting motion. Which change helps most when the braking is commanded by your own program?", right: "Include the command in the prediction step", wrong: ["Make Q zero", "Make R much larger", "Start P at zero"], why: "A known input belongs in the prediction. Zero Q or a larger R would make the filter even slower to react." },
  ],
} satisfies LessonQuiz;
