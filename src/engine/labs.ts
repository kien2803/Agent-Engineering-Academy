import type { Lab } from './types';
import { cliExercises } from './cli-labs';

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

  // ---------- M2: Python fundamentals labs ----------
  'lab-py-state-dict': {
    id: 'lab-py-state-dict', moduleId: 'm2', kind: 'python',
    title: 'Thao tác Agent State bằng dict & list',
    brief: 'Làm việc trực tiếp trên state dict + observations list — đúng cấu trúc harness sẽ dùng. Python thật qua Pyodide.',
    python: {
      prompt: `Hoàn thiện các function thao tác agent state:

1. init_state(task) → {"task": task, "iterations": 0, "observations": [], "status": "RUNNING"}

2. add_observation(state, obs) — append obs vào state["observations"], tăng iterations lên 1, return state

3. summarize(state) → chuỗi "task | i=<n> | obs=<m> | <status>"

4. snapshot(state) → trả BẢN SAO ĐỘC LẬP (deep copy) — sửa bản sao không đổi gốc`,
      starterCode: `import copy

def init_state(task):
    pass  # TODO

def add_observation(state, obs):
    pass  # TODO: append + tăng iterations

def summarize(state):
    pass  # TODO: "task | i=<n> | obs=<m> | <status>"

def snapshot(state):
    pass  # TODO: deep copy`,
      expectedStdout: '',
      tests: `s = init_state("đọc file")
assert s == {"task": "đọc file", "iterations": 0, "observations": [], "status": "RUNNING"}
s = add_observation(s, {"ok": True})
s = add_observation(s, {"ok": False, "error": "timeout"})
assert s["iterations"] == 2 and len(s["observations"]) == 2
assert summarize(s) == "đọc file | i=2 | obs=2 | RUNNING"
snap = snapshot(s)
snap["observations"].append("hack")
assert len(s["observations"]) == 2, "snapshot phải độc lập với gốc"
print("ALL_TESTS_PASSED")`,
      hints: [
        'init_state chỉ là return một dict literal với 4 key.',
        'add_observation: state["observations"].append(obs) rồi state["iterations"] += 1.',
        'summarize dùng f-string: f"{s["task"]} | i={s["iterations"]} | ..."',
        'snapshot cần copy.deepcopy(state) — .copy() nông không đủ vì observations là list lồng.',
      ],
      explanation: 'Đây chính là state dict + observations list của harness: init → append mỗi iteration → snapshot để lưu. Deep copy quan trọng khi bạn muốn "undo" hoặc giữ lịch sử.',
    },
  },

  'lab-py-agent-loop': {
    id: 'lab-py-agent-loop', moduleId: 'm2', kind: 'python',
    title: 'Agent loop có budget & guard',
    brief: 'Implement vòng lặp while có max_iterations + guard clause — cấu trúc thật của loop.py trong harness.',
    python: {
      prompt: `Implement run_agent(task) — agent loop an toàn:

- Lặp tối đa MAX_ITERATIONS vòng (biến toàn cục có sẵn)
- Mỗi vòng gọi ask_llm(state) (đã viết sẵn — trả decision dict)
- decision["type"] == "final_answer" → return decision["text"]
- decision["type"] == "tool_call" → executor.run(decision) (có sẵn), append kết quả vào state["observations"]
- decision type khác → append {"error": "invalid"} vào observations, continue
- Hết budget → return "Hết ngân sách lặp."`,
      starterCode: `MAX_ITERATIONS = 5

# LLM giả: vòng 1-2 trả tool_call, vòng 3 trả final_answer
_calls = {"n": 0}
def ask_llm(state):
    _calls["n"] += 1
    if _calls["n"] < 3:
        return {"type": "tool_call", "tool": "ping", "args": {}}
    return {"type": "final_answer", "text": "Xong sau %d vòng." % _calls["n"]}

class _Exec:
    def run(self, d): return {"ok": True, "tool": d["tool"]}
executor = _Exec()

def run_agent(task):
    state = {"task": task, "observations": [], "i": 0}
    # TODO: while có budget + guard + final_answer branch
    pass

# ---- test driver: đừng sửa phần dưới ----
print(run_agent("đếm file"))`,
      expectedStdout: 'Xong sau 3 vòng.',
      tests: `out = run_agent("test")
assert out == "Xong sau 3 vòng.", f"got: {out}"
# LLM luôn tool_call → phải dừng ở budget
_calls["n"] = -999  # hack: make ask_llm never reach final_answer
def _always_tool(state): return {"type": "tool_call", "tool": "ping", "args": {}}
_orig = ask_llm
globals()["ask_llm"] = _always_tool
out2 = run_agent("test2")
assert out2 == "Hết ngân sách lặp.", f"budget fail: {out2}"
print("ALL_TESTS_PASSED")`,
      hints: [
        'while state["i"] < MAX_ITERATIONS: — và nhớ state["i"] += 1 mỗi vòng.',
        'Kiểm tra type trước: if type=="final_answer" return; if type=="tool_call" execute; else ghi invalid.',
        'Sau while (hết budget) mới return "Hết ngân sách lặp." — đừng return trong loop.',
        'Guard clause: xử lý nhánh lạ TRƯỚC, nhánh chính sau — tránh else lồng.',
      ],
      explanation: 'Đây là xương sống của loop.py: budget check → LLM → branch theo decision → ghi observation → lặp. Ba lớp an toàn: final_answer thoát êm, guard bắt decision lạ, max_iterations chốt chặn cuối.',
    },
  },

  'lab-predict-scope': {
    id: 'lab-predict-scope', moduleId: 'm2', kind: 'predict',
    title: 'Predict: scope, return & side effect',
    brief: 'Đọc code và đoán output — kiểm tra hiểu biết về scope biến, return value và mutation qua tham chiếu.',
    predict: {
      code: { lang: 'python', source: `count = 0          # global

def bump():
    count = 5          # biến LOCAL mới — không đụng global!
    return count

def add_obs(obs, item):
    obs.append(item)   # sửa list TRUYỀN VÀO — side effect

observations = []
add_obs(observations, "first")
x = bump()

print(count, x, len(observations))` },
      question: 'Output là gì?',
      options: ['5 5 1', '0 5 1', '5 5 0', '0 5 0'],
      answer: 1,
      explanation: 'count=5 trong bump() là biến local — global count vẫn 0. add_obs sửa list qua tham chiếu → len=1. Đây là khác biệt "gán biến" (local) vs "mutate object chia sẻ" (side effect).',
    },
  },

  'lab-py-tool-class': {
    id: 'lab-py-tool-class', moduleId: 'm2', kind: 'python',
    title: 'Tool class + Registry bằng OOP',
    brief: 'Xây một ToolRegistry + Executor bằng class và composition — bản thu nhỏ của kiến trúc harness.',
    python: {
      prompt: `Implement 2 class:

1. Registry — __init__ tạo self._tools={}; register(name, fn); get(name) trả fn hoặc None; names() trả list tên.

2. Executor — __init__(registry) (composition!); run(name, args):
   - tool không tồn tại → {"ok": False, "error": "unknown_tool"}
   - tool raise exception → {"ok": False, "error": str(e)}
   - thành công → {"ok": True, "result": <giá trị>}`,
      starterCode: `def read_file(path):
    return "content of " + path

def bad_tool():
    raise RuntimeError("boom")

class Registry:
    # TODO
    pass

class Executor:
    # TODO: __init__(registry), run(name, args)
    pass`,
      expectedStdout: '',
      tests: `reg = Registry()
reg.register("read_file", read_file)
reg.register("bad", bad_tool)
assert reg.get("read_file") is read_file
assert reg.get("nope") is None
assert "read_file" in reg.names()
ex = Executor(reg)
assert ex.run("read_file", {"path": "a.txt"}) == {"ok": True, "result": "content of a.txt"}
r = ex.run("nope", {})
assert r["ok"] == False and r["error"] == "unknown_tool"
r2 = ex.run("bad", {})
assert r2["ok"] == False and "boom" in r2["error"]
print("ALL_TESTS_PASSED")`,
      hints: [
        'Registry chỉ là wrapper quanh dict: self._tools[name] = fn.',
        'Executor giữ registry qua self.registry = registry trong __init__.',
        'run(): lấy fn = self.registry.get(name); check None trước; bọc try/except quanh fn(**args).',
        'Contract của run(): LUÔN trả dict — không exception nào lọt ra ngoài.',
      ],
      explanation: 'Registry (dữ liệu) + Executor (hành vi) tách biệt qua composition — Executor inject Registry, không tự tạo. Đổi registry không đụng Executor = test được bằng mock.',
    },
  },

  'lab-py-error-obs': {
    id: 'lab-py-error-obs', moduleId: 'm2', kind: 'python',
    title: 'Exception → error observation',
    brief: 'Implement execute_tool với contract "error as data": mọi sự cố thành dict {"ok": false, ...} có phân loại.',
    python: {
      prompt: `Implement execute_tool(registry, name, args) — contract: LUÔN trả dict.

- name không có trong registry → {"ok": False, "error": "unknown_tool", "valid": <list tên>}
- fn raise FileNotFoundError → {"ok": False, "error": "file_not_found", "retryable": False}
- fn raise TimeoutError → {"ok": False, "error": "timeout", "retryable": True}
- fn raise lỗi khác → {"ok": False, "error": "unexpected", "detail": str(e)}
- thành công → {"ok": True, "result": ...}`,
      starterCode: `def read_file(path):
    with open(path) as f: return f.read()

def slow():
    raise TimeoutError("30s")

def weird():
    raise ValueError("???")

REGISTRY = {"read_file": read_file, "slow": slow, "weird": weird}

def execute_tool(registry, name, args):
    pass  # TODO: 3 tầng — unknown / typed errors / catch-all`,
      expectedStdout: '',
      tests: `r = execute_tool(REGISTRY, "ghost", {})
assert r["ok"] == False and r["error"] == "unknown_tool" and "read_file" in r["valid"]
r = execute_tool(REGISTRY, "read_file", {"path": "ghost.txt"})
assert r["ok"] == False and r["error"] == "file_not_found" and r["retryable"] == False
r = execute_tool(REGISTRY, "slow", {})
assert r["error"] == "timeout" and r["retryable"] == True
r = execute_tool(REGISTRY, "weird", {})
assert r["error"] == "unexpected"
print("ALL_TESTS_PASSED")`,
      hints: [
        'Check registry trước: if name not in registry → unknown_tool kèm list(registry).',
        'Thứ tự except: FileNotFoundError, TimeoutError, rồi Exception cuối cùng.',
        'retryable=True chỉ cho lỗi TRANSIENT (timeout); file_not_found là deterministic → False.',
        'try chỉ bọc phần fn(**args) — đừng bọc cả hàm.',
      ],
      explanation: 'Đây là contract cốt lõi của executor.py: biến exception thành observation có phân loại retryable. LLM đọc error type để quyết định retry hay đổi hướng — error as data, không crash.',
    },
  },

  'lab-py-json-state': {
    id: 'lab-py-json-state', moduleId: 'm2', kind: 'python',
    title: 'Serialize state ra JSON + trace JSONL',
    brief: 'json.dumps/load cho state snapshot; viết trace event dạng JSONL — đúng 2 vai trò JSON của harness.',
    python: {
      prompt: `Implement 3 function (dùng json module):

1. state_to_json(state) → string JSON của state dict
2. json_to_state(text) → dict; JSON hỏng → trả {"observations": [], "i": 0} (bắt lỗi, không crash)
3. trace_line(event) → một DÒNG JSONL: json.dumps(event) + "\\n"`,
      starterCode: `import json

def state_to_json(state):
    pass

def json_to_state(text):
    pass

def trace_line(event):
    pass`,
      expectedStdout: '',
      tests: `s = {"task": "t", "i": 2, "observations": [{"ok": True}]}
j = state_to_json(s)
assert json.loads(j) == s, "round-trip phải giữ nguyên dữ liệu"
assert json_to_state(j) == s
assert json_to_state("not json {{{") == {"observations": [], "i": 0}
line = trace_line({"event": "tool_call", "iter": 1})
assert line.endswith("\\n") and json.loads(line.strip())["event"] == "tool_call"
print("ALL_TESTS_PASSED")`,
      hints: [
        'state_to_json = json.dumps(state); json_to_state = json.loads(text) bọc try/except.',
        'Bắt json.JSONDecodeError (hoặc ValueError) → trả default dict.',
        'trace_line = json.dumps(event) + "\\n" — mỗi event một dòng độc lập.',
        'JSONL cho phép append mà không đọc lại toàn bộ file — lý do trace dùng nó.',
      ],
      explanation: 'Ba vai trò JSON trong harness: config (đọc vào), snapshot (ghi-đọc hai chiều), trace (JSONL append-only). json_to_state bọc lỗi = state corrupt không crash run mới.',
    },
  },

  'lab-predict-async': {
    id: 'lab-predict-async', moduleId: 'm2', kind: 'predict',
    title: 'Predict: thứ tự output của async code',
    brief: '"Chạy event loop trong đầu" — đoán thứ tự print khi coroutine nhường nhau tại await.',
    predict: {
      code: { lang: 'python', source: `import asyncio

async def job(name, delay):
    print("start", name)
    await asyncio.sleep(delay)     # nhường luồng ở đây
    print("end", name)

async def main():
    await asyncio.gather(job("A", 2), job("B", 1))
    print("done")

asyncio.run(main())` },
      question: 'Thứ tự output là gì?',
      options: [
        'start A, end A, start B, end B, done',
        'start A, start B, end B, end A, done',
        'start A, start B, end A, end B, done',
        'start B, end B, start A, end A, done',
      ],
      answer: 1,
      explanation: 'gather chạy song song: cả hai start trước. A sleep 2s nhường luồng → B sleep 1s xong TRƯỚC (end B), rồi end A. done cuối cùng. Đây là bản chất "chờ song song = max(t1,t2), không phải t1+t2".',
    },
  },

  // ---------- M3: architecture labs ----------
  'lab-predict-state': {
    id: 'lab-predict-state', moduleId: 'm3', kind: 'predict',
    title: 'Predict: state machine của agent run',
    brief: 'Chạy state machine trong đầu — đoán trạng thái cuối cùng qua chuỗi transition.',
    predict: {
      code: { lang: 'python', source: `def transition(status, event):
    match status, event:
        case "RUNNING", "observation":  return "RUNNING"
        case "RUNNING", "final_answer": return "VERIFYING"
        case "VERIFYING", "pass":       return "DONE"
        case "VERIFYING", "fail":       return "RUNNING"
        case "RUNNING", "timeout":      return "TIMEOUT"
        case _, _:                      return "INVALID"

status = "RUNNING"
for ev in ["observation", "final_answer", "fail", "observation", "final_answer", "pass"]:
    status = transition(status, ev)

print(status)` },
      question: 'Trạng thái cuối cùng là gì?',
      options: ['DONE', 'RUNNING', 'VERIFYING', 'TIMEOUT'],
      answer: 0,
      explanation: 'RUNNING →(obs)→ RUNNING →(final)→ VERIFYING →(fail)→ RUNNING →(obs)→ RUNNING →(final)→ VERIFYING →(pass)→ DONE. Verify fail quay về RUNNING — vòng "thử lại trong budget" thật của agent.',
    },
  },

  // ---------- M4: LLM integration lab ----------
  'lab-py-llm-decision': {
    id: 'lab-py-llm-decision', moduleId: 'm4', kind: 'python',
    title: 'Parse & validate decision từ LLM output',
    brief: 'Implement parse_decision: trích JSON từ output LLM (có text thừa), validate schema + semantics — nửa sau của LLM Client.',
    python: {
      prompt: `Implement parse_decision(raw, valid_tools) → dict:

- raw không chứa JSON parse được → {"ok": False, "error": "invalid_json"}
- type không trong ["tool_call","final_answer"] → {"ok": False, "error": "bad_type"}
- tool_call với tool không trong valid_tools → {"ok": False, "error": "unknown_tool"}
- tool_call với args không phải dict → {"ok": False, "error": "bad_args"}
- final_answer với text không phải str → {"ok": False, "error": "bad_answer"}
- hợp lệ → {"ok": True, "decision": <dict đã parse>}

Gợi ý: LLM hay quấn text quanh JSON — trích từ '{' đầu đến '}' cuối.`,
      starterCode: `import json

def parse_decision(raw, valid_tools):
    # TODO: extract -> json.loads -> validate schema -> validate semantics
    pass`,
      expectedStdout: '',
      tests: `VT = ["read_file", "write_file"]
r = parse_decision('{"type":"final_answer","text":"done"}', VT)
assert r == {"ok": True, "decision": {"type": "final_answer", "text": "done"}}
r = parse_decision('Sure! {"type":"tool_call","tool":"read_file","args":{"path":"a"}} — hope this helps', VT)
assert r["ok"] == True and r["decision"]["tool"] == "read_file"
assert parse_decision("no json here", VT)["error"] == "invalid_json"
assert parse_decision('{"type":"dance"}', VT)["error"] == "bad_type"
assert parse_decision('{"type":"tool_call","tool":"hack","args":{}}', VT)["error"] == "unknown_tool"
assert parse_decision('{"type":"tool_call","tool":"read_file","args":"a.txt"}', VT)["error"] == "bad_args"
assert parse_decision('{"type":"final_answer","text":42}', VT)["error"] == "bad_answer"
print("ALL_TESTS_PASSED")`,
      hints: [
        'Trích JSON: start = raw.find("{"), end = raw.rfind("}") + 1 → json.loads(raw[start:end]).',
        'Ba tầng theo thứ tự: parse → schema (type + trường bắt buộc) → semantics (tool tồn tại, args là dict).',
        'Mỗi lỗi trả error KHÁC NHAU — LLM vòng sau cần biết sai chỗ nào để tự sửa.',
        'isinstance(d.get("args"), dict) — đừng chỉ check tồn tại.',
      ],
      explanation: 'Đây là nửa validate của LLM Client: output LLM không-tin-được → qua 3 tầng kiểm tra → decision an toàn cho executor. Mỗi lỗi có tên riêng để LLM tự phục hồi.',
    },
  },

  // ---------- M5: agent architecture labs ----------
  'lab-sim-agent-run': {
    id: 'lab-sim-agent-run', moduleId: 'm5', kind: 'simulation',
    title: 'Simulation: agent run với verify + budget',
    brief: 'Step qua một run đầy đủ: LLM chọn tool, executor chạy, observation tích lũy, verifier bắt false-claim, budget chốt chặn. Xem state chuyển qua từng phase.',
    scenario: {
      diagramId: 'agent-loop',
      steps: [
        { id: 's0', phase: 'INPUT', title: 'Task + budget khởi tạo',
          explanation: 'Run bắt đầu: state khởi tạo với task, observations rỗng, budget = 5 iterations. Orchestrator cấp ngân sách — không phải LLM.',
          state: { task: '"Đếm file .py trong src/"', observations: [], i: 0, budget: 5, status: 'RUNNING' },
          activeNodes: ['user', 'state'], activeEdges: ['a1'] },
        { id: 's1', phase: 'DECIDE', title: 'Vòng 1: LLM chọn tool',
          explanation: 'LLM nhận prompt (task + tools + state) → trả tool_call. Quyết định là của LLM; điều phối là của loop.',
          state: { i: 1, decision: { type: 'tool_call', tool: 'find', args: { pattern: '*.py', path: 'src/' } }, status: 'RUNNING' },
          activeNodes: ['loop', 'llm'], activeEdges: ['a2', 'a3'] },
        { id: 's2', phase: 'ACT+OBSERVE', title: 'Tool chạy → observation vào state',
          explanation: 'Executor chạy find → trả 12 file. Observation append vào state — LLM vòng sau sẽ THẤY nó.',
          state: { i: 1, observations: ['{"files": 12, "list": ["a.py","b.py",...] }'], status: 'RUNNING' },
          activeNodes: ['tool', 'state'], activeEdges: ['a4', 'a8'] },
        { id: 's3', phase: 'DECIDE', title: 'Vòng 2: LLM trả final_answer (sai!)',
          explanation: 'LLM tuyên bố "Có 10 file .py" — nhưng observation nói 12. Nếu tin luôn → FALSE SUCCESS.',
          state: { i: 2, decision: { type: 'final_answer', text: 'Có 10 file .py' }, status: 'VERIFYING' },
          activeNodes: ['llm', 'loop'], activeEdges: ['a3'] },
        { id: 's4', phase: 'VERIFY', title: 'Verifier bắt false claim',
          explanation: 'Verifier đối chiếu claim "10" với bằng chứng trong observations: "12". FAIL → ghi verify_failed observation, quay lại RUNNING trong budget.',
          state: { i: 2, verify: { pass: false, why: 'claimed 10 != observed 12' }, status: 'RUNNING' },
          activeNodes: ['state', 'loop'], activeEdges: ['a8'] },
        { id: 's5', phase: 'DECIDE', title: 'Vòng 3: LLM tự sửa',
          explanation: 'Vòng sau LLM thấy verify_failed + observation gốc → trả final_answer đúng "12 file". Verify lần này PASS.',
          state: { i: 3, decision: { type: 'final_answer', text: 'Có 12 file .py' }, verify: { pass: true }, status: 'DONE' },
          activeNodes: ['llm', 'loop'], activeEdges: ['a3', 'a10'] },
        { id: 's6', phase: 'OUTPUT', title: 'Kết thúc có lý do + trace',
          explanation: 'Run DONE với finish reason + trace đầy đủ 3 iterations. Nếu hết budget mà chưa verify pass → TIMEOUT êm, không treo.',
          state: { status: 'DONE', answer: '"Có 12 file .py"', iterations_used: 3, trace: '3 iters, 1 verify_fail, 1 tool_call' },
          activeNodes: ['loop', 'user'], activeEdges: ['a10'] },
      ],
    },
  },

  'lab-py-context-window': {
    id: 'lab-py-context-window', moduleId: 'm5', kind: 'python',
    title: 'Context builder: cắt + compact observations',
    brief: 'Viết build_messages: giữ system + task + K observation gần nhất, tóm tắt phần cũ, compact observation dài — kỹ năng quản context.',
    python: {
      prompt: `Implement hai function:

1. compact(obs, limit=80) — nếu str(obs) dài hơn limit: trả head + "...[{n} chars]" + tail (mỗi phần ~limit/2); ngắn thì trả nguyên.

2. build_messages(task, observations, keep=3) → list dict:
   - phần tử 0: {"role":"user","content":f"Task: {task}"}
   - nếu len(obs) > keep: thêm {"role":"user","content":f"Tom tat {n} buoc cu"} trước recent
   - sau đó mỗi observation trong keep cuối → {"role":"user","content": compact(o)}`,
      starterCode: `def compact(obs, limit=80):
    pass

def build_messages(task, observations, keep=3):
    pass`,
      expectedStdout: '',
      tests: `assert compact("ngắn") == "ngắn"
long = "x" * 200
c = compact(long)
assert len(c) < 200 and "chars" in c
msgs = build_messages("t", [{"i":1},{"i":2}])
assert msgs[0] == {"role": "user", "content": "Task: t"}
assert len(msgs) == 3  # task + 2 obs
msgs2 = build_messages("t", [{"i":n} for n in range(10)], keep=3)
assert msgs2[1]["content"].startswith("Tom tat"), "phải tóm tắt phần cũ"
assert len(msgs2) == 5  # task + summary + 3 recent
print("ALL_TESTS_PASSED")`,
      hints: [
        'compact: nếu len(str(obs)) <= limit trả nguyên; không thì head = s[:limit//2], tail = s[-limit//2:].',
        'build_messages: luôn mở bằng task message.',
        'Khi obs dài: summary message cho phần obs[:-keep], rồi compact từng cái trong obs[-keep:].',
        'Đếm kỹ: 1 task + 1 summary + keep recent = tổng.',
      ],
      explanation: 'Đây là Context Builder của harness: ngân sách context hữu hạn → giữ gần-nhất, tóm tắt cũ, compact dài. Quyết định "đưa gì vào prompt" = trí nhớ thật của agent.',
    },
  },

  // ---------- M7: testing lab ----------
  'lab-py-test-tool': {
    id: 'lab-py-test-tool', moduleId: 'm7', kind: 'python',
    title: 'Viết unit test cho executor (AAA)',
    brief: 'Tự viết test theo arrange-act-assert cho một executor — kỹ năng kiểm chứng component, không chỉ chạy code.',
    python: {
      prompt: `Executor và Registry đã viết sẵn. Hãy viết 3 unit test (function test_* chạy được):

- test_success: tool "add" trả {"ok": True, "result": 5} khi args {"a":2,"b":3}
- test_unknown: tool không có → {"ok": False, "error": "unknown_tool"}
- test_tool_error: tool raise → {"ok": False} và có key "error"

Mỗi test = arrange/act/assert. assert là bắt buộc — không assert = không test.`,
      starterCode: `class Registry:
    def __init__(self): self._t = {}
    def register(self, n, f): self._t[n] = f
    def get(self, n): return self._t.get(n)

class Executor:
    def __init__(self, reg): self.reg = reg
    def run(self, name, args):
        fn = self.reg.get(name)
        if fn is None: return {"ok": False, "error": "unknown_tool"}
        try: return {"ok": True, "result": fn(**args)}
        except Exception as e: return {"ok": False, "error": str(e)}

def add(a, b): return a + b
def boom(): raise RuntimeError("explode")

# TODO: viết 3 test functions
def test_success():
    pass
def test_unknown():
    pass
def test_tool_error():
    pass`,
      expectedStdout: '',
      tests: `# chạy các test user viết
for _t in [test_success, test_unknown, test_tool_error]:
    _t()   # raise nếu assert fail
# kiểm chứng test thật sự kiểm chứng (không phải pass rỗng):
import inspect
src = inspect.getsource(test_success) + inspect.getsource(test_unknown) + inspect.getsource(test_tool_error)
assert src.count("assert") >= 3, "mỗi test cần ít nhất một assert"
print("ALL_TESTS_PASSED")`,
      hints: [
        'Arrange: reg = Registry(); reg.register("add", add); ex = Executor(reg).',
        'Act: r = ex.run("add", {"a": 2, "b": 3}). Assert: r == {"ok": True, "result": 5}.',
        'test_unknown: ex.run("ghost", {}) → check r["ok"] == False.',
        'test_tool_error: register "boom" rồi run — kiểm có key "error".',
      ],
      explanation: 'Bạn vừa viết test cho component thật theo AAA — và meta-test kiểm chứng test của bạn thật sự assert (test phải kiểm chứng điều gì đó, không chỉ chạy không-lỗi).',
    },
  },

  // ---------- CLI labs (Virtual CLI — simulated shell) ----------
  'lab-cli-01': {
    id: 'lab-cli-01', moduleId: 'm1', kind: 'cli',
    title: 'CLI-01: Điều hướng một project',
    brief: 'Dùng pwd/ls/tree/cat/grep để "đọc" một repository lạ — xác định vị trí, cấu trúc, entry point. Virtual CLI, filesystem mô phỏng.',
    cli: cliExercises['lab-cli-01'],
  },
  'lab-cli-02': {
    id: 'lab-cli-02', moduleId: 'm2', kind: 'cli',
    title: 'CLI-02: Dựng cấu trúc project',
    brief: 'Từ thư mục trống, dựng skeleton Agent Harness: src/, tests/, README, config.json — rồi tự kiểm chứng bằng tree.',
    cli: cliExercises['lab-cli-02'],
  },
  'lab-cli-03': {
    id: 'lab-cli-03', moduleId: 'm2', kind: 'cli',
    title: 'CLI-03: File & configuration lifecycle',
    brief: 'Backup → modify → verify một file config JSON; mv/archive; tạo .env.example. Quy trình vận hành config đúng chuẩn.',
    cli: cliExercises['lab-cli-03'],
  },
  'lab-cli-04': {
    id: 'lab-cli-04', moduleId: 'm4', kind: 'cli',
    title: 'CLI-04: Environment variables & secrets',
    brief: 'Đọc env, đặt biến môi trường mock bằng export, đảm bảo .env nằm trong .gitignore. Không có secret thật nào.',
    cli: cliExercises['lab-cli-04'],
  },
  'lab-cli-05': {
    id: 'lab-cli-05', moduleId: 'm3', kind: 'cli',
    title: 'CLI-05: Điều tra một Agent Harness repo',
    brief: 'find/grep/cat qua một harness thu nhỏ: tìm planner, registry, executor, verifier; đọc trace; trả lời bằng bằng chứng.',
    cli: cliExercises['lab-cli-05'],
  },
  'lab-cli-06': {
    id: 'lab-cli-06', moduleId: 'm5', kind: 'cli',
    title: 'CLI-06: Debug một agent hỏng',
    brief: 'Log → config → filesystem: tìm root cause của run fail, sửa state đúng, chạy verify.py để kiểm chứng.',
    cli: cliExercises['lab-cli-06'],
  },
  'lab-cli-07': {
    id: 'lab-cli-07', moduleId: 'm6', kind: 'cli',
    title: 'CLI-07: Process & permissions (simulated)',
    brief: 'ps/kill trên process mô phỏng, ls -l/chmod trên quyền file, chẩn đoán "Permission denied". Được ghi nhãn rõ là giả lập.',
    cli: cliExercises['lab-cli-07'],
  },
  'lab-cli-08': {
    id: 'lab-cli-08', moduleId: 'm6', kind: 'cli',
    title: 'CLI-08: Docker workflow (simulated)',
    brief: 'build → run → ps → logs → stop → rm trên engine Docker mô phỏng. Học lifecycle container mà không cần Docker thật.',
    cli: cliExercises['lab-cli-08'],
  },
  'lab-cli-09': {
    id: 'lab-cli-09', moduleId: 'm4', kind: 'cli',
    title: 'CLI-09: Mock API với curl',
    brief: 'Gọi các endpoint mock deterministic: đọc status code, JSON body, response lỗi, và cấu trúc tool_call của LLM.',
    cli: cliExercises['lab-cli-09'],
  },
  'lab-cli-10': {
    id: 'lab-cli-10', moduleId: 'm8', kind: 'cli',
    title: 'CLI-10: Final harness workspace',
    brief: 'Tổng hợp: sửa config sai, tạo .env, vá .gitignore, chạy eval script đến khi PASS — quy trình "đưa repo về green".',
    cli: cliExercises['lab-cli-10'],
  },
};

export function getLab(id: string): Lab | undefined {
  return labs[id];
}
export function labsForModule(moduleId: string): Lab[] {
  return Object.values(labs).filter(l => l.moduleId === moduleId);
}

// ── English translations ──────────────────────────────────────
import { applyLabEn, type LabEn } from './i18n';

const EN: Record<string, LabEn> = {
  'lab-ipo-sim': {
    titleEn: 'Simulation: the lifecycle of a request through the IPO pipeline',
    briefEn: 'Step through each stage of the Input→Process→Output pipeline. Watch the state change at every step. This is a miniature of how an agent processes a task.',
    scenarioSteps: [
      { titleEn: 'Receive the task', explanationEn: 'The program receives a task as a text string from the user. Nothing is processed yet — the data is just a string.' },
      { titleEn: 'parse_task() analyzes', explanationEn: 'The fake brain scans keywords: sees "đếm" (count) + "từ" (words) → decides to use the word_count tool with path="notes.txt". This is a BRANCH — if/else choosing the path.' },
      { titleEn: 'Call the tool via the registry', explanationEn: 'The executor looks up TOOLS["word_count"] → calls the function. The function opens a file (dependency!), counts words, returns a result dict.' },
      { titleEn: 'Receive observation + write trace', explanationEn: 'The tool returns {"ok": true, "words": 42}. The trace log records both plan and result — you\'ll rely on this log to debug later.' },
      { titleEn: 'Generate the final answer', explanationEn: 'The program formats the result into an answer for the user and finishes. The whole pipeline: string → dict → dict → string.' },
    ],
  },

  'lab-agent-loop': {
    titleEn: 'Simulation: Agent Loop with LLM decisions',
    briefEn: 'Now swap parse_task for a real LLM (simulated). Step through 2 iterations: round 1 the LLM picks a tool, round 2 it composes the answer. Watch the state accumulate across iterations.',
    scenarioSteps: [
      { titleEn: 'User hands over the task', explanationEn: 'The user interacts with the Agent Loop (code), NOT directly with the LLM.' },
      { titleEn: 'Loop → LLM (round 1)', explanationEn: 'The loop builds a prompt = task + tool list + current state, sends it to the LLM. Each call is independent — the LLM remembers nothing; all context is sent by the harness.' },
      { titleEn: 'LLM decides: call a tool', explanationEn: 'The LLM returns a structured decision: {"type":"tool_call","tool":"read_file","args":{"path":"notes.txt"}}. The LLM runs nothing — it CHOOSES.' },
      { titleEn: 'Executor runs the tool', explanationEn: 'The executor looks up the registry, opens the real file on disk. This is where exceptions/timeouts happen in a real system.' },
      { titleEn: 'Observation → state', explanationEn: 'The executor returns the file content. The loop appends it to state.observations — forget this step and the next-round LLM sees nothing (classic bug).' },
      { titleEn: 'Loop → LLM (round 2)', explanationEn: 'The round-2 prompt now CONTAINS the observation. State is re-read → the LLM sees task + tool result.' },
      { titleEn: 'LLM decides: final_answer', explanationEn: 'With enough data → the LLM returns {"type":"final_answer","text":"3 action items: ..."}. The loop\'s exit condition is met.' },
      { titleEn: 'Return the result to the user', explanationEn: 'The loop returns the final answer, ending the run. Complete trace: INPUT→PLAN→DECIDE→ACT→OBSERVE→PLAN→DECIDE→OUTPUT.' },
    ],
  },

  'lab-predict-vars': {
    titleEn: 'Predict the output: loop + dict + append',
    briefEn: 'Read the code, run it in your head, predict the output. This skill = the ability to read AI-generated code before running it.',
    predict: {
      questionEn: 'What is the program\'s output?',
      optionsEn: ['3 3\nĐÃ ĐẾM TỪ', '3 2\nĐÃ ĐỌC FILE', '2 3\nĐÃ ĐẾM TỪ', '3 3\nĐÃ ĐỌC FILE'],
      explanationEn: 'The loop runs 3 times → iterations=3, observations has 3 elements. The last element (-1) is the result of the final call "word_count" → "ĐÃ ĐẾM TỪ". This is exactly how the agent loop records observations.',
    },
  },

  'lab-debug-wrong-file': {
    titleEn: 'Debug: the agent summarizes the wrong file',
    briefEn: 'The user asked to summarize notes.txt but the agent returned a summary of todo.txt. Investigate the system: read logs, run diagnostics, form hypotheses, find the root cause. Your score depends on your DIAGNOSTIC PROCESS.',
    debug: {
      symptomEn: 'User: "Read notes.txt and summarize". Agent answers: "Summary: buy milk, call mom, submit report" — the contents of todo.txt, not notes.txt.',
      artifacts: [
        { titleEn: 'Run trace log', contentEn: `[INPUT]   task = "Read notes.txt and summarize"
[PLAN]    decision = {"type":"tool_call","tool":"read_file","args":{"path":"notes.txt"}}
[ACT]     executing read_file("notes.txt")
[OBSERVE] result = "buy milk, call mom, submit report"
[PLAN]    decision = {"type":"final_answer","text":"Summary: buy milk..."}
[OUTPUT]  "Summary: buy milk, call mom, submit report"` },
        { titleEn: 'Filesystem listing', contentEn: `working_dir/
  notes.txt   — "meeting 9am: launch checklist, budget review, hire plan"
  todo.txt    — "buy milk, call mom, submit report"` },
        { titleEn: 'Source: tools.py', contentEn: `def read_file(path):
    # read the file and return its content
    with open("todo.txt", encoding="utf-8") as f:   # <-- ???
        return f.read()

# the 'path' parameter is declared but never used` },
      ],
      diagnostics: [
        { labelEn: 'Check the args the LLM produced in the log', revealsInfoEn: 'The [PLAN] log shows the LLM produced correct args: {"path":"notes.txt"}. The LLM is NOT wrong — it picked the right file. → Rules out "the LLM misunderstood the task".' },
        { labelEn: 'Read the read_file tool\'s code', revealsInfoEn: 'Open the read_file source to see what it actually reads.' },
        { labelEn: 'Check the prompt sent to the LLM in round 2', revealsInfoEn: 'The prompt contains the observation "buy milk, call mom..." — the LLM only faithfully summarizes what it received. → Rules out "the LLM ignored the data".' },
      ],
      hypotheses: [
        { labelEn: 'The LLM misunderstood the task, picked the wrong file', feedbackEn: 'The [PLAN] log shows args={"path":"notes.txt"} — the LLM chose CORRECTLY. The symptom lies downstream of the LLM link.' },
        { labelEn: 'The read_file tool reads the wrong file despite the right path', feedbackEn: 'Right direction: correct args but a wrong observation → the broken link sits BETWEEN "call tool" and "return observation". Open the tool\'s code.' },
        { labelEn: 'The round-2 LLM ignored the observation', feedbackEn: 'The observation the LLM received really was todo.txt\'s content — it summarized faithfully. The error happened BEFORE data reached the round-2 LLM.' },
      ],
      fixes: [
        { labelEn: 'Add clearer examples to the system prompt so the LLM picks the right file', feedbackEn: 'The LLM already chose correctly — fixing the prompt can\'t cure a bug sitting in the executor.' },
        { labelEn: 'Fix read_file: use the passed-in path parameter instead of the hardcoded path', feedbackEn: 'Exactly — read_file(path) is ignoring its parameter and opening hardcoded "todo.txt". Fix it to open(path).' },
        { labelEn: 'Add a verification step so the agent notices the wrong file itself', feedbackEn: 'Verification is good defense, but it DETECTS rather than FIXES the root cause. The question asks for the root fix.' },
      ],
      rootCauseEn: 'read_file(path) hardcodes open("todo.txt") — ignoring the path parameter. The broken link sits inside the tool implementation: correct args go in, wrong data comes out. Lesson: trust the args in the log over assumptions, and tool functions need independent tests.',
    },
  },

  'lab-python-taskproc': {
    titleEn: 'Milestone code: Task Processor (real Python, WASM sandbox)',
    briefEn: 'Implement parse_task() and run_agent() for the task processor. Code runs REAL Python in the browser via Pyodide (WebAssembly) — no server, fully sandboxed. Tests check results automatically.',
    python: {
      promptEn: `Complete 2 functions:

1. parse_task(task) — the "fake brain":
   - If task contains "đếm" → {"tool": "word_count", "args": {"path": "notes.txt"}}
   - If task contains "đọc" → {"tool": "read_file", "args": {"path": "notes.txt"}}
   - Otherwise → None

2. run_agent(task) — print the trace and return the answer:
   - [INPUT], [PLAN], [ACT], [OBSERVE], [OUTPUT] — one print per line
   - Call the tool through the TOOLS dict (registry), NOT directly
   - If parse_task returns None → print [PLAN] "cannot parse" and return "Không hiểu task."
   - Return the string: "File notes.txt có 42 từ." (word_count) or the file content (read_file)`,
      hintsEn: [
        'parse_task only needs: if "đếm" in task: return {"tool": ..., "args": ...}',
        'In run_agent, call the tool via TOOLS[decision["tool"]](**decision["args"])',
        '[OBSERVE] prints the tool\'s result — printing the whole dict is fine',
        'Remember to check decision is None BEFORE calling the tool — this is the protective branch',
      ],
      explanationEn: 'You just built: a rule-based planner (parse_task), a tool registry (dict TOOLS), an executor (calling functions through the registry), a loop with a guard clause (unknown task → graceful exit), and a trace log. Module 5 will swap parse_task for an LLM call — everything else stays the same.',
    },
  },

  'lab-py-state-dict': {
    titleEn: 'Manipulate Agent State with dicts & lists',
    briefEn: 'Work directly on a state dict + observations list — the exact structure the harness uses. Real Python via Pyodide.',
    python: {
      promptEn: `Complete the agent-state functions:

1. init_state(task) → {"task": task, "iterations": 0, "observations": [], "status": "RUNNING"}

2. add_observation(state, obs) — append obs to state["observations"], increment iterations by 1, return state

3. summarize(state) → the string "task | i=<n> | obs=<m> | <status>"

4. snapshot(state) → return an INDEPENDENT COPY (deep copy) — mutating the copy must not affect the original`,
      hintsEn: [
        'init_state is just returning a dict literal with 4 keys.',
        'add_observation: state["observations"].append(obs) then state["iterations"] += 1.',
        'summarize uses an f-string: f"{s["task"]} | i={s["iterations"]} | ..."',
        'snapshot needs copy.deepcopy(state) — a shallow .copy() isn\'t enough because observations is a nested list.',
      ],
      explanationEn: 'This is literally the harness\'s state dict + observations list: init → append each iteration → snapshot for saving. Deep copy matters when you want "undo" or a history.',
    },
  },

  'lab-py-agent-loop': {
    titleEn: 'Agent loop with budget & guards',
    briefEn: 'Implement a while loop with max_iterations + guard clauses — the real structure of loop.py in the harness.',
    python: {
      promptEn: `Implement run_agent(task) — a safe agent loop:

- Loop at most MAX_ITERATIONS times (a provided global)
- Each round calls ask_llm(state) (provided — returns a decision dict)
- decision["type"] == "final_answer" → return decision["text"]
- decision["type"] == "tool_call" → executor.run(decision) (provided), append the result to state["observations"]
- any other type → append {"error": "invalid"} to observations, continue
- Out of budget → return "Hết ngân sách lặp."`,
      hintsEn: [
        'while state["i"] < MAX_ITERATIONS: — and remember state["i"] += 1 each round.',
        'Check the type first: if type=="final_answer" return; if type=="tool_call" execute; else record invalid.',
        'Return "Hết ngân sách lặp." only AFTER the while (budget exhausted) — don\'t return it inside the loop.',
        'Guard clause: handle the odd branch FIRST, the main branch after — avoids nested elses.',
      ],
      explanationEn: 'This is the backbone of loop.py: budget check → LLM → branch on decision → record observation → repeat. Three safety layers: final_answer exits gracefully, the guard catches weird decisions, max_iterations is the last backstop.',
    },
  },

  'lab-predict-scope': {
    titleEn: 'Predict: scope, return & side effects',
    briefEn: 'Read the code and predict the output — testing your understanding of variable scope, return values, and mutation through references.',
    predict: {
      questionEn: 'What is the output?',
      optionsEn: ['5 5 1', '0 5 1', '5 5 0', '0 5 0'],
      explanationEn: 'count=5 inside bump() is a LOCAL variable — global count stays 0. add_obs mutates the list through its reference → len=1. This is the difference between "assigning a variable" (local) and "mutating a shared object" (side effect).',
    },
  },

  'lab-py-tool-class': {
    titleEn: 'Tool class + Registry with OOP',
    briefEn: 'Build a ToolRegistry + Executor using classes and composition — a miniature of the harness architecture.',
    python: {
      promptEn: `Implement 2 classes:

1. Registry — __init__ creates self._tools={}; register(name, fn); get(name) returns fn or None; names() returns a list of names.

2. Executor — __init__(registry) (composition!); run(name, args):
   - tool doesn't exist → {"ok": False, "error": "unknown_tool"}
   - tool raises → {"ok": False, "error": str(e)}
   - success → {"ok": True, "result": <value>}`,
      hintsEn: [
        'Registry is just a wrapper around a dict: self._tools[name] = fn.',
        'Executor holds the registry via self.registry = registry in __init__.',
        'run(): get fn = self.registry.get(name); check None first; wrap try/except around fn(**args).',
        'run()\'s contract: ALWAYS return a dict — no exception escapes.',
      ],
      explanationEn: 'Registry (data) + Executor (behavior) separated through composition — the Executor is injected with the Registry, doesn\'t create it. Swap registries without touching the Executor = testable with mocks.',
    },
  },

  'lab-py-error-obs': {
    titleEn: 'Exception → error observation',
    briefEn: 'Implement execute_tool with the "error as data" contract: every failure becomes a classified {"ok": false, ...} dict.',
    python: {
      promptEn: `Implement execute_tool(registry, name, args) — contract: ALWAYS return a dict.

- name not in registry → {"ok": False, "error": "unknown_tool", "valid": <list of names>}
- fn raises FileNotFoundError → {"ok": False, "error": "file_not_found", "retryable": False}
- fn raises TimeoutError → {"ok": False, "error": "timeout", "retryable": True}
- fn raises anything else → {"ok": False, "error": "unexpected", "detail": str(e)}
- success → {"ok": True, "result": ...}`,
      hintsEn: [
        'Check the registry first: if name not in registry → unknown_tool with list(registry).',
        'except order: FileNotFoundError, TimeoutError, then Exception last.',
        'retryable=True only for TRANSIENT errors (timeout); file_not_found is deterministic → False.',
        'Wrap try around only the fn(**args) call — don\'t wrap the whole function.',
      ],
      explanationEn: 'This is executor.py\'s core contract: turn exceptions into classified observations with a retryable flag. The LLM reads the error type to decide retry vs change-approach — error as data, not crashes.',
    },
  },

  'lab-py-json-state': {
    titleEn: 'Serialize state to JSON + JSONL traces',
    briefEn: 'json.dumps/load for state snapshots; write trace events as JSONL — the two exact JSON roles in the harness.',
    python: {
      promptEn: `Implement 3 functions (using the json module):

1. state_to_json(state) → a JSON string of the state dict
2. json_to_state(text) → a dict; broken JSON → return {"observations": [], "i": 0} (catch the error, don\'t crash)
3. trace_line(event) → one LINE of JSONL: json.dumps(event) + "\\n"`,
      hintsEn: [
        'state_to_json = json.dumps(state); json_to_state = json.loads(text) wrapped in try/except.',
        'Catch json.JSONDecodeError (or ValueError) → return the default dict.',
        'trace_line = json.dumps(event) + "\\n" — each event one independent line.',
        'JSONL allows appending without re-reading the whole file — the reason traces use it.',
      ],
      explanationEn: 'JSON\'s three roles in the harness: config (read in), snapshot (write-read round-trip), trace (append-only JSONL). json_to_state catching errors = a corrupt state can\'t crash a new run.',
    },
  },

  'lab-predict-async': {
    titleEn: 'Predict: output order of async code',
    briefEn: '"Run the event loop in your head" — predict the print order as coroutines yield to each other at awaits.',
    predict: {
      questionEn: 'What is the output order?',
      optionsEn: [
        'start A, end A, start B, end B, done',
        'start A, start B, end B, end A, done',
        'start A, start B, end A, end B, done',
        'start B, end B, start A, end A, done',
      ],
      explanationEn: 'gather runs in parallel: both start first. A sleeps 2s yielding → B sleeps 1s finishing FIRST (end B), then end A. done last. This is the essence of "parallel waiting = max(t1,t2), not t1+t2".',
    },
  },

  'lab-predict-state': {
    titleEn: 'Predict: the agent run\'s state machine',
    briefEn: 'Run the state machine in your head — predict the final state through the transition chain.',
    predict: {
      questionEn: 'What is the final state?',
      optionsEn: ['DONE', 'RUNNING', 'VERIFYING', 'TIMEOUT'],
      explanationEn: 'RUNNING →(obs)→ RUNNING →(final)→ VERIFYING →(fail)→ RUNNING →(obs)→ RUNNING →(final)→ VERIFYING →(pass)→ DONE. A verify fail returns to RUNNING — the agent\'s real "retry within budget" loop.',
    },
  },

  'lab-py-llm-decision': {
    titleEn: 'Parse & validate a decision from LLM output',
    briefEn: 'Implement parse_decision: extract JSON from LLM output (with stray text), validate schema + semantics — the second half of the LLM Client.',
    python: {
      promptEn: `Implement parse_decision(raw, valid_tools) → dict:

- raw contains no parseable JSON → {"ok": False, "error": "invalid_json"}
- type not in ["tool_call","final_answer"] → {"ok": False, "error": "bad_type"}
- tool_call with a tool not in valid_tools → {"ok": False, "error": "unknown_tool"}
- tool_call with args not a dict → {"ok": False, "error": "bad_args"}
- final_answer with text not a str → {"ok": False, "error": "bad_answer"}
- valid → {"ok": True, "decision": <the parsed dict>}

Hint: LLMs often wrap text around JSON — extract from the first '{' to the last '}'.`,
      hintsEn: [
        'Extract JSON: start = raw.find("{"), end = raw.rfind("}") + 1 → json.loads(raw[start:end]).',
        'Three stages in order: parse → schema (type + required fields) → semantics (tool exists, args is a dict).',
        'Each error returns a DIFFERENT name — the next-round LLM needs to know what went wrong to self-fix.',
        'isinstance(d.get("args"), dict) — don\'t just check existence.',
      ],
      explanationEn: 'This is the LLM Client\'s validation half: untrusted LLM output → through 3 check stages → a safe decision for the executor. Each error has its own name so the LLM can self-recover.',
    },
  },

  'lab-sim-agent-run': {
    titleEn: 'Simulation: an agent run with verify + budget',
    briefEn: 'Step through a complete run: the LLM picks tools, the executor runs them, observations accumulate, the verifier catches a false claim, the budget backstops. Watch the state transition through every phase.',
    scenarioSteps: [
      { titleEn: 'Task + budget initialized', explanationEn: 'The run starts: state initialized with task, empty observations, budget = 5 iterations. The orchestrator grants the budget — not the LLM.' },
      { titleEn: 'Round 1: the LLM picks a tool', explanationEn: 'The LLM receives a prompt (task + tools + state) → returns a tool_call. Deciding is the LLM\'s job; coordinating is the loop\'s.' },
      { titleEn: 'Tool runs → observation into state', explanationEn: 'The executor runs find → returns 12 files. The observation appends to state — the next-round LLM will SEE it.' },
      { titleEn: 'Round 2: LLM returns final_answer (wrong!)', explanationEn: 'The LLM claims "10 .py files" — but the observation says 12. Trust it blindly → FALSE SUCCESS.' },
      { titleEn: 'Verifier catches the false claim', explanationEn: 'The verifier cross-checks the claim "10" against evidence in observations: "12". FAIL → records a verify_failed observation, back to RUNNING within budget.' },
      { titleEn: 'Round 3: the LLM self-corrects', explanationEn: 'Next round the LLM sees verify_failed + the original observation → returns the correct final_answer "12 files". Verify PASSes this time.' },
      { titleEn: 'Ends with a reason + trace', explanationEn: 'The run DONEs with a finish reason + a complete 3-iteration trace. If the budget ran out before verify passed → graceful TIMEOUT, no hang.' },
    ],
  },

  'lab-py-context-window': {
    titleEn: 'Context builder: trim + compact observations',
    briefEn: 'Write build_messages: keep system + task + the K most recent observations, summarize the old, compact long ones — context management skill.',
    python: {
      promptEn: `Implement two functions:

1. compact(obs, limit=80) — if str(obs) is longer than limit: return head + "...[{n} chars]" + tail (each part ~limit/2); short → return as-is.

2. build_messages(task, observations, keep=3) → list of dicts:
   - element 0: {"role":"user","content":f"Task: {task}"}
   - if len(obs) > keep: add {"role":"user","content":f"Tom tat {n} buoc cu"} before the recent ones
   - then each observation in the last keep → {"role":"user","content": compact(o)}`,
      hintsEn: [
        'compact: if len(str(obs)) <= limit return as-is; else head = s[:limit//2], tail = s[-limit//2:].',
        'build_messages: always opens with the task message.',
        'For long obs: a summary message for obs[:-keep], then compact each of obs[-keep:].',
        'Count carefully: 1 task + 1 summary + keep recent = total.',
      ],
      explanationEn: 'This is the harness\'s Context Builder: a finite context budget → keep the recent, summarize the old, compact the long. Deciding "what goes into the prompt" = the agent\'s real memory.',
    },
  },

  'lab-py-test-tool': {
    titleEn: 'Write unit tests for an executor (AAA)',
    briefEn: 'Write your own arrange-act-assert tests for an executor — the skill of verifying a component, not just running code.',
    python: {
      promptEn: `The Executor and Registry are already written. Write 3 unit tests (runnable test_* functions):

- test_success: the "add" tool returns {"ok": True, "result": 5} for args {"a":2,"b":3}
- test_unknown: a missing tool → {"ok": False, "error": "unknown_tool"}
- test_tool_error: a raising tool → {"ok": False} with an "error" key

Each test = arrange/act/assert. assert is mandatory — no assert = no test.`,
      hintsEn: [
        'Arrange: reg = Registry(); reg.register("add", add); ex = Executor(reg).',
        'Act: r = ex.run("add", {"a": 2, "b": 3}). Assert: r == {"ok": True, "result": 5}.',
        'test_unknown: ex.run("ghost", {}) → check r["ok"] == False.',
        'test_tool_error: register "boom" then run — check an "error" key exists.',
      ],
      explanationEn: 'You just wrote tests for a real component using AAA — and a meta-test verifies your tests actually assert (a test must verify something, not just run without error).',
    },
  },

  // ---------- CLI labs: title + brief (exercise payloads translated in cli-labs.ts) ----------
  'lab-cli-01': {
    titleEn: 'CLI-01: Navigate a project',
    briefEn: 'Use pwd/ls/tree/cat/grep to "read" an unfamiliar repository — locate yourself, the structure, the entry point. Virtual CLI, simulated filesystem.',
  },
  'lab-cli-02': {
    titleEn: 'CLI-02: Build a project structure',
    briefEn: 'From an empty directory, build the Agent Harness skeleton: src/, tests/, README, config.json — then verify it yourself with tree.',
  },
  'lab-cli-03': {
    titleEn: 'CLI-03: File & configuration lifecycle',
    briefEn: 'Backup → modify → verify a JSON config file; mv/archive; create .env.example. The proper config-operations workflow.',
  },
  'lab-cli-04': {
    titleEn: 'CLI-04: Environment variables & secrets',
    briefEn: 'Read env, set mock env vars with export, ensure .env is in .gitignore. No real secrets involved.',
  },
  'lab-cli-05': {
    titleEn: 'CLI-05: Investigate an Agent Harness repo',
    briefEn: 'find/grep/cat through a mini harness: find the planner, registry, executor, verifier; read a trace; answer with evidence.',
  },
  'lab-cli-06': {
    titleEn: 'CLI-06: Debug a broken agent',
    briefEn: 'Log → config → filesystem: find a failed run\'s root cause, fix the state correctly, run verify.py to confirm.',
  },
  'lab-cli-07': {
    titleEn: 'CLI-07: Processes & permissions (simulated)',
    briefEn: 'ps/kill on simulated processes, ls -l/chmod on file permissions, diagnose "Permission denied". Clearly labelled as simulated.',
  },
  'lab-cli-08': {
    titleEn: 'CLI-08: Docker workflow (simulated)',
    briefEn: 'build → run → ps → logs → stop → rm on a simulated Docker engine. Learn the container lifecycle without real Docker.',
  },
  'lab-cli-09': {
    titleEn: 'CLI-09: Mock API with curl',
    briefEn: 'Call deterministic mock endpoints: read status codes, JSON bodies, error responses, and the LLM\'s tool_call structure.',
  },
  'lab-cli-10': {
    titleEn: 'CLI-10: Final harness workspace',
    briefEn: 'Capstone: fix a wrong config, create .env, patch .gitignore, run the eval script until PASS — the "get the repo to green" routine.',
  },
};

applyLabEn(Object.values(labs), EN);
