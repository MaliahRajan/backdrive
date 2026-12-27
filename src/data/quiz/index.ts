export interface Quiz { q: string; right: string; wrong: [string, string, string]; why: string }
export interface LessonQuiz { turns: Quiz[]; check: Quiz[] }

const modules = import.meta.glob<{ default: LessonQuiz }>(['./*.ts', '!./index.ts'], { eager: true });

export const quizzes: Record<string, LessonQuiz> = Object.fromEntries(
  Object.entries(modules).map(([path, m]) => [path.slice(2, -3), m.default]),
);

/** Ids look like `mujoco:t1` (your turn) or `mujoco:c2` (check yourself). */
export function allQuestions(): { id: string; lesson: string; quiz: Quiz }[] {
  return Object.entries(quizzes).flatMap(([lesson, q]) => [
    ...q.turns.map((quiz, i) => ({ id: `${lesson}:t${i + 1}`, lesson, quiz })),
    ...q.check.map((quiz, i) => ({ id: `${lesson}:c${i + 1}`, lesson, quiz })),
  ]);
}

export function quizById(id: string): Quiz {
  const [lesson = '', key = ''] = id.split(':');
  const set = quizzes[lesson];
  const list = key.startsWith('t') ? set?.turns : set?.check;
  const quiz = list?.[Number(key.slice(1)) - 1];
  if (!quiz) throw new Error(`Unknown quiz id: ${id}`);
  return quiz;
}
