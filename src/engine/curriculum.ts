import type { Lesson, Module } from './types';
import { m1Lessons } from './content-m1';

// Full 8-module curriculum. Module 1 is fully authored.
// Later modules are structured stubs (hasContent: false) — the learning map is
// real, content is authored progressively. Locked by prerequisites anyway.

function stub(id: string, moduleId: string, index: number, title: string,
  objectives: string[], connection: string): Lesson {
  return {
    id, moduleId, index, title, minutes: 30, objectives,
    sections: [], quiz: [], labIds: [], concepts: [],
    projectConnection: connection, hasContent: false,
  };
}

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
      labIds: ['lab-python-taskproc'],
    },
  },
  {
    id: 'm2', index: 2,
    title: 'Python Programming Fundamentals',
    overview: 'Đủ Python để đọc, viết và sửa code harness một cách có chủ đích: data types, collections, hàm, class, exception, file, JSON, async.',
    objectives: ['Thành thạo kiểu dữ liệu & collections', 'Viết function/class có trách nhiệm rõ', 'Xử lý exception và file/JSON', 'Hiểu async/await ở mức khái niệm'],
    lessons: [
      stub('m2-l1', 'm2', 1, 'Variables, data types & collections', ['Biến và kiểu dữ liệu cơ bản', 'List/dict cho state & tool registry'], 'State và registry của harness được xây bằng dict/list.'),
      stub('m2-l2', 'm2', 2, 'Functions, classes & modules', ['Hàm vs method', 'Class đóng gói component', 'Import & package'], 'Mỗi component harness là một class/module.'),
      stub('m2-l3', 'm2', 3, 'Exception handling & error recovery', ['try/except/finally', 'Biến lỗi thành observation', 'Khi nào retry, khi nào dừng'], 'Tool executor biến exception thành observation.'),
      stub('m2-l4', 'm2', 4, 'File I/O, JSON & serialization', ['Đọc/ghi file', 'JSON schema', 'Serialize state'], 'Tool args và trace log đều là JSON.'),
      stub('m2-l5', 'm2', 5, 'Async/await cho I/O song song', ['Event loop ở mức khái niệm', 'Khi nào cần async', 'Timeout & cancellation'], 'Chạy nhiều tool call đồng thời trong executor.'),
    ],
    milestone: {
      id: 'ms2', title: 'Modular task processor v2',
      description: 'Refactor milestone 1 thành modules riêng: tools.py, registry.py, loop.py — có exception handling và JSON config.',
      deliverable: 'App nhiều file, tool lỗi không làm crash loop, config đọc từ JSON.',
      labIds: [],
    },
  },
  {
    id: 'm3', index: 3,
    title: 'Software Engineering & System Architecture',
    overview: 'Từ code chạy được → hệ thống bảo trì được: components, separation of concerns, dependency, client-server, state management, repository structure, design patterns.',
    objectives: ['Đọc cấu trúc một repository', 'Phân tích data flow & control flow của hệ thống', 'Thiết kế kiến trúc harness trên giấy'],
    lessons: [
      stub('m3-l1', 'm3', 1, 'Components, modules & separation of concerns', ['Chia hệ thống theo trách nhiệm', 'Interface giữa components'], 'Tách planner/executor/verifier của harness.'),
      stub('m3-l2', 'm3', 2, 'Dependencies & data flow', ['Dependency graph', 'Coupling vs cohesion', 'Client/server'], 'Bản đồ dependency của harness.'),
      stub('m3-l3', 'm3', 3, 'State management & sync/async', ['Vòng đời state', 'Bất đồng bộ trong hệ thống'], 'Execution state của một agent run.'),
      stub('m3-l4', 'm3', 4, 'Đọc repository & design patterns cơ bản', ['Cấu trúc thư mục chuẩn', 'Registry, Strategy, Adapter'], 'Skeleton project cho harness.'),
    ],
    milestone: {
      id: 'ms3', title: 'Harness architecture & skeleton',
      description: 'Vẽ architecture diagram + dựng skeleton repo với module rỗng cho từng component.',
      deliverable: 'Diagram + repo skeleton, mỗi module có docstring trách nhiệm.',
      labIds: [],
    },
  },
  {
    id: 'm4', index: 4,
    title: 'API, HTTP & LLM Integration',
    overview: 'Cách chương trình giao tiếp qua HTTP/REST, authentication, và tích hợp LLM API: prompt, structured output, tool calling, token & context window.',
    objectives: ['Gọi REST API bằng Python', 'Quản lý API key qua env vars', 'Làm LLM trả structured output / tool call'],
    lessons: [
      stub('m4-l1', 'm4', 1, 'HTTP, REST & JSON qua mạng', ['Request/response lifecycle', 'Status code & headers'], 'Mọi LLM call là một HTTP request.'),
      stub('m4-l2', 'm4', 2, 'Authentication & secrets', ['API key, env var', 'Không commit secrets'], 'Cấu hình provider cho harness.'),
      stub('m4-l3', 'm4', 3, 'LLM API, prompt & context window', ['Messages format', 'Token & cost', 'System prompt'], 'ask_llm() của harness.'),
      stub('m4-l4', 'm4', 4, 'Structured output & tool calling', ['JSON schema output', 'Function/tool calling protocol'], 'LLM trả tool_call object cho loop.'),
    ],
    milestone: {
      id: 'ms4', title: 'LLM integration module',
      description: 'Module ask_llm() thật: gửi prompt, parse structured decision, handle API errors.',
      deliverable: 'llm.py gọi API thật hoặc mock provider, trả decision có schema.',
      labIds: [],
    },
  },
  {
    id: 'm5', index: 5,
    title: 'AI Agent Architecture',
    overview: 'Chatbot vs workflow vs agent; agent loop đầy đủ; planning, tool selection, observation, memory, verification, error recovery, single vs multi-agent.',
    objectives: ['Thiết kế agent loop production-grade', 'Implement planner + executor + verifier', 'Error recovery & reliability'],
    lessons: [
      stub('m5-l1', 'm5', 1, 'Chatbot, workflow hay agent?', ['Phân biệt 3 kiến trúc', 'Khi nào cần agent'], 'Quyết định kiến trúc cho harness.'),
      stub('m5-l2', 'm5', 2, 'Planning & task decomposition', ['Chia task thành steps', 'Plan có cấu trúc'], 'Planner component.'),
      stub('m5-l3', 'm5', 3, 'Tool selection, execution & observation', ['Chọn tool đúng', 'Chuẩn hóa observation'], 'Executor + registry nâng cấp.'),
      stub('m5-l4', 'm5', 4, 'Memory, verification & error recovery', ['Short/long memory', 'Verify outcome thật', 'Retry & fallback'], 'Verifier component + reliability.'),
      stub('m5-l5', 'm5', 5, 'Single vs multi-agent', ['Orchestrator-worker', 'Khi nào multi-agent là overkill'], 'Mở rộng kiến trúc.'),
    ],
    milestone: {
      id: 'ms5', title: 'Agent hoàn chỉnh nhiệm vụ nhiều bước',
      description: 'Agent tự plan, gọi nhiều tool liên tiếp, verify kết quả thật trước khi trả lời.',
      deliverable: 'Run end-to-end một task 3-5 bước có verification.',
      labIds: [],
    },
  },
  {
    id: 'm6', index: 6,
    title: 'Operating Systems, Linux & Docker',
    overview: 'Môi trường agent thực thi: process, terminal, filesystem, permissions, env vars, Docker containers, isolation, resource limits, timeout.',
    objectives: ['Điều hướng Linux bằng terminal', 'Đóng gói agent vào Docker', 'Isolation & resource limits cho tool execution'],
    lessons: [
      stub('m6-l1', 'm6', 1, 'OS, process & terminal', ['Process/thread', 'Shell & lệnh cơ bản'], 'Executor chạy process con.'),
      stub('m6-l2', 'm6', 2, 'Filesystem, permissions & env vars', ['Path, quyền', 'Env var cho secrets'], 'Tool đọc/ghi file, cấu hình API key.'),
      stub('m6-l3', 'm6', 3, 'Docker & container isolation', ['Image/container', 'Dockerfile', 'Resource limits & timeout'], 'Sandbox cho tool execution.'),
    ],
    milestone: {
      id: 'ms6', title: 'Agent trong Docker',
      description: 'Chạy agent + tool execution trong container có giới hạn tài nguyên và timeout.',
      deliverable: 'Dockerfile + run script, tool bị treo bị kill đúng hạn.',
      labIds: [],
    },
  },
  {
    id: 'm7', index: 7,
    title: 'Testing, Debugging & Evaluation',
    overview: 'Kiểm chứng agent một cách hệ thống: unit/integration/e2e test, logging, tracing, root cause analysis, benchmark accuracy/reliability/token efficiency.',
    objectives: ['Viết test cho từng component', 'Root cause analysis có hệ thống', 'Xây benchmark đo chất lượng agent'],
    lessons: [
      stub('m7-l1', 'm7', 1, 'Testing: unit → integration → e2e', ['Test pyramid', 'Mock LLM để test'], 'Test suite cho harness.'),
      stub('m7-l2', 'm7', 2, 'Logging, tracing & root cause analysis', ['Structured logging', 'Trace một run', 'RCA'], 'Hệ thống trace của harness.'),
      stub('m7-l3', 'm7', 3, 'Benchmark & evaluation', ['Task success rate', 'Reliability, token efficiency', 'Eval harness'], 'Benchmark cho agent.'),
    ],
    milestone: {
      id: 'ms7', title: 'Evaluation system',
      description: 'Bộ benchmark chạy N task, đo success rate, stability và token usage.',
      deliverable: 'eval.py + report cho ≥5 task mẫu.',
      labIds: [],
    },
  },
  {
    id: 'm8', index: 8,
    title: 'Final Project: AI Agent Harness',
    overview: 'Tổng hợp toàn bộ: agent harness hoàn chỉnh với planning, tool execution sandboxed, verification, tracing, testing, benchmark và Docker.',
    objectives: ['Tích hợp mọi component', 'Đạt tiêu chí reliability có đo được', 'Viết architecture report'],
    lessons: [
      stub('m8-l1', 'm8', 1, 'Tích hợp & hardening', ['Nối mọi module', 'Xử lý edge cases'], 'Hoàn thiện harness.'),
      stub('m8-l2', 'm8', 2, 'Evaluation report & retrospection', ['Phân tích benchmark', 'Quyết định trade-off'], 'Báo cáo kỹ thuật cuối.'),
    ],
    milestone: {
      id: 'ms8', title: 'AI Agent Harness v1.0',
      description: 'Hệ thống nhận task → plan → tools → execute → observe → recover → verify → trả kết quả tin cậy, kèm test suite và benchmark report.',
      deliverable: 'Repo hoàn chỉnh: orchestration, sandboxed executor, verifier, logger, tests, eval report, Dockerfile.',
      labIds: [],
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
