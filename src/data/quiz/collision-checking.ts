import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Two circles have radii 10 and 15 and their centres are 24 apart. What is the result?", right: "They overlap", wrong: ["They are apart with a gap of 1", "They just touch", "One lies wholly inside the other"], why: "The radii add to 25, which is more than 24. One inside the other would need centres at most 5 apart." },
    { q: "Box A spans x 0 to 10 and y 0 to 10. Box B spans x 8 to 20 and y 12 to 30. Do they overlap?", right: "No, because their y ranges do not overlap", wrong: ["Yes, because their x ranges overlap", "Yes, because B starts before A ends", "No, because their x ranges do not overlap"], why: "Contact needs overlap on both axes; y 0 to 10 and 12 to 30 are apart." },
    { q: "Poses are tested 6 cm apart on a straight drive with no turning. What padding guarantees that no contact is missed?", right: "3 cm", wrong: ["1 cm", "No padding, as 6 cm is small", "2 cm"], why: "No point of the drive is more than half a step, 3 cm, from a tested pose." },
  ],
  check: [
    { q: "What must a bounding shape do?", right: "Cover the whole object", wrong: ["Have the same area as the object", "Lie entirely inside the object", "Be a circle"], why: "Only then does a clear result for the shape mean the object is clear." },
    { q: "What is the broad phase for?", right: "Discarding pairs that cannot touch, cheaply", wrong: ["Finding the exact point of contact", "Padding the robot between poses", "Planning a route round obstacles"], why: "The exact test then runs only on the pairs that remain." },
    { q: "A padded check reports a hit. What can you conclude?", right: "The drive may or may not really hit", wrong: ["The drive certainly hits", "The drive certainly misses", "The padding was too small"], why: "Padding guarantees that clear results are right, at the price of some false alarms." },
  ],
} satisfies LessonQuiz;
