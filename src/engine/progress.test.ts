import { describe, expect, it } from 'vitest';
import {
  debugScore, isLabUnlocked, isLessonUnlocked, isModuleUnlocked,
  lessonMastery, moduleCompletion, moduleFullyComplete,
  nextRecommendedLesson, type ProgressSnapshot,
} from './progress';
import { curriculum, getLesson } from './curriculum';

function snap(over: Partial<ProgressSnapshot> = {}): ProgressSnapshot {
  return { lessons: {}, labs: {}, ...over };
}

const m1 = curriculum[0];
const m2 = curriculum[1];
const l1 = getLesson('m1-l1')!;
const l2 = getLesson('m1-l2')!;

// helper: complete all of m1
function m1Complete(): ProgressSnapshot {
  const lessons: ProgressSnapshot['lessons'] = {};
  for (const l of m1.lessons) lessons[l.id] = { visited: true, quizBest: 0.8 };
  lessons['m1-l4'] = { visited: true, quizBest: 1 };   // has L4 question + debug lab
  const labs: ProgressSnapshot['labs'] = {
    'lab-ipo-sim': { completed: true, score: 100 },
    'lab-agent-loop': { completed: true, score: 100 },
    'lab-predict-vars': { completed: true, score: 100 },
    'lab-debug-wrong-file': { completed: true, score: 80 },
    'lab-python-taskproc': { completed: true, score: 100 },
    'lab-cli-01': { completed: true, score: 100 },
  };
  return { lessons, labs };
}

describe('lessonMastery', () => {
  it('is 0 before visiting, 1 after visiting', () => {
    expect(lessonMastery(l1, snap())).toBe(0);
    expect(lessonMastery(l1, snap({ lessons: { 'm1-l1': { visited: true, quizBest: 0 } } }))).toBe(1);
  });
  it('is 2 after quiz pass but lab incomplete', () => {
    const p = snap({ lessons: { 'm1-l1': { visited: true, quizBest: 0.8 } } });
    expect(lessonMastery(l1, p)).toBe(2); // lab-ipo-sim not done
  });
  it('reaches 3 when labs done; 4 with debug evidence', () => {
    const p = m1Complete();
    expect(lessonMastery(l1, p)).toBe(3);
    expect(lessonMastery(getLesson('m1-l4')!, p)).toBe(4); // debug lab completed
  });
});

describe('module gating', () => {
  it('m1 always unlocked; m2 locked until m1 fully complete', () => {
    expect(isModuleUnlocked(m1, snap())).toBe(true);
    expect(isModuleUnlocked(m2, snap())).toBe(false);
    expect(isModuleUnlocked(m2, m1Complete())).toBe(true);
    expect(moduleFullyComplete(m1, m1Complete())).toBe(true);
    expect(moduleCompletion(m1, m1Complete())).toBe(1);
  });
  it('labs and lessons respect module unlock', () => {
    expect(isLabUnlocked('lab-agent-loop', snap())).toBe(true);      // m1 lab, m1 open
    expect(isLessonUnlocked(l2, snap())).toBe(true);                  // authored + open module
    expect(isLessonUnlocked(getLesson('m2-l1')!, snap())).toBe(false); // locked module
    expect(isLessonUnlocked(getLesson('m2-l1')!, m1Complete())).toBe(true); // m2 unlocked + authored
    expect(isLessonUnlocked(getLesson('m3-l1')!, m1Complete())).toBe(false); // m3 still locked
  });
});

describe('recommendation', () => {
  it('recommends first unpassed authored lesson', () => {
    expect(nextRecommendedLesson(snap())?.id).toBe('m1-l1');
    const p = m1Complete();
    expect(nextRecommendedLesson(p)?.id).toBe('m2-l1'); // m1 done → next is m2's first lesson
  });
});

describe('debugScore', () => {
  it('rewards evidence-first reasoning', () => {
    expect(debugScore(2, false, true)).toBe(100);
    expect(debugScore(0, true, true)).toBe(60);       // lucky guess, no diagnostics
    expect(debugScore(5, false, true)).toBe(70);      // thorough but slower
    expect(debugScore(2, false, false)).toBe(80);     // right diagnosis, wrong fix
  });
});
