import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A dictionary guarantees that any two markers differ in at least 5 bits. How many wrong bits can be repaired without doubt?", right: "2", wrong: ["1", "4", "5"], why: "The truth must be strictly closer: 2 away, against at least 3 to any other." },
    { q: "A marker's tvec is (-0.04, 0.00, 0.60). Where is its centre, as seen from the camera?", right: "60 cm ahead and 4 cm to the left", wrong: ["4 cm ahead and 60 cm to the left", "60 cm ahead and 4 cm to the right", "60 cm above and 4 cm behind"], why: "Camera x is to the right, so a negative x is left, and z is forward." },
    { q: "The code says the marker is 200 mm wide, but it was printed 160 mm wide. A distance really 1.0 m is reported as what?", right: "1.25 m", wrong: ["0.80 m", "1.04 m", "1.0 m"], why: "Distances scale by believed over real width: 200 / 160 = 1.25." },
  ],
  check: [
    { q: "Why do a marker's bits look different when it is turned a quarter?", right: "So that the detector can tell which corner is which", wrong: ["So that it can be seen in dim light", "So that the camera needs no calibration", "So that the distance can be read from the bits"], why: "The pattern fixes the marker's own top left corner." },
    { q: "When is the tilt of a square marker least trustworthy?", right: "When it is far away and nearly facing the camera", wrong: ["When it is close and strongly slanted", "When it has a low id number", "When the camera has a large picture and it fills much of it"], why: "The nearer and farther sides then differ by less than the corner error." },
    { q: "solvePnPGeneric returns two poses with misfits of 0.20 and 0.22 pixels. What should a careful program do?", right: "Treat the tilt as unknown", wrong: ["Average the two tilts and use that", "Take the first and trust it fully", "Recalibrate the camera before every frame"], why: "The data do not separate the two." },
  ],
} satisfies LessonQuiz;
