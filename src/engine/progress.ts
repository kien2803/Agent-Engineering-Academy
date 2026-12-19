import type { Lang, Lesson, MasteryLevel, Module } from './types';
import { curriculum, getLab, labsForModule } from './curriculum-plus';

// ---- progress snapshot shape (mirrors the persisted store) ----
export interface LessonProg { visited: boolean; quizBest: number; }
export interface LabProg { completed: boolean; score: number; }
export interface ProgressSnapshot {
  lessons: Record<string, LessonProg>;
  labs: Record<string, LabProg>;
}

export const emptyProg = (): LessonProg => ({ visited: false, quizBest: 0 });

// ---- mastery derivation: evidence-based, never from page visits alone ----
export function lessonMastery(lesson: Lesson, p: ProgressSnapshot): MasteryLevel {
  const lp = p.lessons[lesson.id];
  if (!lp?.visited || !lesson.hasContent) return 0;
  if (lp.quizBest < 0.7) return 1;

  // L3: all linked labs completed (if the lesson has none, strong quiz is enough)
  const linkedLabs = lesson.labIds.map(id => getLab(id)).filter(Boolean);
  const labsDone = linkedLabs.every(l => p.labs[l!.id]?.completed);
  if (linkedLabs.length > 0 && !labsDone) return 2;

  // L4: a correctly-answered level-4 question, or a completed debug lab
  const hasL4Evidence =
    linkedLabs.some(l => l!.kind === 'debug' && p.labs[l!.id]?.completed) ||
    (lp.quizBest === 1 && lesson.quiz.some(q => q.level === 4));
  return hasL4Evidence ? 4 : 3;
}

export function lessonPassed(lesson: Lesson, p: ProgressSnapshot): boolean {
  return (p.lessons[lesson.id]?.quizBest ?? 0) >= 0.7;
}

// ---- module completion & unlock ----
export function moduleCompletion(m: Module, p: ProgressSnapshot): number {
  const authored = m.lessons.filter(l => l.hasContent);
  if (authored.length === 0) return 0;
  return authored.filter(l => lessonPassed(l, p)).length / authored.length;
}

export function moduleFullyComplete(m: Module, p: ProgressSnapshot): boolean {
  const authored = m.lessons.filter(l => l.hasContent);
  if (authored.length === 0) return false;
  const allPassed = authored.every(l => lessonPassed(l, p));
  const moduleLabs = labsForModule(m.id);
  const labsDone = moduleLabs.every(l => p.labs[l.id]?.completed);
  return allPassed && labsDone;
}

export function isModuleUnlocked(m: Module, p: ProgressSnapshot): boolean {
  if (m.index === 1) return true;
  const prev = curriculum.find(x => x.index === m.index - 1);
  if (!prev) return true;
  return moduleFullyComplete(prev, p);
}

export function isLessonUnlocked(lesson: Lesson, p: ProgressSnapshot): boolean {
  const m = curriculum.find(x => x.id === lesson.moduleId);
  if (!m || !isModuleUnlocked(m, p)) return false;
  return lesson.hasContent;
}

export function isLabUnlocked(labId: string, p: ProgressSnapshot): boolean {
  const lab = getLab(labId);
  if (!lab) return false;
  const m = curriculum.find(x => x.id === lab.moduleId);
  return !!m && isModuleUnlocked(m, p);
}

// ---- recommendations ----
export function nextRecommendedLesson(p: ProgressSnapshot): Lesson | undefined {
  for (const m of curriculum) {
    if (!isModuleUnlocked(m, p)) continue;
    for (const l of m.lessons) {
      if (l.hasContent && !lessonPassed(l, p)) return l;
    }
  }
  return undefined;
}

// weak areas: visited lessons with low quiz or missing labs
export function weakAreas(p: ProgressSnapshot, lang: Lang = 'vi'): { lesson: Lesson; reason: string }[] {
  const en = lang === 'en';
  const out: { lesson: Lesson; reason: string }[] = [];
  for (const m of curriculum) {
    for (const l of m.lessons) {
      const lp = p.lessons[l.id];
      if (!lp?.visited || !l.hasContent) continue;
      if (lp.quizBest < 0.7) {
        const pct = Math.round(lp.quizBest * 100);
        out.push({ lesson: l, reason: en ? `Quiz ${pct}% — needs ≥70%` : `Quiz ${pct}% — cần ≥70%` });
      } else {
        const missing = l.labIds.filter(id => !p.labs[id]?.completed);
        if (missing.length) out.push({ lesson: l, reason: en ? 'Lab not completed' : 'Lab chưa hoàn thành' });
      }
    }
  }
  return out;
}

// ---- debugging simulator scoring: assesses the process ----
export function debugScore(
  diagnosticsUsed: number,
  guessedEarly: boolean,       // hypothesis chosen before any diagnostic
  fixCorrect: boolean,
): number {
  let s = 0;
  if (!guessedEarly) s += 40;                     // evidence before hypothesis
  s += Math.max(0, 40 - Math.max(0, diagnosticsUsed - 2) * 10); // efficiency
  if (fixCorrect) s += 20;
  return Math.min(100, s);
}
