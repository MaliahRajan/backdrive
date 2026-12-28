import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A weight is 1.5, its slope is 2 and the learning rate is 0.25. What is it after one step?", right: "1", wrong: ["2", "-0.5", "1.25"], why: "1.5 - 0.25 × 2 = 1. The step goes against the slope." },
    { q: "1,000 examples are used in batches of 100 for 3 epochs. How many update steps are there?", right: "30", wrong: ["3", "100", "3,000"], why: "One epoch is 1,000 / 100 = 10 steps, and there are 3 epochs." },
    { q: "Which result is the clearest sign of overfitting?", right: "99% right on training data and 65% on held-out data", wrong: ["55% right on both", "95% right on training data and 94% on held-out data", "A loss that falls on both sets of data"], why: "A large gap between data it has trained on and data it has not is the sign." },
  ],
  check: [
    { q: "What does backpropagation compute?", right: "The slope of the loss for every weight and bias term", wrong: ["The best learning rate", "The number of layers the network needs", "Labels for the examples"], why: "It passes backwards through the stages, multiplying rates; a separate update then uses the slopes." },
    { q: "Why does the PyTorch loop call zero_grad on each step?", right: "New slopes are added to the ones already stored", wrong: ["It resets the weights to zero", "It sets the loss to zero", "It turns the backward pass off"], why: "Without clearing, each update would use the sum of all earlier slopes." },
    { q: "What is a validation set for?", right: "Choosing between settings without touching the test set", wrong: ["Adding more examples to each training step", "Measuring the speed of the processor", "Storing the weights after training"], why: "Choosing with the test set would make its score optimistic." },
  ],
} satisfies LessonQuiz;
