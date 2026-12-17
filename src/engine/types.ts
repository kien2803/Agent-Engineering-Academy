// Core domain model for the learning platform.
// Everything else (store, pages, engine) is typed against these entities.

export type MasteryLevel = 0 | 1 | 2 | 3 | 4;

export interface Concept {
  term: string;
  definition: string;
}

// ---------- lesson content ----------
export type SectionType =
  | 'text'        // markdown-lite prose
  | 'callout'     // highlighted box
  | 'code'        // code block
  | 'mermaid'     // mermaid diagram source
  | 'diagram'     // interactive DiagramSpec
  | 'table';      // simple table

export interface LessonSection {
  type: SectionType;
  heading?: string;
  body?: string;             // text/callout/code caption
  code?: { lang: string; source: string };
  diagramId?: string;        // -> diagrams.ts
  mermaid?: string;
  table?: { header: string[]; rows: string[][] };
  calloutKind?: 'info' | 'warn' | 'ok' | 'err';
}

// ---------- quiz ----------
export type QuizKind = 'mcq' | 'truefalse' | 'order';

export interface QuizQuestion {
  id: string;
  kind: QuizKind;
  level: MasteryLevel;       // which mastery level this question evidences
  prompt: string;
  options?: string[];        // mcq options (or order items to arrange)
  answer: number | boolean | number[]; // mcq: index, tf: bool, order: correct sequence of option indices
  explanation: string;
  misconception?: string;    // shown when answered incorrectly
}

// ---------- curriculum ----------
export interface Lesson {
  id: string;
  moduleId: string;
  index: number;
  title: string;
  minutes: number;
  objectives: string[];
  sections: LessonSection[];
  quiz: QuizQuestion[];
  labIds: string[];
  concepts: Concept[];
  projectComponentId?: string;   // -> project.ts component
  projectConnection: string;     // why this lesson matters for the harness
  hasContent: boolean;           // false = authored later, shown honestly
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  deliverable: string;
  labIds: string[];
}

export interface Module {
  id: string;
  index: number;
  title: string;
  overview: string;
  objectives: string[];
  lessons: Lesson[];
  milestone: Milestone;
}

// ---------- diagrams ----------
export interface DNode {
  id: string;
  label: string;
  sub?: string;
  x: number; y: number; w?: number; h?: number;
  desc: string;
  inputs?: string[];
  outputs?: string[];
}
export interface DEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
}
export interface DiagramSpec {
  id: string;
  title: string;
  nodes: DNode[];
  edges: DEdge[];
  flows?: { name: string; edgeIds: string[] }[];
}

// ---------- labs ----------
export type LabKind = 'simulation' | 'debug' | 'predict' | 'python';

export interface SimStep {
  id: string;
  title: string;
  phase: string;            // INPUT / PLAN / ACT / OBSERVE / OUTPUT ...
  explanation: string;
  state: Record<string, unknown>; // snapshot shown in state inspector
  activeNodes?: string[];   // diagram node ids to highlight
  activeEdges?: string[];   // diagram edge ids
}

export interface SimScenario {
  diagramId: string;
  steps: SimStep[];
}

export interface DebugArtifact {
  id: string;
  kind: 'log' | 'code' | 'fs' | 'config' | 'trace';
  title: string;
  content: string;
  hidden?: boolean;          // revealed only via a diagnostic
}
export interface DebugDiagnostic {
  id: string;
  label: string;
  revealsArtifactIds?: string[];
  revealsInfo: string;
}
export interface DebugHypothesis {
  id: string;
  label: string;
  correct: boolean;
  feedback: string;
}
export interface DebugFix {
  id: string;
  label: string;
  correct: boolean;
  feedback: string;
}
export interface DebugScenario {
  symptom: string;
  artifacts: DebugArtifact[];
  diagnostics: DebugDiagnostic[];
  hypotheses: DebugHypothesis[];
  fixes: DebugFix[];
  rootCause: string;
}

export interface PredictExercise {
  code: { lang: string; source: string };
  question: string;
  options: string[];        // mcq for MVP
  answer: number;
  explanation: string;
}

export interface PythonExercise {
  prompt: string;
  starterCode: string;
  expectedStdout: string;   // trimmed compare
  tests: string;            // python asserts appended to user code
  hints: string[];
  explanation: string;
}

export interface Lab {
  id: string;
  moduleId: string;
  kind: LabKind;
  title: string;
  brief: string;
  scenario?: SimScenario;
  debug?: DebugScenario;
  predict?: PredictExercise;
  python?: PythonExercise;
}

// ---------- project ----------
export interface ProjectComponent {
  id: string;
  name: string;
  responsibility: string;
  inputs: string[];
  outputs: string[];
  dependsOn: string[];      // component ids
  lessonIds: string[];      // lessons that teach this component
}
export interface ProjectMilestone {
  id: string;
  moduleId: string;
  title: string;
  description: string;
  componentIds: string[];
}
