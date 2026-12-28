import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "def area(width, height): return width * height. What is area(3, area(1, 2))?", right: "6", wrong: ["5", "9", "It is an error, because a call cannot be an argument"], why: "The inner call returns 2 first, and then area(3, 2) returns 6." },
    { q: "d = {\"left\": 4, \"right\": 7}. Which line gives 7?", right: "d[\"right\"]", wrong: ["d[1]", "d[\"left\"]", "d[7]"], why: "A dictionary is looked up by key. There is no key 1 or 7, and the key \"left\" holds 4." },
    { q: "A file tools.py ends with: if __name__ == \"__main__\": print(\"test\"). Another program says import tools. Is test printed by that import?", right: "No, because the file was imported rather than run", wrong: ["Yes, every line of an imported file is printed", "Yes, once for each function in the file", "No, because import never runs any line of the file"], why: "Import does run the file, but __name__ is then \"tools\", so the block is skipped." },
  ],
  check: [
    { q: "def twice(x): print(x * 2). After y = twice(4), what does y hold?", right: "None", wrong: ["8", "4", "The text \"8\""], why: "The function prints 8 but has no return, so the call gives None." },
    { q: "readings = [5, 6, 7]. What is readings[1]?", right: "6", wrong: ["5", "7", "An IndexError"], why: "Indexes start at 0, so index 1 is the second item." },
    { q: "Which holds a value you can look up by a name such as \"limit_cm\"?", right: "A dictionary", wrong: ["A list", "A tuple", "A float"], why: "Lists and tuples are indexed by position. A float is a single number." },
  ],
} satisfies LessonQuiz;
