import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "a = np.array([2, 4, 6]). What is a / 2 + 1?", right: "[2. 3. 4.]", wrong: ["[2 4 6 2 4 6 1]", "[1.33 1.67 2.]", "[1. 2. 3.]"], why: "Each item is halved, giving 1, 2, 3, and then 1 is added to each." },
    { q: "a = np.array([5, 6, 7, 8, 9]). What is a[1:3]?", right: "[6 7]", wrong: ["[5 6 7]", "[6 7 8]", "[5 6]"], why: "The slice starts at index 1 and stops before index 3." },
    { q: "A table has 5 rows and 2 columns. What shape is table.max(axis=1)?", right: "(5,)", wrong: ["(2,)", "(5, 2)", "(1,)"], why: "Axis 1, the 2 columns, is squashed away, leaving one value per row." },
  ],
  check: [
    { q: "Which keeps only the readings under 30?", right: "r[r < 30]", wrong: ["r < 30", "r[30]", "r[:30]"], why: "r < 30 alone is the mask of True and False. Inside the brackets it selects the items." },
    { q: "Which pair of shapes cannot be broadcast together?", right: "(4, 3) and (4,)", wrong: ["(4, 3) and (3,)", "(4, 3) and (4, 1)", "(4, 3) and (1, 3)"], why: "Comparing from the right, 3 and 4 differ and neither is 1." },
    { q: "readings = np.array([0, 50, 40]). The zero is a dropout. Which gives the closest real distance?", right: "readings[readings > 0].min()", wrong: ["readings.min()", "readings.mean()", "readings[0]"], why: "The mask removes the dropout before the minimum is taken." },
  ],
} satisfies LessonQuiz;
