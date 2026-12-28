import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Three items have equal dot products with the query and values 3, 6 and 12. What is the attention output?", right: "7", wrong: ["3", "12", "21"], why: "Equal scores give equal shares of one third, so the output is the plain average, 7." },
    { q: "There are 50 tokens. How many scores does one head of self-attention work out?", right: "2,500", wrong: ["50", "100", "1,250"], why: "Every token is compared with every token: 50 × 50." },
    { q: "Why is a position mark added to the tokens?", right: "Self-attention by itself takes no account of the order of the tokens", wrong: ["It makes the matrices smaller", "It stops softmax from overflowing", "It hides later tokens from earlier ones"], why: "Without it, shuffling the input just shuffles the output. Hiding later tokens is the job of a mask." },
  ],
  check: [
    { q: "In attention, what are the shares used for?", right: "To average the values", wrong: ["To replace the keys", "To choose the learning rate", "To sort the tokens"], why: "The output is the sum of each value times its share." },
    { q: "Why are the scores divided by the square root of the key size?", right: "To stop large dot products pushing softmax into a nearly all-or-nothing state", wrong: ["To make each row add up to 1", "To remove the need to learn the matrices", "To give tokens a position"], why: "Softmax already makes rows add to 1. The division controls how spread out the shares are at the start." },
    { q: "Two items have identical keys. What can one query do?", right: "Only give them the same share", wrong: ["Pick the first of them", "Pick the one with the larger value", "Give one of them a negative share"], why: "The same key gives the same score, and softmax gives the same share. Values do not affect shares." },
  ],
} satisfies LessonQuiz;
