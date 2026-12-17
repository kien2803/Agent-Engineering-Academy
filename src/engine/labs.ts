import type { Lab } from './types';

export const labs: Record<string, Lab> = {
  // ---------- M1 ----------
  'lab-ipo-sim': {
    id: 'lab-ipo-sim', moduleId: 'm1', kind: 'simulation',
    title: 'Simulation: vòng đời một request qua IPO pipeline',
    brief: 'Step qua từng giai đoạn của pipeline Input→Process→Output. Quan sát state thay đổi ở mỗi bước. Đây là bản thu nhỏ của cách agent xử lý task.',
    scenario: {
      diagramId: 'task-processor',
      steps: [
        { id: 's0', phase: 'INPUT', title: 'Nhận task',
          explanation: 'Chương trình nhận task dạng chuỗi text từ user. Chưa có gì được xử lý — dữ liệu chỉ là một string.',
          state: { task: '"Đếm số từ trong notes.txt"', parsed: null, result: null },
          activeNodes: ['tin'], activeEdges: [] },
        { id: 's1', phase: 'PLAN', title: 'parse_task() phân tích',
          explanation: 'Bộ não giả quét từ khóa: thấy "đếm" + "từ" → quyết định dùng tool word_count với path="notes.txt". Đây là BRANCH — if/else chọn đường đi.',
          state: { task: '"Đếm số từ..."', parsed: { tool: 'word_count', args: { path: 'notes.txt' } }, result: null },
          activeNodes: ['parse'], activeEdges: ['t1'] },
        { id: 's2', phase: 'ACT', title: 'Gọi tool qua registry',
          explanation: 'Executor tra TOOLS["word_count"] → gọi function. Function mở file (dependency!), đếm từ, trả dict kết quả.',
          state: { task: '"Đếm số từ..."', parsed: { tool: 'word_count', args: { path: 'notes.txt' } }, tool_running: 'word_count("notes.txt")', result: null },
          activeNodes: ['tools'], activeEdges: ['t2'] },
        { id: 's3', phase: 'OBSERVE', title: 'Nhận observation + ghi trace',
          explanation: 'Tool trả {"ok": true, "words": 42}. Trace log ghi lại cả plan lẫn kết quả — sau này bạn sẽ nhờ log này để debug.',
          state: { task: '"Đếm số từ..."', parsed: { tool: 'word_count', args: { path: 'notes.txt' } }, result: { ok: true, words: 42 }, trace: ['[INPUT]', '[PLAN]', '[ACT]', '[OBSERVE]'] },
          activeNodes: ['trace'], activeEdges: ['t4', 't5'] },
        { id: 's4', phase: 'OUTPUT', title: 'Sinh câu trả lời cuối',
          explanation: 'Chương trình format kết quả thành câu trả lời cho user và kết thúc. Toàn bộ pipeline: string → dict → dict → string.',
          state: { task: '"Đếm số từ..."', result: { ok: true, words: 42 }, answer: '"File notes.txt có 42 từ."' },
          activeNodes: ['out'], activeEdges: ['t3'] },
      ],
    },
  },

  'lab-agent-loop': {
    id: 'lab-agent-loop', moduleId: 'm1', kind: 'simulation',
    title: 'Simulation: Agent Loop với LLM ra quyết định',
    brief: 'Giờ thay parse_task bằng LLM thật (mô phỏng). Step qua 2 vòng lặp: vòng 1 LLM chọn tool, vòng 2 LLM tổng hợp câu trả lời. Chú ý state tích lũy qua các vòng.',
    scenario: {
      diagramId: 'agent-loop',
      steps: [
        { id: 's0', phase: 'INPUT', title: 'User giao task',
          explanation: 'User tương tác với Agent Loop (code), KHÔNG trực tiếp với LLM.',
          state: { task: '"Đọc notes.txt và tóm tắt"', observations: [], iteration: 0 },
          activeNodes: ['user'], activeEdges: ['a1'] },
        { id: 's1', phase: 'PLAN', title: 'Loop → LLM (vòng 1)',
          explanation: 'Loop build prompt = task + danh sách tool + state hiện tại, gửi cho LLM. Mỗi call là độc lập — LLM không nhớ gì, mọi context do harness gửi.',
          state: { task: '"Đọc notes.txt..."', observations: [], iteration: 1, prompt: 'task + tools: [read_file, word_count] + state' },
          activeNodes: ['loop', 'llm'], activeEdges: ['a2'] },
        { id: 's2', phase: 'DECIDE', title: 'LLM quyết định: gọi tool',
          explanation: 'LLM trả decision có cấu trúc: {"type":"tool_call","tool":"read_file","args":{"path":"notes.txt"}}. LLM không chạy gì cả — nó CHỌN.',
          state: { observations: [], iteration: 1, decision: { type: 'tool_call', tool: 'read_file', args: { path: 'notes.txt' } } },
          activeNodes: ['llm', 'loop'], activeEdges: ['a3'] },
        { id: 's3', phase: 'ACT', title: 'Executor chạy tool',
          explanation: 'Executor tra registry, mở file thật trên đĩa. Đây là chỗ exception/timeout xảy ra trong hệ thống thật.',
          state: { observations: [], iteration: 1, tool_running: 'read_file("notes.txt")' },
          activeNodes: ['tool', 'fs'], activeEdges: ['a4', 'a5', 'a6'] },
        { id: 's4', phase: 'OBSERVE', title: 'Observation → state',
          explanation: 'Executor trả nội dung file. Loop append vào state.observations — nếu quên bước này, LLM vòng sau không thấy gì (bug kinh điển).',
          state: { observations: ['"nội dung notes.txt: meeting notes, 3 action items..."'], iteration: 1 },
          activeNodes: ['tool', 'loop', 'state'], activeEdges: ['a7', 'a8'] },
        { id: 's5', phase: 'PLAN', title: 'Loop → LLM (vòng 2)',
          explanation: 'Prompt vòng 2 giờ CHỨA observation. State đọc lại → LLM thấy task + kết quả tool.',
          state: { observations: ['"nội dung notes.txt..."'], iteration: 2, prompt: 'task + state(observations)' },
          activeNodes: ['state', 'loop', 'llm'], activeEdges: ['a9', 'a2'] },
        { id: 's6', phase: 'DECIDE', title: 'LLM quyết định: final_answer',
          explanation: 'Có đủ dữ liệu → LLM trả {"type":"final_answer","text":"3 action items: ..."}. Điều kiện thoát của loop được thỏa.',
          state: { observations: ['"nội dung..."'], iteration: 2, decision: { type: 'final_answer', text: 'Tóm tắt: 3 action items...' } },
          activeNodes: ['llm', 'loop'], activeEdges: ['a3'] },
        { id: 's7', phase: 'OUTPUT', title: 'Trả kết quả cho user',
          explanation: 'Loop return final answer, kết thúc run. Trace hoàn chỉnh: INPUT→PLAN→DECIDE→ACT→OBSERVE→PLAN→DECIDE→OUTPUT.',
          state: { observations: ['"nội dung..."'], iteration: 2, answer: '"Tóm tắt: 3 action items..."' },
          activeNodes: ['loop', 'user'], activeEdges: ['a10'] },
      ],
    },
  },

  'lab-predict-vars': {
    id: 'lab-predict-vars', moduleId: 'm1', kind: 'predict',
    title: 'Predict the output: loop + dict + append',
    brief: 'Đọc code, chạy trong đầu, dự đoán output. Kỹ năng này = khả năng đọc code AI sinh ra trước khi chạy nó.',
    predict: {
      code: { lang: 'python', source: `state = {"observations": [], "iterations": 0}

tools = {"read_file": "ĐÃ ĐỌC FILE", "word_count": "ĐÃ ĐẾM TỪ"}

for call in ["read_file", "read_file", "word_count"]:
    state["observations"].append(tools[call])
    state["iterations"] += 1

print(state["iterations"], len(state["observations"]))
print(state["observations"][-1])` },
      question: 'Output của chương trình là gì?',
      options: [
        '3 3\nĐÃ ĐẾM TỪ',
        '3 2\nĐÃ ĐỌC FILE',
        '2 3\nĐÃ ĐẾM TỪ',
        '3 3\nĐÃ ĐỌC FILE',
      ],
      answer: 0,
      explanation: 'Loop chạy 3 lần → iterations=3, observations có 3 phần tử. Phần tử cuối (-1) là kết quả của call cuối "word_count" → "ĐÃ ĐẾM TỪ". Đây chính là cơ chế ghi observation của agent loop.',
    },
  },

  'lab-debug-wrong-file': {
    id: 'lab-debug-wrong-file', moduleId: 'm1', kind: 'debug',
    title: 'Debug: agent tóm tắt sai file',
    brief: 'User yêu cầu tóm tắt notes.txt nhưng agent trả về tóm tắt của todo.txt. Điều tra hệ thống: đọc log, chạy chẩn đoán, đặt giả thuyết, tìm root cause. Điểm số phụ thuộc vào QUÁ TRÌNH chẩn đoán của bạn.',
    debug: {
      symptom: 'User: "Đọc notes.txt và tóm tắt". Agent trả lời: "Tóm tắt: mua sữa, gọi điện cho mẹ, nộp báo cáo" — nội dung của todo.txt, không phải notes.txt.',
      artifacts: [
        { id: 'log', kind: 'log', title: 'Trace log của run',
          content: `[INPUT]   task = "Đọc notes.txt và tóm tắt"
[PLAN]    decision = {"type":"tool_call","tool":"read_file","args":{"path":"notes.txt"}}
[ACT]     executing read_file("notes.txt")
[OBSERVE] result = "mua sữa, gọi điện cho mẹ, nộp báo cáo"
[PLAN]    decision = {"type":"final_answer","text":"Tóm tắt: mua sữa..."}
[OUTPUT]  "Tóm tắt: mua sữa, gọi điện cho mẹ, nộp báo cáo"` },
        { id: 'fs', kind: 'fs', title: 'Filesystem listing',
          content: `working_dir/
  notes.txt   — "meeting 9h: launch checklist, budget review, hire plan"
  todo.txt    — "mua sữa, gọi điện cho mẹ, nộp báo cáo"` },
        { id: 'code', kind: 'code', title: 'Source: tools.py', hidden: true,
          content: `def read_file(path):
    # đọc file và trả nội dung
    with open("todo.txt", encoding="utf-8") as f:   # <-- ???
        return f.read()

# tham số 'path' được khai báo nhưng không bao giờ dùng` },
      ],
      diagnostics: [
        { id: 'd1', label: 'Kiểm tra args LLM sinh ra trong log',
          revealsInfo: 'Log [PLAN] cho thấy LLM sinh args đúng: {"path":"notes.txt"}. LLM KHÔNG sai — nó chọn đúng file. → Loại trừ giả thuyết "LLM hiểu sai task".' },
        { id: 'd2', label: 'Đọc code của tool read_file',
          revealsArtifactIds: ['code'],
          revealsInfo: 'Mở source của read_file để xem nó thực sự đọc gì.' },
        { id: 'd3', label: 'Kiểm tra prompt gửi cho LLM ở vòng 2',
          revealsInfo: 'Prompt chứa observation "mua sữa, gọi điện..." — LLM chỉ tóm tắt đúng những gì nó nhận được. → Loại trừ "LLM bỏ qua dữ liệu".' },
      ],
      hypotheses: [
        { id: 'h1', label: 'LLM hiểu sai task, chọn nhầm file',
          correct: false,
          feedback: 'Log [PLAN] cho thấy args={"path":"notes.txt"} — LLM chọn ĐÚNG. Triệu chứng nằm sau mắt xích LLM.' },
        { id: 'h2', label: 'Tool read_file đọc sai file dù nhận đúng path',
          correct: true,
          feedback: 'Đúng hướng: args đúng nhưng observation sai → mắt xích gãy nằm GIỮA "gọi tool" và "trả observation". Mở code của tool.' },
        { id: 'h3', label: 'LLM vòng 2 bỏ qua observation',
          correct: false,
          feedback: 'Observation LLM nhận được thực sự là nội dung todo.txt — nó tóm tắt trung thực. Lỗi xảy ra TRƯỚC khi dữ liệu tới LLM vòng 2.' },
      ],
      fixes: [
        { id: 'f1', label: 'Thêm ví dụ rõ hơn vào system prompt để LLM chọn đúng file',
          correct: false,
          feedback: 'LLM đã chọn đúng — sửa prompt không chữa được bug nằm ở executor.' },
        { id: 'f2', label: 'Sửa read_file: dùng đúng tham số path truyền vào thay vì đường dẫn hardcode',
          correct: true,
          feedback: 'Chính xác — read_file(path) đang bỏ qua tham số và mở "todo.txt" hardcode. Sửa thành open(path).' },
        { id: 'f3', label: 'Thêm bước verification để agent tự nhận ra file sai',
          correct: false,
          feedback: 'Verification là phòng thủ tốt, nhưng nó PHÁT HIỆN chứ không SỬA root cause. Câu hỏi yêu cầu sửa lỗi gốc.' },
      ],
      rootCause: 'read_file(path) hardcode open("todo.txt") — bỏ qua tham số path. Mắt xích gãy nằm trong tool implementation: args đúng đi vào, dữ liệu sai đi ra. Bài học: tin args trong log hơn tin giả định, và tool function cần test độc lập.',
    },
    // artifact injected when d2 is chosen:
    // (handled in DebugSim: artifact 'code' revealed by diagnostic)
  },

  'lab-python-taskproc': {
    id: 'lab-python-taskproc', moduleId: 'm1', kind: 'python',
    title: 'Milestone code: Task Processor (Python thật, WASM sandbox)',
    brief: 'Implement parse_task() và run_agent() cho task processor. Code chạy Python THẬT trong browser qua Pyodide (WebAssembly) — không server, hoàn toàn sandboxed. Test tự động kiểm tra kết quả.',
    python: {
      prompt: `Hoàn thiện 2 function:

1. parse_task(task) — "bộ não giả":
   - Nếu task chứa "đếm" → {"tool": "word_count", "args": {"path": "notes.txt"}}
   - Nếu task chứa "đọc" → {"tool": "read_file", "args": {"path": "notes.txt"}}
   - Ngược lại → None

2. run_agent(task) — in trace và trả answer:
   - [INPUT], [PLAN], [ACT], [OBSERVE], [OUTPUT] — mỗi dòng một print
   - Gọi tool qua dict TOOLS (registry), KHÔNG gọi trực tiếp
   - Nếu parse_task trả None → in [PLAN] "cannot parse" và return "Không hiểu task."
   - Trả về chuỗi: "File notes.txt có 42 từ." (word_count) hoặc nội dung file (read_file)`,
      starterCode: `# Tool functions — đã viết sẵn
def read_file(path):
    return {"ok": True, "content": "meeting notes: 3 action items"}

def word_count(path):
    return {"ok": True, "words": 42}

TOOLS = {"read_file": read_file, "word_count": word_count}

def parse_task(task):
    # TODO: bộ não giả — if/else theo từ khóa
    pass

def run_agent(task):
    # TODO: [INPUT] -> [PLAN] -> [ACT] -> [OBSERVE] -> [OUTPUT]
    pass

# ---- test driver: đừng sửa phần dưới ----
print(run_agent("Đếm số từ trong notes.txt"))
print(run_agent("Nấu ăn ngon"))`,
      expectedStdout: `[INPUT] task = "Đếm số từ trong notes.txt"`,
      tests: `# assert-based checks chạy sau khi code user thực thi
_r = parse_task("Đếm số từ trong notes.txt")
assert _r == {"tool": "word_count", "args": {"path": "notes.txt"}}, "parse_task phải trả dict tool+args"
assert parse_task("đọc notes.txt")["tool"] == "read_file"
assert parse_task("nấu ăn") is None, "task lạ phải trả None"
assert run_agent("nấu ăn") == "Không hiểu task.", "task lạ phải trả 'Không hiểu task.'"
assert "42" in run_agent("đếm từ notes.txt"), "word_count phải trả kết quả chứa 42"
print("ALL_TESTS_PASSED")`,
      hints: [
        'parse_task chỉ cần: if "đếm" in task: return {"tool": ..., "args": ...}',
        'Trong run_agent, gọi tool bằng TOOLS[decision["tool"]](**decision["args"])',
        '[OBSERVE] in ra kết quả tool trả về — in cả dict cũng được',
        'Nhớ check decision is None TRƯỚC khi gọi tool — đây là rẽ nhánh bảo vệ',
      ],
      explanation: 'Bạn vừa xây: rule-based planner (parse_task), tool registry (dict TOOLS), executor (gọi hàm qua registry), loop có guard clause (task lạ → thoát êm), và trace log. Module 5 sẽ thay parse_task bằng LLM call — mọi thứ khác giữ nguyên.',
    },
  },
};

export function getLab(id: string): Lab | undefined {
  return labs[id];
}
export function labsForModule(moduleId: string): Lab[] {
  return Object.values(labs).filter(l => l.moduleId === moduleId);
}
