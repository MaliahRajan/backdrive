import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Two 4 by 4 boxes share an area of 2 by 4. What is their IoU?", right: "One third", wrong: ["One half", "One quarter", "Two thirds"], why: "Shared 8, union 16 + 16 - 8 = 24, so 8 / 24." },
    { q: "Why are pictures of square blocks included among the training patches?", right: "So the network learns that a bright thing is not enough to be a ball", wrong: ["So that it can report blocks as balls", "To make the pictures larger", "Because softmax needs three classes"], why: "Examples labelled 0 show what must be rejected, including the things most like a ball." },
    { q: "A detector has 9 hits, 1 extra box and 3 missed objects. What is its precision?", right: "0.9", wrong: ["0.75", "0.69", "0.1"], why: "Precision is hits divided by all boxes reported, 9 / 10. Recall is 9 / 12." },
  ],
  check: [
    { q: "What does non-maximum suppression do?", right: "Drops boxes that overlap a higher scoring box too much", wrong: ["Raises the scores of the best boxes", "Trains the network on its mistakes", "Removes every box below a score of 0.5"], why: "It tidies repeated finds. The score threshold is a separate step." },
    { q: "A detector trained only in bright light misses balls in the evening. What is the soundest fix?", right: "Add labelled evening pictures to the training data and test on them", wrong: ["Raise the score threshold", "Lower the overlap limit of the suppression step", "Make the boxes larger"], why: "The network was never shown the conditions; the other settings cannot create a find that is not there." },
    { q: "Why does one set of weights slide over the whole picture?", right: "An object looks much the same wherever it is, so it need not be learned once per position", wrong: ["It removes the need for labelled examples", "It guarantees that no box is repeated", "It makes the network work at any lighting"], why: "Sharing weights across positions is the idea of a convolutional layer." },
  ],
} satisfies LessonQuiz;
