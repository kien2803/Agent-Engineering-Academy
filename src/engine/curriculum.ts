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
