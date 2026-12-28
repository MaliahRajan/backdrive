import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A neuron has weights 2 and -1, bias term 0.5 and uses ReLU. What does it put out for the inputs 1 and 4?", right: "0", wrong: ["-1.5", "1.5", "2.5"], why: "The sum is 2 × 1 - 1 × 4 + 0.5 = -1.5, and ReLU turns a negative sum into 0." },
    { q: "A layer reads 10 numbers and has 3 neurons. What is the shape of its weight matrix W in W @ x + b?", right: "(3, 10)", wrong: ["(10, 3)", "(3, 3)", "(10, 10)"], why: "One row for each neuron and one column for each input." },
    { q: "Softmax is applied to the scores 5, 5 and 5. What are the shares?", right: "One third each", wrong: ["5, 5 and 5", "All of them 1", "1, 0 and 0"], why: "Equal scores get equal shares, and the three shares add to 1." },
  ],
  check: [
    { q: "What happens to a stack of layers that have no activation function?", right: "It can do no more than a single layer", wrong: ["It runs out of numbers to choose", "It can only output positive numbers", "It becomes a softmax"], why: "Matrix after matrix multiplies out to one matrix, plus one list of bias terms." },
    { q: "What is the forward pass?", right: "Working from the inputs through the layers to the outputs", wrong: ["Choosing better weights from the errors", "Copying the weights to the robot", "Sorting the training examples"], why: "It is the calculation a finished network runs each time it is used." },
    { q: "A two-class network gives 'cup' a share of 0.99 for a picture of a shoe. What does this show?", right: "The shares are spread over the known classes, so a high one is no guarantee", wrong: ["The softmax was calculated wrongly", "The shoe is almost certainly a cup", "The network has too few layers to run"], why: "Softmax always shares out 1 among the classes the network has; it has no share for 'something else' unless such a class exists." },
  ],
} satisfies LessonQuiz;
