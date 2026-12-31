import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "The errors in position and speed have a positive covariance. A position reading is further on than expected. What happens to the speed estimate?", right: "It goes up", wrong: ["It goes down", "It stays the same", "It is reset to zero"], why: "The link says that a robot further on than expected is probably also going faster." },
    { q: "The variance of the predicted position is 8 and of the reading 8. The reading is 4 cm further on. How far does the position estimate move?", right: "2 cm", wrong: ["0 cm", "4 cm", "8 cm"], why: "The gain is your doubt over the total doubt, 8 / 16, so half of the surprise is taken." },
    { q: "The sensor measures speed only, and the state is position and speed. What happens to the position variance as readings arrive?", right: "It keeps growing", wrong: ["It settles to the sensor variance", "It falls to zero", "It stays at its first value"], why: "Speed readings never say where the robot started, and each step adds more doubt to the summed position." },
  ],
  check: [
    { q: "In the filter for position and speed, why can a position reading change the speed estimate?", right: "P holds a covariance linking the two errors", wrong: ["H contains the time step", "R is larger than P", "The sensor secretly measures speed"], why: "The speed gain is that covariance divided by S. With zero covariance the gain for speed would be zero." },
    { q: "Which matrix says what the sensor should read in a given state?", right: "H", wrong: ["F", "Q", "K"], why: "H turns a state into an expected reading. F moves the state in time." },
    { q: "A robot brakes and the filter keeps reporting motion. Which change helps most when the braking is commanded by your own program?", right: "Include the command in the prediction step", wrong: ["Make Q zero", "Make R much larger", "Start P at zero"], why: "A known input belongs in the prediction. Zero Q or a larger R would make the filter even slower to react." },
  ],
} satisfies LessonQuiz;
