import type { ProjectComponent, ProjectMilestone } from './types';

// The real project: AI Agent Harness. Components map to lessons;
// status is DERIVED from learning progress (never faked).

export const projectComponents: ProjectComponent[] = [
  {
    id: 'cli', name: 'Input Handler',
    responsibility: 'Nhận task từ user, validate, khởi tạo run state.',
    inputs: ['task: string'], outputs: ['validated task, initial state'],
    dependsOn: [], lessonIds: ['m1-l1', 'm4-l2'],
  },
  {
    id: 'loop', name: 'Agent Loop / Orchestrator',
    responsibility: 'Vòng lặp plan→act→observe, điều kiện thoát, max iterations.',
    inputs: ['task', 'decision', 'observation'], outputs: ['prompt', 'tool_call', 'final answer'],
    dependsOn: ['cli', 'state'], lessonIds: ['m1-l2', 'm2-l2', 'm5-l1', 'm5-l2', 'm5-l3', 'm8-l1'],
  },
  {
    id: 'state', name: 'State / Memory',
    responsibility: 'Giữ task, observations, history của run; serialize khi cần.',
    inputs: ['mọi sự kiện'], outputs: ['context snapshot cho LLM'],
    dependsOn: [], lessonIds: ['m1-l3', 'm2-l1', 'm2-l6', 'm3-l4', 'm5-l5'],
  },
  {
    id: 'reg', name: 'Tool Registry',
    responsibility: 'Dict {name: function} + schema mô tả tool cho LLM.',
    inputs: ['tool name'], outputs: ['function + schema'],
    dependsOn: [], lessonIds: ['m1-l3', 'm2-l4', 'm3-l5', 'm5-l4'],
  },
  {
    id: 'exec', name: 'Tool Executor',
    responsibility: 'Chạy tool, bắt exception → observation, timeout, (sau này) Docker sandbox.',
    inputs: ['tool_call'], outputs: ['observation | error'],
    dependsOn: ['reg'], lessonIds: ['m1-l5', 'm2-l5', 'm2-l7', 'm5-l4', 'm6-l4', 'm6-l6'],
  },
  {
    id: 'llm', name: 'LLM Client',
    responsibility: 'Gọi LLM API, parse structured decision, handle API errors.',
    inputs: ['prompt'], outputs: ['decision: tool_call | final_answer'],
    dependsOn: [], lessonIds: ['m4-l1', 'm4-l3', 'm4-l4'],
  },
  {
    id: 'ver', name: 'Verification Engine',
    responsibility: 'Kiểm chứng outcome thật (file tồn tại? test pass?) thay vì tin LLM.',
    inputs: ['observation, claimed result'], outputs: ['verdict pass/fail'],
    dependsOn: ['exec'], lessonIds: ['m5-l6', 'm7-l1', 'm7-l2', 'm7-l4', 'm8-l2', 'm8-l3'],
  },
  {
    id: 'log', name: 'Logger / Tracer',
    responsibility: 'Ghi trace mọi bước: prompt, decision, tool_call, observation, error.',
    inputs: ['mọi sự kiện'], outputs: ['trace file'],
    dependsOn: [], lessonIds: ['m1-l4', 'm2-l6', 'm7-l3'],
  },
];

export const projectMilestones: ProjectMilestone[] = [
  { id: 'pm1', moduleId: 'm1', title: 'Task Processor v1',
    description: 'IPO pipeline + rule planner + registry + trace.',
    componentIds: ['cli', 'loop', 'state', 'reg', 'exec', 'log'] },
  { id: 'pm2', moduleId: 'm2', title: 'Modular codebase + error handling',
    description: 'Tách module, exception → observation, JSON config.',
    componentIds: ['exec', 'reg'] },
  { id: 'pm3', moduleId: 'm3', title: 'Architecture & skeleton',
    description: 'Diagram + repo skeleton đầy đủ component.',
    componentIds: projectComponents.map(c => c.id) },
  { id: 'pm4', moduleId: 'm4', title: 'LLM integration',
    description: 'ask_llm() thật, structured decisions.',
    componentIds: ['llm'] },
  { id: 'pm5', moduleId: 'm5', title: 'Agent đầy đủ + verification',
    description: 'Multi-step task, verifier, error recovery.',
    componentIds: ['loop', 'ver', 'state'] },
  { id: 'pm6', moduleId: 'm6', title: 'Docker sandbox',
    description: 'Tool execution trong container có giới hạn.',
    componentIds: ['exec'] },
  { id: 'pm7', moduleId: 'm7', title: 'Tests + benchmark',
    description: 'Test suite + eval report.',
    componentIds: ['ver', 'log'] },
  { id: 'pm8', moduleId: 'm8', title: 'Harness v1.0',
    description: 'Tích hợp hoàn chỉnh, end-to-end.',
    componentIds: projectComponents.map(c => c.id) },
];

// ── English translations ──────────────────────────────────────
const EN_C: Record<string, { nameEn: string; responsibilityEn: string }> = {
  cli:  { nameEn: 'Input Handler',          responsibilityEn: 'Receives the task from the user, validates it, initializes run state.' },
  loop: { nameEn: 'Agent Loop / Orchestrator', responsibilityEn: 'The plan→act→observe loop, exit conditions, max iterations.' },
  state:{ nameEn: 'State / Memory',         responsibilityEn: 'Holds task, observations, and run history; serializes when needed.' },
  reg:  { nameEn: 'Tool Registry',          responsibilityEn: 'A {name: function} dict plus the schema describing tools to the LLM.' },
  exec: { nameEn: 'Tool Executor',          responsibilityEn: 'Runs tools, catches exceptions into observations, timeout, (later) Docker sandbox.' },
  llm:  { nameEn: 'LLM Client',             responsibilityEn: 'Calls the LLM API, parses structured decisions, handles API errors.' },
  ver:  { nameEn: 'Verification Engine',    responsibilityEn: 'Verifies real outcomes (does the file exist? do tests pass?) instead of trusting the LLM.' },
  log:  { nameEn: 'Logger / Tracer',        responsibilityEn: 'Traces every step: prompt, decision, tool_call, observation, error.' },
};
for (const c of projectComponents) Object.assign(c, EN_C[c.id] ?? {});

const EN_M: Record<string, { titleEn: string; descriptionEn: string }> = {
  pm1: { titleEn: 'Task Processor v1',               descriptionEn: 'IPO pipeline + rule planner + registry + trace.' },
  pm2: { titleEn: 'Modular codebase + error handling', descriptionEn: 'Split into modules, exception → observation, JSON config.' },
  pm3: { titleEn: 'Architecture & skeleton',         descriptionEn: 'Diagram + repo skeleton with all components.' },
  pm4: { titleEn: 'LLM integration',                 descriptionEn: 'A real ask_llm(), structured decisions.' },
  pm5: { titleEn: 'Full agent + verification',       descriptionEn: 'Multi-step tasks, verifier, error recovery.' },
  pm6: { titleEn: 'Docker sandbox',                  descriptionEn: 'Tool execution inside a constrained container.' },
  pm7: { titleEn: 'Tests + benchmark',               descriptionEn: 'Test suite + eval report.' },
  pm8: { titleEn: 'Harness v1.0',                    descriptionEn: 'Complete end-to-end integration.' },
};
for (const m of projectMilestones) Object.assign(m, EN_M[m.id] ?? {});
