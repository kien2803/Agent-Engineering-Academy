// Localization layer: picks `*En` fields when lang === 'en', VI otherwise.
// Fallback rule: a missing *En field always falls back to the VI original,
// so partially-translated content still renders correctly.

import type {
  CliExercise, Lab, Lang, Lesson, Module,
  ProjectComponent, ProjectMilestone, QuizQuestion,
} from './types';

const pick = (lang: Lang, vi: string, en?: string) => (lang === 'en' ? en ?? vi : vi);
const pickArr = (lang: Lang, vi: string[], en?: string[]) => (lang === 'en' ? en ?? vi : vi);

export function locQuizQuestion(q: QuizQuestion, lang: Lang): QuizQuestion {
  if (lang === 'vi') return q;
  return {
    ...q,
    prompt: pick(lang, q.prompt, q.promptEn),
    options: q.options ? pickArr(lang, q.options, q.optionsEn) : q.options,
    explanation: pick(lang, q.explanation, q.explanationEn),
    misconception: pick(lang, q.misconception ?? '', q.misconceptionEn) || undefined,
  };
}

export function locLesson(l: Lesson, lang: Lang): Lesson {
  if (lang === 'vi') return l;
  return {
    ...l,
    title: pick(lang, l.title, l.titleEn),
    objectives: pickArr(lang, l.objectives, l.objectivesEn),
    sections: l.sections.map(s => ({
      ...s,
      heading: pick(lang, s.heading ?? '', s.headingEn) || undefined,
      body: pick(lang, s.body ?? '', s.bodyEn) || undefined,
      table: s.table ? {
        ...s.table,
        header: pickArr(lang, s.table.header, s.table.headerEn),
        rows: s.table.rowsEn ?? s.table.rows,
      } : s.table,
    })),
    quiz: l.quiz.map(q => locQuizQuestion(q, lang)),
    concepts: l.concepts.map(c => ({
      ...c,
      term: pick(lang, c.term, c.termEn),
      definition: pick(lang, c.definition, c.definitionEn),
    })),
    projectConnection: pick(lang, l.projectConnection, l.projectConnectionEn),
  };
}

export function locModule(m: Module, lang: Lang): Module {
  if (lang === 'vi') return m;
  return {
    ...m,
    title: pick(lang, m.title, m.titleEn),
    overview: pick(lang, m.overview, m.overviewEn),
    objectives: pickArr(lang, m.objectives, m.objectivesEn),
    lessons: m.lessons.map(l => locLesson(l, lang)),
    milestone: {
      ...m.milestone,
      title: pick(lang, m.milestone.title, m.milestone.titleEn),
      description: pick(lang, m.milestone.description, m.milestone.descriptionEn),
      deliverable: pick(lang, m.milestone.deliverable, m.milestone.deliverableEn),
    },
  };
}

export function locCliExercise(e: CliExercise, lang: Lang): CliExercise {
  if (lang === 'vi') return e;
  return {
    ...e,
    description: pick(lang, e.description, e.descriptionEn),
    challenge: pick(lang, e.challenge, e.challengeEn),
    tasks: e.tasks.map(t => ({ ...t, text: pick(lang, t.text, t.textEn) })),
    criteria: e.criteria.map(c => ({ ...c, desc: pick(lang, c.desc, c.descEn) })),
    hints: pickArr(lang, e.hints, e.hintsEn),
    completionNote: pick(lang, e.completionNote, e.completionNoteEn),
  };
}

export function locLab(lab: Lab, lang: Lang): Lab {
  if (lang === 'vi') return lab;
  return {
    ...lab,
    title: pick(lang, lab.title, lab.titleEn),
    brief: pick(lang, lab.brief, lab.briefEn),
    scenario: lab.scenario ? {
      ...lab.scenario,
      steps: lab.scenario.steps.map(s => ({
        ...s,
        title: pick(lang, s.title, s.titleEn),
        explanation: pick(lang, s.explanation, s.explanationEn),
      })),
    } : undefined,
    debug: lab.debug ? {
      ...lab.debug,
      symptom: pick(lang, lab.debug.symptom, lab.debug.symptomEn),
      artifacts: lab.debug.artifacts.map(a => ({
        ...a,
        title: pick(lang, a.title, a.titleEn),
        content: pick(lang, a.content, a.contentEn),
      })),
      diagnostics: lab.debug.diagnostics.map(d => ({
        ...d,
        label: pick(lang, d.label, d.labelEn),
        revealsInfo: pick(lang, d.revealsInfo, d.revealsInfoEn),
      })),
      hypotheses: lab.debug.hypotheses.map(h => ({
        ...h,
        label: pick(lang, h.label, h.labelEn),
        feedback: pick(lang, h.feedback, h.feedbackEn),
      })),
      fixes: lab.debug.fixes.map(f => ({
        ...f,
        label: pick(lang, f.label, f.labelEn),
        feedback: pick(lang, f.feedback, f.feedbackEn),
      })),
      rootCause: pick(lang, lab.debug.rootCause, lab.debug.rootCauseEn),
    } : undefined,
    predict: lab.predict ? {
      ...lab.predict,
      question: pick(lang, lab.predict.question, lab.predict.questionEn),
      options: pickArr(lang, lab.predict.options, lab.predict.optionsEn),
      explanation: pick(lang, lab.predict.explanation, lab.predict.explanationEn),
    } : undefined,
    python: lab.python ? {
      ...lab.python,
      prompt: pick(lang, lab.python.prompt, lab.python.promptEn),
      hints: pickArr(lang, lab.python.hints, lab.python.hintsEn),
      explanation: pick(lang, lab.python.explanation, lab.python.explanationEn),
    } : undefined,
    cli: lab.cli ? locCliExercise(lab.cli, lang) : undefined,
  };
}

export function locComponent(c: ProjectComponent, lang: Lang): ProjectComponent {
  if (lang === 'vi') return c;
  return { ...c, name: pick(lang, c.name, c.nameEn), responsibility: pick(lang, c.responsibility, c.responsibilityEn) };
}

export function locProjectMilestone(m: ProjectMilestone, lang: Lang): ProjectMilestone {
  if (lang === 'vi') return m;
  return { ...m, title: pick(lang, m.title, m.titleEn), description: pick(lang, m.description, m.descriptionEn) };
}

// generic single-string picker for call sites with inline strings
export function T(lang: Lang, vi: string, en?: string): string {
  return pick(lang, vi, en);
}

// ── Bulk EN translation blocks ─────────────────────────────────
// Content files keep Vietnamese as the primary authored text; an EN
// translation map can be merged into the lesson objects at module
// load via applyEn(), so each file can hold a clean EN block.

export interface LessonEn {
  titleEn?: string;
  objectivesEn?: string[];
  projectConnectionEn?: string;
  sectionEn?: {
    headingEn?: string;
    bodyEn?: string;
    tableEn?: { headerEn?: string[]; rowsEn?: string[][] };
  }[];
  quizEn?: { promptEn?: string; optionsEn?: string[]; explanationEn?: string; misconceptionEn?: string }[];
  conceptEn?: { termEn?: string; definitionEn?: string }[];
}

export function applyEn(lessons: Lesson[], en: Record<string, LessonEn>): void {
  for (const l of lessons) {
    const t = en[l.id];
    if (!t) continue;
    const { sectionEn, quizEn, conceptEn, ...rest } = t;
    Object.assign(l, rest);
    sectionEn?.forEach((s, i) => {
      const sec = l.sections[i];
      if (!sec) return;
      const { tableEn, ...secRest } = s;
      Object.assign(sec, secRest);
      if (tableEn && sec.table) Object.assign(sec.table, tableEn);
    });
    quizEn?.forEach((q, i) => { if (l.quiz[i]) Object.assign(l.quiz[i], q); });
    conceptEn?.forEach((c, i) => { if (l.concepts[i]) Object.assign(l.concepts[i], c); });
  }
}

// Same pattern for labs: EN maps patch nested payload arrays by index.

export interface LabEn {
  titleEn?: string;
  briefEn?: string;
  scenarioSteps?: { titleEn?: string; explanationEn?: string }[];
  debug?: {
    symptomEn?: string;
    rootCauseEn?: string;
    artifacts?: { titleEn?: string; contentEn?: string }[];
    diagnostics?: { labelEn?: string; revealsInfoEn?: string }[];
    hypotheses?: { labelEn?: string; feedbackEn?: string }[];
    fixes?: { labelEn?: string; feedbackEn?: string }[];
  };
  predict?: { questionEn?: string; optionsEn?: string[]; explanationEn?: string };
  python?: { promptEn?: string; hintsEn?: string[]; explanationEn?: string };
  cli?: {
    descriptionEn?: string;
    challengeEn?: string;
    tasks?: { textEn?: string }[];
    criteria?: { descEn?: string }[];
    hintsEn?: string[];
    completionNoteEn?: string;
  };
}

export function applyLabEn(labs: Lab[], en: Record<string, LabEn>): void {
  for (const lab of labs) {
    const t = en[lab.id];
    if (!t) continue;
    const { scenarioSteps, debug, predict, python, cli, ...rest } = t;
    Object.assign(lab, rest);
    scenarioSteps?.forEach((s, i) => { const st = lab.scenario?.steps[i]; if (st) Object.assign(st, s); });
    if (debug && lab.debug) {
      const d = lab.debug;
      if (debug.symptomEn) d.symptomEn = debug.symptomEn;
      if (debug.rootCauseEn) d.rootCauseEn = debug.rootCauseEn;
      debug.artifacts?.forEach((a, i) => { if (d.artifacts[i]) Object.assign(d.artifacts[i], a); });
      debug.diagnostics?.forEach((x, i) => { if (d.diagnostics[i]) Object.assign(d.diagnostics[i], x); });
      debug.hypotheses?.forEach((h, i) => { if (d.hypotheses[i]) Object.assign(d.hypotheses[i], h); });
      debug.fixes?.forEach((f, i) => { if (d.fixes[i]) Object.assign(d.fixes[i], f); });
    }
    if (predict && lab.predict) Object.assign(lab.predict, predict);
    if (python && lab.python) Object.assign(lab.python, python);
    if (cli && lab.cli) {
      const c = lab.cli;
      const { tasks, criteria, ...cliRest } = cli;
      Object.assign(c, cliRest);
      tasks?.forEach((x, i) => { if (c.tasks[i]) Object.assign(c.tasks[i], x); });
      criteria?.forEach((x, i) => { if (c.criteria[i]) Object.assign(c.criteria[i], x); });
    }
  }
}
