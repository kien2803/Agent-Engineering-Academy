import type { QuizQuestion } from './types';

// Pure quiz scoring — no UI, fully testable.

export type Answer = number | boolean | number[];

export function isCorrect(q: QuizQuestion, a: Answer): boolean {
  if (q.kind === 'mcq') return a === q.answer;
  if (q.kind === 'truefalse') return a === q.answer;
  // order: compare sequences
  const ans = q.answer as number[];
  const given = a as number[];
  return Array.isArray(given) && given.length === ans.length
    && given.every((v, i) => v === ans[i]);
}

export function scoreQuiz(
  questions: QuizQuestion[],
  answers: Record<string, Answer>,
): { correct: number; total: number; fraction: number; passed: boolean } {
  let correct = 0;
  for (const q of questions) {
    if (q.id in answers && isCorrect(q, answers[q.id])) correct++;
  }
  const total = questions.length;
  const fraction = total === 0 ? 0 : correct / total;
  return { correct, total, fraction, passed: fraction >= 0.7 };
}
