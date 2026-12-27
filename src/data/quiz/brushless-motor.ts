import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A motor has 14 pole pairs. The shaft turns once. How many electrical turns is that?", right: "14", wrong: ["1", "7", "28"], why: "Electrical angle is mechanical angle times the number of pole pairs." },
    { q: "The Hall sensors of a six-step drive read 111. What should the controller do?", right: "Treat it as a fault and switch the motor off", wrong: ["Switch all three high sides on", "Use the last state for ever", "Read it as state A+ B-"], why: "With sensors 120 electrical degrees apart, 111 and 000 cannot occur in a healthy set." },
    { q: "Two versions of one motor, wound differently: Kv 100 and Kv 200, same amount of copper. For the same holding torque, the Kv 200 one needs:", right: "Twice the current and about the same heat", wrong: ["Half the current and half the heat", "Twice the current and four times the heat", "The same current and twice the heat"], why: "Kt halves, so current doubles, but resistance falls to a quarter and I²R stays put." },
    { q: "An FOC drive believes the rotor is 90 electrical degrees ahead of where it really is. What torque does it get?", right: "Almost none, though current still flows", wrong: ["Full torque", "Half torque", "Full torque backwards"], why: "Torque follows the cosine of the angle error, and cos 90° is zero." },
  ],
  check: [
    { q: "What does the job of the brushes in a brushless motor?", right: "Electronic switches driven by knowledge of the rotor angle", wrong: ["A second set of magnets", "Springs in the rotor", "Nothing: the coils need no switching"], why: "The current in the fixed coils still has to move as the rotor turns." },
    { q: "Why can a sensorless six-step drive not read the rotor angle at standstill from back-EMF?", right: "A magnet that is not moving produces no back-EMF", wrong: ["Back-EMF only exists in brushed motors", "The switches short all three phases", "Back-EMF is too large at rest"], why: "Back-EMF is proportional to speed." },
    { q: "What is the main thing FOC does that six-step does not?", right: "It steers the field smoothly to stay 90 electrical degrees ahead of the magnet", wrong: ["It removes the need to know the rotor angle", "It raises the motor's Kv", "It lets the motor run without switches"], why: "Six-step can only choose among six directions." },
  ],
} satisfies LessonQuiz;
