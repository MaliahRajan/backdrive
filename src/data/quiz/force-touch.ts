import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A load cell reads 1000 counts empty and 5000 counts with 2 kg. What mass gives 3000 counts?", right: "1 kg", wrong: ["1.2 kg", "3 kg", "0.6 kg"], why: "The 2 kg adds 4000 counts. This load adds 2000, which is half. The answer 1.2 kg forgets the tare." },
    { q: "With the threshold left where it is, what does averaging more readings mainly cost?", right: "Delay in noticing the touch", wrong: ["A larger noise", "A larger bias", "A lower force range"], why: "The average follows a sudden change only gradually, so it takes longer to pass the same threshold." },
    { q: "A joint needs 0.04 N·m of extra torque from current at a contact 0.20 m from the joint. What force is that?", right: "0.2 N", wrong: ["0.008 N", "5 N", "0.24 N"], why: "Force is torque divided by lever arm: 0.04 / 0.20 = 0.2." },
  ],
  check: [
    { q: "What changes in a strain gauge when its backing is stretched?", right: "Its electrical resistance", wrong: ["The supply voltage", "Its mass", "The torque constant"], why: "The foil becomes longer and thinner, so it resists more." },
    { q: "Why is a strain gauge usually wired in a Wheatstone bridge?", right: "So that the small change shows up without the large resting voltage", wrong: ["So that the gauge needs no supply", "So that the reading is already in newtons", "So that noise disappears completely"], why: "The bridge output is the difference of two dividers, which is zero at rest." },
    { q: "Why is motor current a poor sign of a very light touch?", right: "Uncertain friction needs as much current as the touch or more", wrong: ["Current does not change when a motor pushes", "Torque is unrelated to current", "A light touch produces no force"], why: "The effect of the touch is hidden inside the doubt about friction." },
  ],
} satisfies LessonQuiz;
