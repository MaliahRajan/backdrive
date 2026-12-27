import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "An encoder has 100 pulses per revolution and is decoded x4. The count moves from 0 to 150. How far has the shaft turned?", right: "135°", wrong: ["540°", "150°", "37.5°"], why: "CPR is 4 × 100 = 400, and 150 / 400 × 360° = 135°." },
    { q: "A 2000 CPR encoder turns at 3 revolutions per second. What must a polling decoder do to keep up?", right: "Read well over 6000 times a second", wrong: ["Read 3 times a second", "Read about 2000 times a second", "Read exactly 1500 times a second, a quarter of the edges"], why: "Edges arrive at 3 × 2000 = 6000 per second, and each must be seen, with margin." },
    { q: "With 4096 CPR and a 2 ms window, what is the smallest speed step from counting?", right: "About 0.77 rad/s", wrong: ["About 0.0015 rad/s", "About 0.088 rad/s", "About 3.14 rad/s"], why: "2π / (4096 × 0.002) = 0.767 rad/s: one count in one window." },
    { q: "A 12-bit sensor reads 4090 and then 10. How far did it most likely move?", right: "16 counts forward", wrong: ["4080 counts backward", "4080 counts forward", "10 counts forward"], why: "10 − 4090 = −4080, and adding 4096 gives +16." },
  ],
  check: [
    { q: "What does the second signal of a quadrature encoder add?", right: "Direction, and more edges to count", wrong: ["The absolute position", "A higher supply voltage", "A measurement of torque"], why: "Which signal changes first shows the direction; counting both gives more counts per cycle." },
    { q: "Your decoder reports no errors. Does that prove no counts were lost?", right: "No: moving three places between readings looks like one place back", wrong: ["Yes, every lost count raises an error", "Yes, if the encoder is optical", "No, because incremental encoders always drift"], why: "Only a two-place jump is detectable." },
    { q: "A robot must know its joint angles immediately at power-on without moving. What should it use?", right: "Absolute sensors on the joints, with stored zero offsets", wrong: ["Incremental encoders with x4 decoding", "A faster control loop", "An index pulse with no movement"], why: "Incremental counts and index pulses need movement before they mean anything." },
  ],
} satisfies LessonQuiz;
