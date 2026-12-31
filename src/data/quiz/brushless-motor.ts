import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A motor has 14 pole pairs. The shaft turns once. How many electrical turns is that?", right: "14", wrong: ["1", "7", "28"], why: "Electrical angle is pole pairs times shaft angle." },
    { q: "The Hall sensors of a six-step driver read 111. What should it do?", right: "Treat it as a fault and switch the motor off", wrong: ["Switch all three high sides on", "Use the last state for ever", "Read it as state A+ B−"], why: "Healthy sensors never show 111 or 000." },
    { q: "Using Kt ≈ 9.55 / Kv, which of two motors gives more torque per amp?", right: "The one with the lower Kv", wrong: ["The one with the higher Kv", "Both give the same", "Kv says nothing about torque"], why: "Kt is 9.55 divided by Kv, so a smaller Kv gives a larger Kt." },
  ],
  check: [
    { q: "What does the job of the brushes in a brushless motor?", right: "Electronic switches that follow the rotor angle", wrong: ["A second set of magnets", "Springs inside the rotor", "Nothing: the coils need no switching"], why: "The current in the still coils has to move on as the rotor turns." },
    { q: "The coil field points exactly along the rotor magnet. How much torque is there?", right: "None, although current still makes heat", wrong: ["The most possible", "Half the most", "The most, but backwards"], why: "Like a compass needle already pointing north, the magnet feels no twist." },
    { q: "What does FOC do that six-step does not?", right: "It aims the field smoothly at any angle", wrong: ["It removes the need to know the rotor angle", "It raises the motor's Kv", "It lets the motor run without switches"], why: "Six-step can only choose among six directions." },
  ],
} satisfies LessonQuiz;
