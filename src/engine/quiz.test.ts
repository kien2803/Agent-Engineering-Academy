import { describe, expect, it } from 'vitest';
import { isCorrect, scoreQuiz } from './quiz';
import type { QuizQuestion } from './types';

const mcq: QuizQuestion = {
  id: 'q1', kind: 'mcq', level: 1, prompt: 'p',
  options: ['a', 'b', 'c'], answer: 1, explanation: 'e',
};
const tf: QuizQuestion = {
  id: 'q2', kind: 'truefalse', level: 1, prompt: 'p',
  answer: false, explanation: 'e',
};
const ord: QuizQuestion = {
  id: 'q3', kind: 'order', level: 3, prompt: 'p',
  options: ['x', 'y', 'z'], answer: [2, 0, 1], explanation: 'e',
};

describe('isCorrect', () => {
  it('mcq compares index', () => {
    expect(isCorrect(mcq, 1)).toBe(true);
    expect(isCorrect(mcq, 0)).toBe(false);
  });
  it('truefalse compares bool', () => {
    expect(isCorrect(tf, false)).toBe(true);
    expect(isCorrect(tf, true)).toBe(false);
  });
  it('order compares full sequence', () => {
    expect(isCorrect(ord, [2, 0, 1])).toBe(true);
    expect(isCorrect(ord, [0, 1, 2])).toBe(false);
    expect(isCorrect(ord, [2, 0])).toBe(false);
  });
});

describe('scoreQuiz', () => {
  it('computes fraction and 70% threshold', () => {
    const r = scoreQuiz([mcq, tf, ord], { q1: 1, q2: false, q3: [2, 0, 1] });
    expect(r).toMatchObject({ correct: 3, total: 3, fraction: 1, passed: true });
  });
  it('unanswered questions count as wrong', () => {
    const r = scoreQuiz([mcq, tf], { q1: 1 });
    expect(r.correct).toBe(1);
    expect(r.passed).toBe(false);
  });
});
