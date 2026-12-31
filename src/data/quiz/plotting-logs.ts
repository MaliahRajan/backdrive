import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A CSV file has a header row and then one row every 0.5 s from 0 s to 10 s, both included. How many rows of numbers are there?", right: "21", wrong: ["20", "22", "11"], why: "There are 20 gaps of 0.5 s and one more reading than gaps." },
    { q: "A plot of a drive shows an almost flat line with one very tall spike. What is the likeliest explanation?", right: "One huge value has stretched the scale, squashing the rest", wrong: ["The robot did not move at all", "Matplotlib always draws the first run flat", "The CSV file has no header"], why: "The range must reach the spike, so ordinary changes take up very little height." },
    { q: "The command stays at 20 cm/s but the reading stays at exactly 50 cm for two seconds. Which statement is justified?", right: "Something is wrong: the sensor, the reading code or the movement needs checking", wrong: ["The wall is moving away", "The robot has stopped as planned", "The reading is within range, so all is well"], why: "A robot told to move should see the distance change. The plot alone does not say which part failed." },
    { q: "The threshold is WARNING. Which call produces a visible message?", right: "logging.error", wrong: ["logging.info", "logging.debug", "None of them until a filename is set"], why: "Messages at the threshold and above are shown, and ERROR is above WARNING." },
  ],
  check: [
    { q: "Why record the command as well as the reading?", right: "To tell what the program believed apart from what it did about it", wrong: ["CSV files need at least three columns", "Matplotlib can only plot two lines", "It makes the program run faster"], why: "With both you can see whether a bad action came from a bad reading or a bad decision." },
    { q: "A one-sample spike is missing from your plot of one sample in every eight. What is the likeliest reason?", right: "Its sample was not one of those kept", wrong: ["The slice removes values far from the rest", "Matplotlib smooths spikes away by default", "The CSV file cannot store a zero"], why: "Only samples 0, 8, 16 and so on are drawn." },
    { q: "What should every axis of a plot carry?", right: "The quantity and its unit", wrong: ["The name of the program", "A range that starts at zero", "The number of samples"], why: "Without them a reader cannot tell what the numbers mean. Starting at zero is sometimes helpful but not required." },
  ],
} satisfies LessonQuiz;
