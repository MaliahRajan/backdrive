import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A recording meant for 30 rows a second only managed 20. Times are worked out from the row number. What happens?", right: "The stamped times make the movement look faster than it was", wrong: ["The stamped times make the movement look slower than it was", "The stamps stay correct, since they come from the clock", "Every third row is left blank"], why: "Row 30 is stamped 1 s although it happened at 1.5 s." },
    { q: "Pictures are stamped on arrival, 100 ms late. Which change removes most of the pairing error?", right: "Stamp each picture with the time it was taken", wrong: ["Read the joints five times as often", "Store the video with less compression", "Record longer episodes"], why: "The error comes from the wrong time on the picture, which faster sensors cannot repair." },
    { q: "How should you hold data out to test an imitation policy?", right: "Keep whole episodes out of training", wrong: ["Keep random rows out of training", "Keep the last row of every episode out", "Test on the training episodes in a new order"], why: "Neighbouring rows are nearly identical, so they leak." },
  ],
  check: [
    { q: "In a LeRobot dataset, where do the camera pictures go?", right: "Into video files", wrong: ["Into the same columns as the joint angles, as text", "Into the metadata file", "Nowhere; only joint angles are kept"], why: "Numbers go into Parquet tables and pictures into MP4." },
    { q: "Why must the training mean and standard deviation be kept with the model?", right: "New inputs must be scaled the same way as in training", wrong: ["They record how long training took", "They let the camera run faster", "They replace the need for test data"], why: "The network only understands numbers on the scale it learned." },
    { q: "A joint reads exactly the same value through one whole episode in which the arm clearly moved. What is the likely cause?", right: "A sensor or its connection failed", wrong: ["The episodes were split by episode", "The camera was too slow", "The learning rate was too high"], why: "A moving joint's reading must change." },
  ],
} satisfies LessonQuiz;
