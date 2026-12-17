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
