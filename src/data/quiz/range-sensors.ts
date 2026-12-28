import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Sound travels at 340 m/s. An echo returns after 10 ms. How far away is the target?", right: "1.7 m", wrong: ["3.4 m", "34 m", "17 cm"], why: "340 × 0.01 = 3.4 m there and back, so the target is half of that." },
    { q: "A reading in a ROS range message is plus infinity. What does it mean?", right: "Nothing was detected within the sensor's range", wrong: ["Something is too close to measure", "The sensor is faulty", "A wall is exactly at maximum range"], why: "REP 117 uses plus infinity for nothing in range, minus infinity for too close and nan for a faulty reading." },
    { q: "A scan beam at 90 degrees returns 0.5 m. Where is the point?", right: "0.5 m to the left", wrong: ["0.5 m straight ahead", "0.5 m to the right", "0.5 m behind"], why: "Angles run anticlockwise from straight ahead. cos 90 is 0 and sin 90 is 1." },
  ],
  check: [
    { q: "A program assumes warm air but the air is cold. What happens to ultrasonic readings?", right: "They come out longer than the true distance", wrong: ["They come out shorter than the true distance", "They are unaffected", "They become infinite"], why: "Sound is slower in cold air, so the echo takes longer, and converting that long time with a high speed gives too large a distance." },
    { q: "Why might an ultrasonic sensor miss a smooth wall it faces at a slant?", right: "The sound reflects off in another direction", wrong: ["Sound cannot reflect from smooth surfaces", "The wall is always outside the maximum range", "Sound slows down near walls"], why: "A smooth surface reflects like a mirror, so little or nothing comes back to the sensor." },
    { q: "Which can a flat scanning lidar easily miss?", right: "A table top above the height of its beam", wrong: ["A table leg that crosses its beam", "A matt wall straight ahead at short range", "A box standing on the floor taller than the sensor"], why: "A flat scan only sees things that cross its one level slice." },
  ],
} satisfies LessonQuiz;
