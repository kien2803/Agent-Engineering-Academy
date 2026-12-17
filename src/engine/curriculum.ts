import type { Lesson, Module } from './types';
import { m1Lessons } from './content-m1';
import { m2Lessons } from './content-m2';
import { m3Lessons } from './content-m3';
import { m4Lessons } from './content-m4';
import { m5Lessons } from './content-m5';
import { m6Lessons } from './content-m6';
import { m7Lessons } from './content-m7';
import { m8Lessons } from './content-m8';

// Full 8-module curriculum — every module now has authored Vietnamese content
// (hasContent: true). Each lesson links to real labs; each milestone has a
// project deliverable tied to labs as implementation evidence.

export const curriculum: Module[] = [
  {
    id: 'm1', index: 1,
    title: 'How Software Actually Works',
    overview: 'Một chương trình thực sự hoạt động thế nào: input → logic → output, state, control flow, functions, và cách đọc một hệ thống theo data flow trước khi có AI.',
    objectives: [
      'Giải phẫu 5 thành phần của mọi chương trình',
      'Đọc và vẽ control flow + data flow',
      'Hiểu Agent Loop như một chương trình thông thường',
      'Xây task processor đầu tiên',
    ],
    lessons: m1Lessons,
    milestone: {
      id: 'ms1', title: 'Task Processor v1',
      description: 'Chương trình nhận task dạng text, chọn tool bằng rule, thực thi, in trace, trả kết quả.',
      deliverable: 'fake_agent.py chạy được ≥2 loại task, trace 5 bước, không crash với task lạ.',
      labIds: ['lab-python-taskproc', 'lab-cli-01'],
    },
  },
  {
    id: 'm2', index: 2,
    title: 'Python Programming Fundamentals',
    overview: 'Đủ Python để đọc, viết và sửa code harness một cách có chủ đích: data types, collections, control flow, functions, classes, exceptions, file/JSON, async.',
    objectives: ['Thành thạo kiểu dữ liệu & collections', 'Viết function/class có trách nhiệm rõ', 'Xử lý exception và file/JSON', 'Hiểu async/await cho tool execution'],
    lessons: m2Lessons,
    milestone: {
      id: 'ms2', title: 'Modular Python Task Processor',
      description: 'Build một task processor nhiều file: reusable functions, data structures, JSON config, exception handling đúng.',
      deliverable: 'Project src/ + tests/, config.json đọc được, tool lỗi → error dict không crash.',
      labIds: ['lab-cli-02', 'lab-cli-03'],
    },
  },
  {
    id: 'm3', index: 3,
    title: 'Software Engineering & System Architecture',
    overview: 'Từ code chạy được → hệ thống bảo trì được: requirements, components, separation of concerns, dependency & data flow, state management, repository structure, design patterns.',
    objectives: ['Phân biệt programming vs engineering', 'Chia component theo concern + interface rõ', 'Trace data flow & dependency graph', 'Thiết kế kiến trúc harness trên giấy'],
    lessons: m3Lessons,
    milestone: {
      id: 'ms3', title: 'Harness architecture & skeleton',
      description: 'Thiết kế kiến trúc Agent Harness + dựng skeleton repo Python modular cho từng component.',
      deliverable: 'Architecture diagram + repo skeleton (src/, tests/, config) với docstring trách nhiệm mỗi module.',
      labIds: ['lab-cli-01', 'lab-cli-02', 'lab-cli-05'],
    },
  },
  {
    id: 'm4', index: 4,
    title: 'API, HTTP & LLM Integration',
    overview: 'Cách chương trình giao tiếp qua HTTP/REST, authentication & secrets, và tích hợp LLM API: messages, context window, structured output, tool calling.',
    objectives: ['Giải thích HTTP request/response + status codes', 'Quản lý API key qua env vars an toàn', 'Tích hợp LLM API: messages + structured output', 'Implement tool-call protocol có validate'],
    lessons: m4Lessons,
    milestone: {
      id: 'ms4', title: 'LLM provider adapter',
      description: 'Build một LLM adapter nhận task → trả decision đã validate (structured output), xử lý lỗi API/rate limit đúng.',
      deliverable: 'llm.py: ask(prompt)→decision dict, validate schema, retry/backoff, không hardcode secret.',
      labIds: ['lab-cli-04', 'lab-cli-09', 'lab-py-llm-decision'],
    },
  },
  {
    id: 'm5', index: 5,
    title: 'AI Agent Architecture',
    overview: 'Chatbot vs workflow vs agent; agent loop đầy đủ; planning & decomposition; tool registry/execution; state/memory/context; verification, reliability & recovery; single vs multi-agent.',
    objectives: ['Biết khi nào cần agent vs workflow', 'Thiết kế agent loop với đủ điều kiện dừng', 'Implement planner + executor + registry + verifier', 'Quản lý state/memory/context và reliability'],
    lessons: m5Lessons,
    milestone: {
      id: 'ms5', title: 'Agent thực thi multi-step + verify',
      description: 'Build agent chạy một task nhiều bước dùng tools, và verify kết quả THẬT trước khi báo xong.',
      deliverable: 'Run end-to-end một task 3-5 tool_call, có verify bằng chứng khách quan, có trace.',
      labIds: ['lab-cli-05', 'lab-cli-06', 'lab-sim-agent-run'],
    },
  },
  {
    id: 'm6', index: 6,
    title: 'Operating Systems, Linux & Docker',
    overview: 'Môi trường agent thực thi: process, terminal & shell, filesystem & permissions, env vars, Docker image/container, isolation, resource limits, timeout.',
    objectives: ['Giải thích process/exit code/stdin-out-err', 'Điều hướng terminal + filesystem Linux', 'Đóng gói và chạy trong Docker có giới hạn', 'Thiết kế execution sandbox cho tool'],
    lessons: m6Lessons,
    milestone: {
      id: 'ms6', title: 'Agent task trong container có kiểm soát',
      description: 'Hiểu và chứng minh một agent task thực thi trong môi trường container có kiểm soát.',
      deliverable: 'Dockerfile + run có workspace mount, env, resource limit, timeout, dọn sạch sau run.',
      labIds: ['lab-cli-07', 'lab-cli-08'],
    },
  },
  {
    id: 'm7', index: 7,
    title: 'Testing, Debugging & Evaluation',
    overview: 'Kiểm chứng agent một cách hệ thống: unit/integration/e2e test, debugging & root cause analysis, logging/tracing/observability, benchmark & evaluation.',
    objectives: ['Viết test 3 tầng cho harness', 'Debug bằng quy trình reproduce→RCA', 'Structured logging + trace có correlation', 'Xây benchmark đo chất lượng agent'],
    lessons: m7Lessons,
    milestone: {
      id: 'ms7', title: 'Test & evaluation system cho harness',
      description: 'Build hệ thống test + benchmark: test cases cho component, evaluation chạy N task, report metrics.',
      deliverable: 'eval.py + report: success rate, failure patterns, latency, token efficiency.',
      labIds: ['lab-cli-06', 'lab-cli-10', 'lab-py-test-tool'],
    },
  },
  {
    id: 'm8', index: 8,
    title: 'Final Engineering Project: AI Agent Harness',
    overview: 'Tổng hợp toàn bộ: tích hợp mọi component thành agent harness hoàn chỉnh — planning, tool execution, state, verification, tracing, testing, benchmark, và engineering review.',
    objectives: ['Tích hợp mọi component qua composition root', 'Đạt tiêu chí reliability đo được', 'Test + benchmark + report', 'Bảo vệ quyết định kiến trúc'],
    lessons: m8Lessons,
    milestone: {
      id: 'ms8', title: 'AI Agent Harness v1.0',
      description: 'Hệ thống modular, tested, documented: task → plan → tools → execute → observe → recover → verify → kết quả tin cậy.',
      deliverable: 'Repo hoàn chỉnh: orchestration, executor, verifier, logger, tests, eval report, Dockerfile + architecture doc.',
      labIds: ['lab-cli-10'],
    },
  },
];

export function getModule(id: string): Module | undefined {
  return curriculum.find(m => m.id === id);
}
export function getLesson(id: string): Lesson | undefined {
  for (const m of curriculum) {
    const l = m.lessons.find(l => l.id === id);
    if (l) return l;
  }
  return undefined;
}
export function allLessons(): Lesson[] {
  return curriculum.flatMap(m => m.lessons);
}

// ── English translations: module overviews, objectives, milestones ──
const EN: Record<string, {
  overviewEn: string; objectivesEn: string[];
  ms: { titleEn: string; descriptionEn: string; deliverableEn: string };
}> = {
  m1: {
    overviewEn: 'How a program actually works: input → logic → output, state, control flow, functions — and how to read a system by its data flow, before AI enters the picture.',
    objectivesEn: [
      'Dissect the 5 components of every program',
      'Read and draw control flow + data flow',
      'Understand the Agent Loop as an ordinary program',
      'Build your first task processor',
    ],
    ms: {
      titleEn: 'Task Processor v1',
      descriptionEn: 'A program that takes a text task, picks a tool by rules, executes it, prints a trace, and returns a result.',
      deliverableEn: 'fake_agent.py runs ≥2 task types, traces 5 steps, does not crash on unfamiliar tasks.',
    },
  },
  m2: {
    overviewEn: 'Enough Python to read, write, and fix harness code deliberately: data types, collections, control flow, functions, classes, exceptions, files/JSON, async.',
    objectivesEn: ['Master data types & collections', 'Write functions/classes with clear responsibilities', 'Handle exceptions and files/JSON', 'Understand async/await for tool execution'],
    ms: {
      titleEn: 'Modular Python Task Processor',
      descriptionEn: 'Build a multi-file task processor: reusable functions, data structures, JSON config, proper exception handling.',
      deliverableEn: 'Project src/ + tests/, readable config.json, failing tool → error dict without crashing.',
    },
  },
  m3: {
    overviewEn: 'From working code to a maintainable system: requirements, components, separation of concerns, dependency & data flow, state management, repository structure, design patterns.',
    objectivesEn: ['Distinguish programming vs engineering', 'Split components by concern with clear interfaces', 'Trace data flow & the dependency graph', 'Design the harness architecture on paper'],
    ms: {
      titleEn: 'Harness architecture & skeleton',
      descriptionEn: 'Design the Agent Harness architecture + scaffold a modular Python repo skeleton for each component.',
      deliverableEn: 'Architecture diagram + repo skeleton (src/, tests/, config) with a responsibility docstring per module.',
    },
  },
  m4: {
    overviewEn: 'How programs communicate over HTTP/REST, authentication & secrets, and LLM API integration: messages, context window, structured output, tool calling.',
    objectivesEn: ['Explain HTTP request/response + status codes', 'Manage API keys safely via env vars', 'Integrate the LLM API: messages + structured output', 'Implement a validated tool-call protocol'],
    ms: {
      titleEn: 'LLM provider adapter',
      descriptionEn: 'Build an LLM adapter that takes a task → returns a validated decision (structured output), handling API errors/rate limits correctly.',
      deliverableEn: 'llm.py: ask(prompt)→decision dict, schema validation, retry/backoff, no hardcoded secrets.',
    },
  },
  m5: {
    overviewEn: 'Chatbot vs workflow vs agent; the full agent loop; planning & decomposition; tool registry/execution; state/memory/context; verification, reliability & recovery; single vs multi-agent.',
    objectivesEn: ['Know when you need an agent vs a workflow', 'Design an agent loop with complete stop conditions', 'Implement planner + executor + registry + verifier', 'Manage state/memory/context and reliability'],
    ms: {
      titleEn: 'Multi-step agent + verification',
      descriptionEn: 'Build an agent that runs a multi-step task using tools, and verifies the REAL result before declaring done.',
      deliverableEn: 'End-to-end run of a 3–5 tool_call task, verified with objective evidence, with a trace.',
    },
  },
  m6: {
    overviewEn: 'The environment agents execute in: processes, terminal & shell, filesystem & permissions, env vars, Docker images/containers, isolation, resource limits, timeouts.',
    objectivesEn: ['Explain processes/exit codes/stdin-out-err', 'Navigate the terminal + Linux filesystem', 'Package and run inside Docker with limits', 'Design an execution sandbox for tools'],
    ms: {
      titleEn: 'Agent task in a controlled container',
      descriptionEn: 'Understand and demonstrate an agent task executing inside a controlled container environment.',
      deliverableEn: 'Dockerfile + run with workspace mount, env, resource limits, timeout, clean teardown.',
    },
  },
  m7: {
    overviewEn: 'Verify agents systematically: unit/integration/e2e tests, debugging & root cause analysis, logging/tracing/observability, benchmarks & evaluation.',
    objectivesEn: ['Write 3-layer tests for the harness', 'Debug with a reproduce→RCA process', 'Structured logging + correlated traces', 'Build a benchmark measuring agent quality'],
    ms: {
      titleEn: 'Test & evaluation system for the harness',
      descriptionEn: 'Build a test + benchmark system: component test cases, an evaluation runner over N tasks, a metrics report.',
      deliverableEn: 'eval.py + report: success rate, failure patterns, latency, token efficiency.',
    },
  },
  m8: {
    overviewEn: 'Bringing it all together: integrating every component into a complete agent harness — planning, tool execution, state, verification, tracing, testing, benchmarks, and engineering review.',
    objectivesEn: ['Integrate all components via a composition root', 'Meet measurable reliability criteria', 'Test + benchmark + report', 'Defend architectural decisions'],
    ms: {
      titleEn: 'AI Agent Harness v1.0',
      descriptionEn: 'A modular, tested, documented system: task → plan → tools → execute → observe → recover → verify → trustworthy result.',
      deliverableEn: 'Complete repo: orchestration, executor, verifier, logger, tests, eval report, Dockerfile + architecture doc.',
    },
  },
};
for (const m of curriculum) {
  const t = EN[m.id];
  if (!t) continue;
  m.overviewEn = t.overviewEn;
  m.objectivesEn = t.objectivesEn;
  Object.assign(m.milestone, t.ms);
}
