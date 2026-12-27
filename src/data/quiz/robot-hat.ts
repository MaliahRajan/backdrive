import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Why not power a servo from one of the computer's general-purpose (GPIO) pins?", right: "A pin can supply only a tiny current", wrong: ["The pin voltage is too high", "GPIO pins can only read", "Servos do not use power"], why: "Motors need far more current than a logic pin can give. Power comes from the supply; the pins carry signals." },
    { q: "Which link carries the audio samples themselves?", right: "I²S", wrong: ["I²C", "The servo serial bus", "The Qwiic socket"], why: "I²C sets up the codec; I²S streams the sound." },
    { q: "A 2-cell battery gives 7.4 V. The board accepts it. Should XL330 servos run from it directly?", right: "No: they are rated up to 6 V", wrong: ["Yes: the board accepts it", "Yes: servos ignore voltage", "Only if I²C is connected"], why: "Check the supply against every part it reaches." },
  ],
  check: [
    { q: "What does an IMU measure?", right: "Acceleration and rotation", wrong: ["Battery charge", "Distance to a wall", "Motor current"], why: "That is what lets a robot know which way is down." },
    { q: "How does the computer pick one servo on a shared bus?", right: "By the servo's ID in the message", wrong: ["By which cable it is on", "By switching its power", "Servos take turns automatically"], why: "Every servo hears everything and answers only to its own ID." },
    { q: "What should you test first on a new board?", right: "Power", wrong: ["Audio", "Walking", "The camera"], why: "Everything else depends on it, and a power fault can damage parts." },
  ],
} satisfies LessonQuiz;
