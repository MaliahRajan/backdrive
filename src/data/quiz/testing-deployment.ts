import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A rule is: slow down when the distance is below 50 cm. Which input is most likely to expose a mistake between < and <=?", right: "Exactly 50 cm", wrong: ["0 cm", "500 cm", "25 cm"], why: "The two comparisons differ only when the value equals the limit." },
    { q: "Which fault can a unit test of the decision function not find?", right: "A motor plugged in the wrong way round", wrong: ["A wrong result for a distance of zero", "A speed above the stated limit", "A comparison written the wrong way round"], why: "The others are inside the function. A plug is in the hardware, which the test never touches." },
    { q: "Why keep the old release on the robot?", right: "So that you can go back without rebuilding or remembering anything", wrong: ["So that both versions drive the motors together", "So that the tests run faster", "So that the new version cannot fail"], why: "A kept release is a known working program, ready to start." },
  ],
  check: [
    { q: "What is an integration test?", right: "A check that several parts work together", wrong: ["A check of one function alone", "A measurement of the battery", "The act of copying a program to the robot"], why: "Unit tests look at one piece; integration tests look at the joins." },
    { q: "All tests pass. What do you know?", right: "The cases that were tested behaved as expected", wrong: ["The program has no faults", "The robot will behave the same as the laptop", "No rollback plan is needed"], why: "A test says nothing about inputs, settings or hardware it never tried." },
    { q: "What is a Git tag used for in a release?", right: "To give one commit a name that says which version it is", wrong: ["To copy the program onto the robot", "To run the unit tests", "To delete older commits"], why: "The name lets you find exactly the code that was built." },
  ],
} satisfies LessonQuiz;
