import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Answer } from '../engine/quiz';

export interface Note { id: string; text: string; lessonId?: string; at: number; }
export interface Activity { type: 'lesson' | 'quiz' | 'lab' | 'note'; label: string; at: number; }
export interface MistakeRecord { questionId: string; prompt: string; feedback: string; at: number; }

interface ProgressStore {
  // persisted learning state
  lessons: Record<string, { visited: boolean; quizBest: number }>;
  labs: Record<string, { completed: boolean; score: number; at: number }>;
  quizAnswers: Record<string, { correct: boolean; at: number }>;
  mistakes: MistakeRecord[];
  notes: Note[];
  activity: Activity[];
  theme: 'dark' | 'light';
  lastLessonId?: string;
  // in-progress work, autosaved so leaving a lab mid-way doesn't lose it
  cliSessions: Record<string, { cmds: string[]; hintIdx: number; mode: string; at: number }>;
  pyDrafts: Record<string, { code: string; at: number }>;

  // actions
  visitLesson: (id: string) => void;
  recordQuizResult: (
    lessonId: string,
    fraction: number,
    answers: Record<string, { correct: boolean; prompt: string; feedback?: string }>,
  ) => void;
  completeLab: (id: string, score: number) => void;
  addNote: (text: string, lessonId?: string) => void;
  saveCliSession: (labId: string, sess: { cmds: string[]; hintIdx: number; mode: string }) => void;
  clearCliSession: (labId: string) => void;
  savePyDraft: (labId: string, code: string) => void;
  toggleTheme: () => void;
  resetAll: () => void;
}

const MAX_ACTIVITY = 40;

export const useProgress = create<ProgressStore>()(
  persist(
    (set) => ({
      lessons: {},
      labs: {},
      quizAnswers: {},
      mistakes: [],
      notes: [],
      activity: [],
      theme: 'dark',
      lastLessonId: undefined,
      cliSessions: {},
      pyDrafts: {},

      visitLesson: (id) =>
        set(s => ({
          lessons: { ...s.lessons, [id]: { visited: true, quizBest: s.lessons[id]?.quizBest ?? 0 } },
          lastLessonId: id,
          activity: [{ type: 'lesson' as const, label: `Mở bài ${id}`, at: Date.now() }, ...s.activity].slice(0, MAX_ACTIVITY),
        })),

      recordQuizResult: (lessonId, fraction, answers) =>
        set(s => {
          const prev = s.lessons[lessonId] ?? { visited: true, quizBest: 0 };
          const quizAnswers = { ...s.quizAnswers };
          const newMistakes: MistakeRecord[] = [];
          for (const [qid, a] of Object.entries(answers)) {
            quizAnswers[qid] = { correct: a.correct, at: Date.now() };
            if (!a.correct && a.feedback) {
              newMistakes.push({ questionId: qid, prompt: a.prompt, feedback: a.feedback, at: Date.now() });
            }
          }
          return {
            lessons: { ...s.lessons, [lessonId]: { visited: true, quizBest: Math.max(prev.quizBest, fraction) } },
            quizAnswers,
            mistakes: [...newMistakes, ...s.mistakes].slice(0, 60),
            activity: [{ type: 'quiz' as const, label: `Quiz ${lessonId}: ${Math.round(fraction * 100)}%`, at: Date.now() }, ...s.activity].slice(0, MAX_ACTIVITY),
          };
        }),

      completeLab: (id, score) =>
        set(s => ({
          labs: { ...s.labs, [id]: { completed: true, score: Math.max(score, s.labs[id]?.score ?? 0), at: Date.now() } },
          activity: [{ type: 'lab' as const, label: `Hoàn thành lab ${id} (${score}đ)`, at: Date.now() }, ...s.activity].slice(0, MAX_ACTIVITY),
        })),

      addNote: (text, lessonId) =>
        set(s => ({
          notes: [{ id: `n${Date.now()}`, text, lessonId, at: Date.now() }, ...s.notes],
          activity: [{ type: 'note' as const, label: 'Thêm ghi chú', at: Date.now() }, ...s.activity].slice(0, MAX_ACTIVITY),
        })),

      saveCliSession: (labId, sess) =>
        set(s => ({ cliSessions: { ...s.cliSessions, [labId]: { ...sess, at: Date.now() } } })),

      clearCliSession: (labId) =>
        set(s => { const c = { ...s.cliSessions }; delete c[labId]; return { cliSessions: c }; }),

      savePyDraft: (labId, code) =>
        set(s => ({ pyDrafts: { ...s.pyDrafts, [labId]: { code, at: Date.now() } } })),

      toggleTheme: () => set(s => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      resetAll: () => set({ lessons: {}, labs: {}, quizAnswers: {}, mistakes: [], notes: [], activity: [], lastLessonId: undefined, cliSessions: {}, pyDrafts: {} }),
    }),
    { name: 'aea-progress-v1' },
  ),
);

// selector: adapt store to engine's ProgressSnapshot
export function progressSnapshot(s: ProgressStore) {
  return { lessons: s.lessons, labs: s.labs };
}
export type { Answer };
