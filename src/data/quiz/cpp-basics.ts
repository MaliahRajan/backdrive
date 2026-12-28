import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "int a = 9; int b = 4; What does a / b give?", right: "2", wrong: ["2.25", "3", "A compile error"], why: "Both are int, so the fraction of 2.25 is thrown away." },
    { q: "main.cpp includes motor.h and calls a function defined in motor.cpp. Which files do you name to g++?", right: "main.cpp and motor.cpp", wrong: ["main.cpp only", "main.cpp and motor.h only", "motor.h only"], why: "The header is brought in by #include; the definitions are in motor.cpp, which must be compiled too." },
    { q: "Which parameter lets a function change the caller's double?", right: "double& x", wrong: ["double x", "const double& x", "const double x"], why: "Only a reference without const is the caller's variable and may be written to." },
    { q: "Which fault would a C++ compiler refuse to build?", right: "Using a name that was never declared", wrong: ["A stopping limit of 3 where 30 was meant", "Adding where the formula should subtract", "Changing a copy when the original was meant"], why: "An unknown name is not legal C++. The others are legal and merely wrong." },
  ],
  check: [
    { q: "You edit a .cpp file and run the program again without compiling. What runs?", right: "The program built from the old text", wrong: ["The new text, line by line", "Nothing: the old program is deleted on save", "A mixture of old and new lines"], why: "The program file only changes when you compile." },
    { q: "What does a header file normally hold?", right: "Declarations that other files need", wrong: ["The finished machine code", "The output of the program", "The compiler itself"], why: "It tells other files what exists and with which types." },
    { q: "Why pass a large collection of readings as a const reference?", right: "No copy is made and the function cannot change it", wrong: ["The function gets a private copy it may change", "It makes the values whole numbers", "It lets the function change the caller's collection"], why: "A reference avoids copying, and const forbids writing through it." },
  ],
} satisfies LessonQuiz;
