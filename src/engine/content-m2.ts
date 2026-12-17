import type { Lesson } from './types';

// Module 2 — Python Programming Fundamentals (full authored content, Vietnamese).
// Methodology: WHY → WHAT → HOW → FAILURE → PRACTICE, tied to the Agent Harness.

export const m2Lessons: Lesson[] = [
  {
    id: 'm2-l1', moduleId: 'm2', index: 1, minutes: 35, hasContent: true,
    title: 'Variables, Data Types & Collections',
    objectives: [
      'Dùng đúng kiểu dữ liệu cho từng loại thông tin trong agent state',
      'Phân biệt mutable vs immutable và hệ quả khi debug',
      'Mô hình hóa state/registry/observations bằng dict và list',
    ],
    sections: [
      { type: 'text', heading: 'WHY — vì sao kiểu dữ liệu là quyết định kiến trúc?',
        body: `Mỗi biến trong harness là một lời hứa về hình dạng dữ liệu. Khi LLM trả về quyết định, nó là string JSON — bạn phải parse thành dict trước khi dùng. Khi executor ghi observation, nó là dict trong một list. Chọn sai cấu trúc (ví dụ lưu observations là string thay vì list) → mọi chỗ đọc nó đều phải vá víu.

Người mới học cú pháp \`x = 5\`. Kỹ sư hỏi: "dữ liệu này sống ở đâu, ai đọc nó, ai ghi nó, hình dạng nào giúp ít nhầm nhất?"` },
      { type: 'text', heading: 'WHAT — bộ kiểu dữ liệu bạn thực sự dùng',
        body: `- **Số** (\`int\`, \`float\`): đếm iterations, timeout, token usage
- **Chuỗi** (\`str\`): task, prompt, tên tool, nội dung file — immutable
- **Boolean** (\`bool\`): cờ ok/success trong kết quả tool
- **None**: "không có giá trị" — khác với chuỗi rỗng hay số 0
- **List** (\`[]\`): chuỗi có thứ tự, thay đổi được — observations, plan steps, history
- **Dict** (\`{}\`): ánh xạ khóa→giá trị — state, tool_call, config, registry
- **Tuple** (\`()\`): chuỗi cố định — thường cho giá trị trả về nhiều phần
- **Set** (\`{}\`): tập không trùng — danh sách tool đã gọi, tag

Quy tắc 80/20 của harness: state = dict, observations = list, registry = dict of functions, tool_call = dict.` },
      { type: 'code', heading: 'HOW — mutable vs immutable qua ví dụ agent state',
        body: 'Đọc kỹ comment — đây là nguồn bug "ma" phổ biến nhất trong code mới.',
        code: { lang: 'python', source: `# immutable: str/int/bool — "sửa" thực ra là tạo mới
task = "đọc file"
task2 = task          # task2 trỏ cùng chuỗi — nhưng không ai sửa được chuỗi
task = task + "!"     # task giờ trỏ chuỗi MỚI; task2 vẫn "đọc file"

# mutable: list/dict — sửa TẠI CHỖ, mọi tham chiếu đều thấy
state = {"observations": []}
ctx = state                      # ctx và state là CÙNG một dict
ctx["iterations"] = 0
print(state)                     # {'observations': [], 'iterations': 0} — state "tự" đổi!

def add_obs(state, obs):         # truyền dict vào hàm = truyền THAM CHIẾU
    state["observations"].append(obs)   # sửa dict gốc — side effect

add_obs(state, "file đọc xong")
print(len(state["observations"]))  # 1` } },
      { type: 'table', heading: 'Chọn cấu trúc cho thành phần harness',
        table: { header: ['Dữ liệu', 'Cấu trúc đúng', 'Vì sao không phải cái khác'],
          rows: [
            ['Agent state (task, iteration, plan)', 'dict', 'Truy cập theo tên rõ ràng; list buộc nhớ thứ tự — dễ nhầm'],
            ['Observations', 'list of dict', 'Có thứ tự thời gian, append được; string nối dời sẽ mất cấu trúc'],
            ['Tool registry', 'dict {name: function}', 'Tra theo tên O(1); list phải quét'],
            ['Tool call từ LLM', 'dict {type, tool, args}', 'Hợp đồng có schema; tuple không có tên trường'],
            ['Config (settings.json)', 'dict', 'Đọc/ghi JSON 1-1'],
          ] } },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE — bug kinh điển của mutable',
        body: `Default argument mutable: \`def step(state, obs=[])\` — list được tạo MỘT LẦN khi định nghĩa hàm, dùng chung cho mọi call → observation của run này lẫn vào run sau. Chuẩn: \`def step(state, obs=None): obs = obs or []\`.

Copy nông: \`new_state = state.copy()\` chỉ copy tầng ngoài — dict/list lồng bên trong vẫn chia sẻ. Dùng \`copy.deepcopy\` khi cần snapshot độc lập.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE — liên hệ dự án',
        body: 'Mở lab bên dưới: bạn sẽ thao tác đúng state dict + observations list của một agent run — cùng cấu trúc bạn sẽ code trong harness.' },
    ],
    quiz: [
      { id: 'm2l1-q1', kind: 'mcq', level: 1,
        prompt: 'Cấu trúc phù hợp nhất cho Tool Registry {tên tool → function}?',
        options: ['list', 'tuple', 'dict', 'set'], answer: 2,
        explanation: 'Cần tra cứu theo tên → dict. List/set không có khóa, tuple immutable.',
        misconception: 'Registry = tra theo tên. Nếu thấy mình viết vòng for để tìm tool theo tên — đó là dấu hiệu nên dùng dict.' },
      { id: 'm2l1-q2', kind: 'truefalse', level: 2,
        prompt: 'Gán `ctx = state` (state là dict) rồi sửa `ctx["x"] = 1` thì `state` cũng đổi.',
        answer: true,
        explanation: 'Gán biến chỉ sao chép THAM CHIẾU — ctx và state trỏ cùng một dict. Muốn độc lập phải copy.' },
      { id: 'm2l1-q3', kind: 'mcq', level: 2,
        prompt: 'Observations của agent nên là cấu trúc nào?',
        options: ['Một string dài nối các kết quả', 'list các dict/kết quả theo thứ tự thời gian', 'set các kết quả', 'int đếm số observation'],
        answer: 1,
        explanation: 'Observations có thứ tự và cần append từng vòng — list. String mất cấu trúc, set mất thứ tự.' },
      { id: 'm2l1-q4', kind: 'mcq', level: 3,
        prompt: 'state["observations"] của run A "rò" sang run B sau khi khởi tạo lại. Nguyên nhân khả dĩ?',
        options: ['Python lỗi', 'Dùng default argument mutable hoặc chia sẻ tham chiếu list cũ', 'LLM ghi nhớ', 'Biến toàn cục tự reset'],
        answer: 1,
        explanation: 'Bằng chứng kinh điển của shared mutable state — kiểm tra default arg và nơi list được tạo.' },
    ],
    labIds: ['lab-py-state-dict'],
    concepts: [
      { term: 'Mutable / Immutable', definition: 'Kiểu sửa-tại-chỗ được (list/dict/set) vs kiểu chỉ tạo-mới (str/int/tuple).' },
      { term: 'Reference', definition: 'Biến trỏ tới object; gán biến = chia sẻ object, không phải copy.' },
      { term: 'Schema', definition: 'Hình dạng dữ liệu được cam kết — dict state có key nào, kiểu gì.' },
    ],
    projectComponentId: 'state',
    projectConnection: 'State/Memory của harness là một dict {task, plan, observations, iterations} — bạn sẽ thao tác chính nó trong lab. Chọn sai cấu trúc ở đây và mọi component khác đều phải hack xung quanh.',
  },

  {
    id: 'm2-l2', moduleId: 'm2', index: 2, minutes: 35, hasContent: true,
    title: 'Conditions, Loops & Program Flow',
    objectives: [
      'Viết if/elif/else và vòng lặp có điều kiện thoát rõ ràng',
      'Giải thích tại sao mọi agent loop cần max_iterations (budget)',
      'Dùng break/continue và guard clause đúng chỗ',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Agent Loop là một vòng lặp while. Toàn bộ "trí tuệ" vận hành của agent — dừng khi xong, thử lại khi lỗi, bỏ cuộc khi hết tiền — đều là if/else và điều kiện lặp.

Ba câu hỏi quyết định một vòng lặp đúng: **khi nào nó dừng? state nào đổi mỗi vòng? điều gì ngăn nó chạy mãi?** Nếu không trả lời được câu thứ ba, bạn có một vòng lặp vô hạn đang đốt tiền API.` },
      { type: 'text', heading: 'WHAT',
        body: `- **if/elif/else**: rẽ nhánh theo dữ liệu. Thứ tự kiểm tra quan trọng — điều kiện cụ thể trước, chung sau.
- **for**: lặp qua một chuỗi XÁC ĐỊNH (list, range) — an toàn vì có điểm cuối.
- **while**: lặp đến khi điều kiện sai — mạnh nhưng NGUY HIỂM nếu điều kiện không bao giờ sai.
- **break**: thoát vòng lặp ngay (tìm thấy rồi → dừng).
- **continue**: bỏ qua phần còn lại của vòng hiện tại, sang vòng sau (bỏ qua phần tử xấu).
- **Guard clause**: if điều_kiện_xấu: return sớm — làm phẳng code, tránh else lồng nhau.` },
      { type: 'code', heading: 'HOW — Agent Loop với đủ ba điều kiện an toàn',
        code: { lang: 'python', source: `MAX_ITERATIONS = 10            # BUDGET — chốt chặn cuối cùng

def run_agent(task):
    state = {"task": task, "observations": [], "i": 0}

    while state["i"] < MAX_ITERATIONS:      # điều kiện lặp có GIỚI HẠN
        state["i"] += 1                     # state ĐỔI mỗi vòng (không thì lặp mãi)
        decision = ask_llm(state)

        if decision["type"] == "final_answer":   # điều kiện thoát CHÍNH
            return decision["text"]

        if decision["type"] != "tool_call":      # guard: decision lạ → bỏ qua
            state["observations"].append({"error": "invalid decision"})
            continue

        result = execute_tool(decision)          # có thể trả error dict
        state["observations"].append(result)     # LLM vòng sau THẤY kết quả

    return "Đã dừng: vượt ngân sách lặp."   # hết budget — thoát êm, không treo` },
        body: 'So sánh với bản ngây thơ `while True` ở Module 1: bản này có 3 lớp bảo vệ — điều kiện thoát chính, guard cho input lạ, và budget cứng.' },
      { type: 'mermaid', heading: 'Ba điểm dừng của một vòng lặp lành mạnh',
        mermaid: `flowchart TD
    A[i < MAX?] -->|không| Z[Trả "hết budget"]
    A -->|có| B[decision?]
    B -->|final_answer| C[return answer]
    B -->|tool_call| D[chạy tool → ghi observation]
    B -->|khác| E[ghi error observation]
    D --> A
    E --> A` },
      { type: 'callout', calloutKind: 'err', heading: 'FAILURE — vòng lặp vô hạn thật sự tốn tiền',
        body: `Nếu LLM không bao giờ trả final_answer (prompt mơ hồ, tool luôn lỗi), while True chạy mãi — mỗi vòng là một API call tốn token. Có case thật: agent bỏ chạy qua đêm, sáng hôm sau bill vài trăm đô.

Quy tắc: mọi vòng lặp while phải có biến đổi mỗi vòng + điều kiện dừng + giới hạn cứng. Break dùng khi "tìm thấy rồi", continue khi "bỏ phần tử này".` },
      { type: 'text', heading: 'PRACTICE — loop qua plan nhiều bước',
        body: `Agent hiện đại không chỉ lặp "hỏi LLM" — nó còn lặp qua một **plan nhiều bước**: for step in plan. Cùng kỹ năng: for đi qua chuỗi xác định (an toàn mặc định), while cho vòng lặp mở (cần budget).

Lab bên dưới cho bạn implement một vòng lặp có budget và guard — pattern y hệt loop.py của harness.` },
    ],
    quiz: [
      { id: 'm2l2-q1', kind: 'mcq', level: 2,
        prompt: 'Vì sao agent loop viết bằng `while` chứ không phải `for`?',
        options: [
          'while nhanh hơn',
          'Không biết trước số vòng lặp — phụ thuộc quyết định của LLM; chỉ biết điều kiện dừng và budget',
          'for không dùng được với dict',
          'Vì LLM yêu cầu while'],
        answer: 1,
        explanation: 'while = "lặp đến khi điều kiện sai" — đúng bản chất agent loop. for cho chuỗi đã biết độ dài.' },
      { id: 'm2l2-q2', kind: 'truefalse', level: 1,
        prompt: '`while True` kèm `if done: break` là đủ an toàn cho agent loop.',
        answer: false,
        explanation: 'Nếu `done` không bao giờ thành True (LLM không trả final_answer), vòng lặp chạy mãi. Cần thêm max_iterations.' },
      { id: 'm2l2-q3', kind: 'mcq', level: 2,
        prompt: 'Trong loop, gặp tool_call có tên tool không tồn tại trong registry. Hành động đúng?',
        options: [
          'Crash luôn — lỗi nghiêm trọng',
          'Ghi một error observation rồi continue — để LLM vòng sau thấy lỗi và thử cách khác',
          'Lặp lại ngay không ghi gì',
          'Xóa observation cũ'],
        answer: 1,
        explanation: 'Lỗi thành observation = agent tự phục hồi. Crash = mất cả run; im lặng = LLM không biết có lỗi.' },
      { id: 'm2l2-q4', kind: 'order', level: 3,
        prompt: 'Thứ tự kiểm tra trong một iteration của agent loop:',
        options: ['Chạy tool', 'Check budget/điều kiện lặp', 'Nhận decision từ LLM', 'Branch: final_answer hay tool_call hay invalid'],
        answer: [1, 2, 3, 0],
        explanation: 'Budget check → hỏi LLM → rẽ nhánh theo decision → (nếu tool) execute → ghi observation → quay lại check.' },
    ],
    labIds: ['lab-py-agent-loop'],
    concepts: [
      { term: 'Guard clause', definition: 'Điều kiện thoát/bỏ-qua đặt đầu khối — làm phẳng code thay vì else lồng.' },
      { term: 'Budget / max_iterations', definition: 'Giới hạn cứng số vòng lặp — chốt chặn chống loop vô hạn đốt tài nguyên.' },
      { term: 'Loop invariant', definition: 'Điều luôn đúng ở đầu mỗi vòng — nếu không có biến nào đổi, vòng lặp không bao giờ kết thúc.' },
    ],
    projectComponentId: 'loop',
    projectConnection: 'Agent Loop trong harness là while-loop với 3 lớp an toàn: final_answer, guard decision lạ, và MAX_ITERATIONS. Bạn sẽ implement y hệt cấu trúc này trong lab.',
  },

  {
    id: 'm2-l3', moduleId: 'm2', index: 3, minutes: 35, hasContent: true,
    title: 'Functions & Modular Programming',
    objectives: [
      'Viết function có hợp đồng rõ ràng: params, return, side effect',
      'Phân biệt pure function vs function có side effect và vì sao điều đó quan trọng cho test',
      'Áp dụng separation of responsibilities: một function một việc',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Harness của bạn sẽ có ~10 function: parse_task, ask_llm, execute_tool, run_agent, verify... Mỗi function là một "viên gạch" test được riêng, thay được, tái dùng được.

Khi agent sai, bạn không đọc 500 dòng — bạn hỏi "function nào chịu trách nhiệm mắt xích này?" và test nó một mình. Đó chỉ khả thi khi mỗi function có trách nhiệm rõ ràng và hợp đồng rõ ràng.` },
      { type: 'text', heading: 'WHAT — giải phẫu một function tốt',
        body: `- **Signature**: tên + params — nói lên 80% mục đích. \`execute_tool(registry, name, args)\` đọc là hiểu.
- **Return value**: một kiểu, một nghĩa. Trả dict \`{"ok": bool, ...}\` nhất quán — đừng hôm thì string hôm thì None.
- **Scope**: biến trong hàm chết khi hàm xong. Biến ngoài (global/module) đọc được nhưng sửa = side effect nguy hiểm.
- **Pure function**: cùng input → cùng output, không đụng thế giới ngoài. Dễ test nhất.
- **Side effect**: đọc file, gọi API, ghi log, sửa dict ngoài. Cần thiết nhưng phải TẬP TRUNG — gom vào vài function, không rải khắp nơi.` },
      { type: 'code', heading: 'HOW — pure vs side-effect trong cùng một tool',
        code: { lang: 'python', source: `# PURE: cùng input -> cùng output, không chạm file/network/global
def count_words(text: str) -> int:
    return len(text.split())

def build_prompt(task: str, tools: list, state: dict) -> str:
    """Sinh prompt — pure: test được mà không cần LLM."""
    return f"Task: {task}\\nTools: {[t['name'] for t in tools]}\\nState: {state}"

# SIDE EFFECT: chạm thế giới ngoài — đây là chỗ test cần mock
def read_file(path: str) -> dict:          # đọc đĩa = side effect
    try:
        with open(path) as f:
            return {"ok": True, "content": f.read()}
    except FileNotFoundError:
        return {"ok": False, "error": "not found"}

def ask_llm(prompt: str) -> dict:          # gọi API = side effect
    response = http_post(LLM_URL, prompt)  # test phải mock cái này
    return response` },
        body: 'Tách phần "quyết định" (pure: build_prompt, parse) khỏi phần "hành động" (side effect: read_file, ask_llm). Toàn bộ logic khó test nằm trong vài function mỏng có thể mock.' },
      { type: 'table', heading: 'Phân tách trách nhiệm trong harness',
        table: { header: ['Function', 'Trách nhiệm DUY NHẤT', 'Pure?'],
          rows: [
            ['build_prompt()', 'Ghép task+state+tools thành prompt string', 'Có'],
            ['ask_llm()', 'Gọi API, trả raw response', 'Không (network)'],
            ['parse_decision()', 'Validate response → decision dict', 'Có'],
            ['execute_tool()', 'Tra registry, gọi tool, bắt lỗi', 'Không (side effect của tool)'],
            ['verify()', 'Đối chiếu claimed vs actual', 'Phần lớn có'],
          ] } },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE — function làm quá nhiều',
        body: `Dấu hiệu function "béo": khó đặt tên, cần comment chia phần, tham số flag kiểu \`mode="a"|"b"\` làm hai việc khác nhau, return kiểu khác nhau tùy nhánh.

Hệ quả: không test riêng được, sửa một nhánh hỏng nhánh kia. Chữa: tách thành function nhỏ theo trách nhiệm — \`run_agent\` điều phối, không tự parse, không tự gọi HTTP.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab dưới yêu cầu đọc code và dự đoán output — kiểm tra trực tiếp hiểu biết về scope, return và side effect.' },
    ],
    quiz: [
      { id: 'm2l3-q1', kind: 'mcq', level: 1,
        prompt: 'Pure function là gì?',
        options: [
          'Function không có tham số',
          'Function: cùng input → cùng output, không đụng state/file/network bên ngoài',
          'Function return nhanh',
          'Function không có if/else'],
        answer: 1,
        explanation: 'Pure = deterministic + không side effect. Test dễ nhất, cache được, tái dùng an toàn.' },
      { id: 'm2l3-q2', kind: 'mcq', level: 2,
        prompt: 'Vì sao tách build_prompt() (pure) khỏi ask_llm() (gọi API)?',
        options: [
          'Để code dài hơn trông chuyên nghiệp',
          'Để test phần sinh prompt mà không cần gọi API trả tiền — logic đắt giá nằm ở phần pure',
          'Vì Python bắt buộc',
          'Không có lý do'],
        answer: 1,
        explanation: 'Đây là nguyên tắc "functional core, imperative shell": logic test được dồn vào pure functions; side effect ở lớp mỏng ngoài.' },
      { id: 'm2l3-q3', kind: 'truefalse', level: 2,
        prompt: 'Function trả kiểu khác nhau tùy nhánh (lúc dict, lúc None, lúc string) là thiết kế tốt.',
        answer: false,
        explanation: 'Caller phải if/else kiểu trả về — lỗi mọi chỗ gọi. Một function một "dạng" output: trả dict {"ok":...} nhất quán.' },
      { id: 'm2l3-q4', kind: 'mcq', level: 3,
        prompt: 'execute_tool() bắt exception của tool rồi trả error dict, thay vì để bung. Lý do chính?',
        options: [
          'Exception chậm',
          'Biến lỗi thành dữ liệu (observation) để loop/LLM xử lý — giữ ranh giới "tool lỗi" khỏi "loop crash"',
          'Để giấu lỗi khỏi user',
          'Không có lý do'],
        answer: 1,
        explanation: 'Contract của executor: luôn trả dict — loop không phân biệt lỗi tool với lỗi chính nó.' },
    ],
    labIds: ['lab-predict-scope'],
    concepts: [
      { term: 'Pure function', definition: 'Cùng input → cùng output, không side effect — unit test lý tưởng.' },
      { term: 'Side effect', definition: 'Hàm tương tác thế giới ngoài: I/O, network, sửa state chia sẻ.' },
      { term: 'Functional core / imperative shell', definition: 'Logic trong pure functions; side effect ở lớp vỏ mỏng.' },
      { term: 'Signature / Contract', definition: 'Tên + params + kiểu trả về: giao tiếp mà caller dựa vào.' },
    ],
    projectComponentId: 'exec',
    projectConnection: 'Mỗi component của harness là một function (sau này là class) có contract: ask_llm(prompt)→decision, execute_tool(call)→observation, verify(result)→verdict. Giữ contract nhất quán = giữ hệ thống ghép được.',
  },

  {
    id: 'm2-l4', moduleId: 'm2', index: 4, minutes: 40, hasContent: true,
    title: 'Classes, Objects & Modules',
    objectives: [
      'Đóng gói state + hành vi vào class khi function lẻ không đủ',
      'Dùng composition để lắp ghép object thay vì kế thừa',
      'Tổ chức code thành module/package và import đúng',
    ],
    sections: [
      { type: 'text', heading: 'WHY — khi nào cần class?',
        body: `Khi bạn thấy mình truyền cùng 3-4 biến qua mọi function (\`state, registry, config, logger\`) — đó là dấu hiệu chúng nên đi cùng nhau trong một object. Class = "function có trí nhớ riêng": state (attributes) + hành vi (methods) đóng gói chung.

AgentHarness là class vì nó VỪA có state (observations, budget) VỪA có hành vi (run, step). Tool là class khi nó cần config riêng (timeout, retry) + hành vi (execute).` },
      { type: 'text', heading: 'WHAT',
        body: `- **Class** = bản thiết kế; **object/instance** = bản cụ thể tạo từ nó.
- **Attribute**: dữ liệu của object — \`self.observations\`.
- **Method**: function gắn object, tham số đầu là \`self\`.
- **Encapsulation**: giữ chi tiết bên trong; bên ngoài chỉ đụng qua interface (method công khai).
- **Composition**: object CHỨA object khác — Harness có-một Registry, có-một Executor. Linh hoạt hơn kế thừa.
- **Module**: file .py; **package**: thư mục có __init__.py. \`from registry import TOOLS\`.` },
      { type: 'code', heading: 'HOW — composition lắp ghép harness',
        code: { lang: 'python', source: `class ToolRegistry:                      # component: tra cứu tool
    def __init__(self):
        self._tools = {}                    # "private" theo convention (_)
    def register(self, name, fn): self._tools[name] = fn
    def get(self, name): return self._tools.get(name)
    def schemas(self): return list(self._tools)

class Executor:                            # component: chạy tool + bắt lỗi
    def __init__(self, registry):          # COMPOSITION: Executor có-một Registry
        self.registry = registry
    def run(self, name, args):
        fn = self.registry.get(name)
        if fn is None:
            return {"ok": False, "error": f"unknown tool: {name}"}
        try:
            return {"ok": True, "result": fn(**args)}
        except Exception as e:
            return {"ok": False, "error": str(e)}

class AgentHarness:                        # điều phối: giữ state, điều khiển vòng
    def __init__(self, executor, budget=10):
        self.executor = executor           # có-một Executor
        self.budget = budget
        self.state = {"observations": []}  # trí nhớ riêng của object này` },
        body: 'Không có kế thừa nào ở đây — chỉ có "A có-một B". Đây là cách hệ thống thật được lắp ghép: mỗi component một class, một trách nhiệm, tiêm (inject) qua __init__.' },
      { type: 'text', heading: 'Modules — chia file theo trách nhiệm',
        body: `Khi file > ~200-300 dòng hoặc có nhiều "chủ đề", tách module:

\`\`\`
harness/
  __init__.py
  loop.py      # AgentHarness
  registry.py  # ToolRegistry
  executor.py  # Executor
  tools/       # package tool thật
    fs.py      # read_file, write_file
    net.py     # http_get
\`\`\`

\`loop.py\` làm \`from registry import ToolRegistry\` — dependency đi một chiều: loop → executor → registry → tools. Nếu tools import ngược loop → vòng phụ thuộc (circular import) — dấu hiệu ranh giới sai.` },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE — khi nào KHÔNG nên dùng class',
        body: `Class với 1 method và không state = function giả dạng class. \`class Helper: def do(self, x): return x*2\` — chỉ cần \`def do(x)\`.

Ngược lại, kế thừa sâu (Agent → BaseAgent → BaseRunner → Object) làm data flow mờ đi — composition trả lời "có-một" rõ hơn "là-một".` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab bên dưới: implement một Tool class + registry có validate — bản thu nhỏ của executor/registry trong harness.' },
    ],
    quiz: [
      { id: 'm2l4-q1', kind: 'mcq', level: 1,
        prompt: 'Khi nào nên gom code thành class?',
        options: [
          'Luôn luôn — OOP là chuẩn',
          'Khi có state và hành vi đi cùng nhau (object "có trí nhớ")',
          'Khi có nhiều hơn 2 function',
          'Không bao giờ — function đủ'],
        answer: 1,
        explanation: 'Class = đóng gói state + hành vi. Không state → function đơn giản hơn.' },
      { id: 'm2l4-q2', kind: 'mcq', level: 2,
        prompt: 'Executor nhận registry qua __init__ (composition) thay vì tự tạo. Lợi ích?',
        options: [
          'Tiết kiệm memory',
          'Test Executor với registry giả; thay registry khác mà không sửa Executor — dependency injection',
          'Bắt buộc bởi Python',
          'Chạy nhanh hơn'],
        answer: 1,
        explanation: 'Inject dependency qua __init__ = test bằng mock + swap implementation. Đây là cách harness test executor mà không gọi tool thật.' },
      { id: 'm2l4-q3', kind: 'truefalse', level: 2,
        prompt: 'module tools.py import loop.py trong khi loop.py cũng import tools.py là thiết kế ổn.',
        answer: false,
        explanation: 'Circular import — báo hiệu ranh giới component sai. Dependency phải đi một chiều: loop → executor → registry → tools.' },
      { id: 'm2l4-q4', kind: 'mcq', level: 3,
        prompt: 'Tại sao composition ("Harness có-một Executor") thường thắng kế thừa ("Harness là-một Executor")?',
        options: [
          'Composition chạy nhanh hơn',
          'Ranh giữ trách nhiệm rõ, thay component dễ, test từng phần được — kế thừa gắn chặt hai cái thành một',
          'Kế thừa không tồn tại trong Python',
          'Không có lý do thực sự'],
        answer: 1,
        explanation: '"Has-a" linh hoạt: đổi Executor sang DockerExecutor mà không đụng Harness. "Is-a" khóa cứng quan hệ.' },
    ],
    labIds: ['lab-py-tool-class'],
    concepts: [
      { term: 'Encapsulation', definition: 'Che giấu chi tiết bên trong; giao tiếp qua interface công khai.' },
      { term: 'Composition', definition: '"Có-một" — object chứa object khác; thay thế linh hoạt cho kế thừa.' },
      { term: 'Dependency injection', definition: 'Truyền dependency qua constructor thay vì tự tạo — test/swap dễ.' },
      { term: 'Circular import', definition: 'Hai module import lẫn nhau — báo hiệu ranh giới thiết kế sai.' },
    ],
    projectComponentId: 'reg',
    projectConnection: 'ToolRegistry và Executor trong harness là hai class composition: Executor inject Registry qua __init__. Đúng mô hình bạn code trong lab này — cùng pattern, chỉ nhiều tool hơn.',
  },

  {
    id: 'm2-l5', moduleId: 'm2', index: 5, minutes: 40, hasContent: true,
    title: 'Exception Handling & Error Management',
    objectives: [
      'Dùng try/except/finally có chủ đích — bắt đúng loại lỗi, ở đúng tầng',
      'Biến tool error thành observation để agent tự phục hồi',
      'Quyết định: retry vs trả lỗi vs dừng — dựa trên loại lỗi',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Trong hệ thống agent, lỗi không phải ngoại lệ — lỗi là ĐƯỜNG ĐI BÌNH THƯỜNG: file không tồn tại, API timeout, LLM trả JSON hỏng, tool không có trong registry. Nếu mỗi lỗi là một crash, agent của bạn sống được 3 phút.

Thiết kế then chốt của harness: **executor không bao giờ để exception của tool bung ra ngoài** — nó bắt, gói thành observation {"ok": false, "error": ...}, đưa lại cho LLM. LLM đọc lỗi và thử cách khác. Đó là "self-healing" thật sự.` },
      { type: 'text', heading: 'WHAT',
        body: `- **Exception**: object báo điều bất thường, bung ngược call stack đến khi ai đó bắt (hoặc crash).
- **try/except**: \`except SpecificError\` — bắt đúng loại; \`except Exception\` = bắt mọi thứ (nguy hiểm nếu nuốt lỗi).
- **finally**: luôn chạy — đóng file, giải phóng khóa, dù có lỗi hay không.
- **Error propagation**: exception đi ngược lên từng tầng call stack — bắt ở tầng BIẾT phải làm gì với nó.
- **Error as data**: trả {"ok": false, "error": msg} thay vì bung — biến sự cố thành input cho tầng quyết định.` },
      { type: 'code', heading: 'HOW — executor biến exception thành observation',
        code: { lang: 'python', source: `def execute_tool(registry, name, args) -> dict:
    """Contract: LUÔN trả dict. Không exception nào của tool lọt ra ngoài."""
    fn = registry.get(name)
    if fn is None:
        # lỗi NGHIỆP VỤ (LLM bịa tên tool) — error as data, không exception
        return {"ok": False, "error": f"unknown_tool: {name}",
                "hint": f"available: {list(registry)}"}
    try:
        result = fn(**args)
        return {"ok": True, "result": result}
    except FileNotFoundError as e:            # lỗi LOẠI CỤ THỂ — recover được
        return {"ok": False, "error": "file_not_found", "detail": str(e)}
    except PermissionError as e:
        return {"ok": False, "error": "permission_denied", "detail": str(e)}
    except TimeoutError as e:
        return {"ok": False, "error": "timeout", "retryable": True}
    except Exception as e:                    # lưới cuối — vẫn trả dict, không crash
        return {"ok": False, "error": "unexpected", "detail": repr(e)}` },
        body: 'Thứ tự except quan trọng: cụ thể trước, chung sau (except Exception cuối cùng). Mỗi loại lỗi gắn thông tin LLM cần để hành động khác: unknown_tool kèm danh sách tool, timeout đánh retryable.' },
      { type: 'table', heading: 'Retry hay không? — phân loại lỗi',
        table: { header: ['Lỗi', 'Loại', 'Chiến lược'],
          rows: [
            ['Timeout, network glitch, rate limit', 'Transient', 'Retry với backoff + giới hạn số lần'],
            ['File not found, tool không tồn tại', 'Deterministic', 'Không retry — trả error cho LLM đổi cách'],
            ['LLM trả JSON hỏng', 'Model', 'Retry với prompt sửa + max retries'],
            ['Bug trong code harness', 'Fatal', 'Dừng, báo lỗi — retry chỉ che giấu'],
          ] } },
      { type: 'callout', calloutKind: 'err', heading: 'FAILURE — bare except nuốt bằng chứng',
        body: `\`except: pass\` là tội ác debug: lỗi xảy ra, không ai biết, hệ thống trả kết quả rỗng và bạn mất 3 tiếng tìm ma.

Quy tắc: nếu bắt exception, hoặc xử lý triệt để, hoặc GHI LOG rồi bung tiếp, hoặc biến thành error observation có detail. Không bao giờ im lặng.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab: implement execute_tool đúng contract — tool lỗi thành observation có cấu trúc, phân loại retryable.' },
    ],
    quiz: [
      { id: 'm2l5-q1', kind: 'mcq', level: 2,
        prompt: 'Vì sao executor trả {"ok": false, "error": ...} thay vì để exception bung?',
        options: [
          'Đẹp hơn',
          'Để lỗi trở thành dữ liệu LLM đọc được → agent tự phục hồi thay vì crash cả run',
          'Exception không dùng được trong loop',
          'Để giấu lỗi'],
        answer: 1,
        explanation: 'Error-as-data là trụ cột của agent reliability: mọi sự cố thành observation → LLM điều chỉnh.' },
      { id: 'm2l5-q2', kind: 'mcq', level: 2,
        prompt: 'except Exception nên đặt ở đâu?',
        options: [
          'Đầu tiên — bắt được nhiều nhất',
          'Cuối cùng — sau các except cụ thể, làm lưới an toàn',
          'Không bao giờ dùng',
          'Thay cho mọi except khác'],
        answer: 1,
        explanation: 'except được kiểm tra theo thứ tự — cụ thể trước. Để Exception đầu sẽ nuốt mọi lỗi mất cơ hội xử lý riêng.' },
      { id: 'm2l5-q3', kind: 'mcq', level: 3,
        prompt: 'Tool call gặp FileNotFoundError. Hành động đúng của loop?',
        options: [
          'Retry ngay 5 lần',
          'Dừng run',
          'Trả error observation cho LLM — lỗi deterministic, retry cùng args sẽ lỗi y hệt',
          'Bỏ qua, sang tool khác'],
        answer: 2,
        explanation: 'File không tồn tại là lỗi deterministic — retry không đổi gì. LLM cần biết để thử path khác hoặc tạo file.' },
      { id: 'm2l5-q4', kind: 'truefalse', level: 2,
        prompt: '`except: pass` chấp nhận được khi lỗi "không quan trọng".',
        answer: false,
        explanation: 'Im lặng nuốt lỗi = mất bằng chứng. Tối thiểu ghi log; tốt hơn trả error observation có detail.' },
      { id: 'm2l5-q5', kind: 'mcq', level: 3,
        prompt: 'LLM trả JSON không parse được. Chiến lược hợp lý NHẤT?',
        options: [
          'Crash — prompt sai',
          'Retry vô hạn',
          'Retry tối đa N lần với prompt bổ sung "trả JSON đúng schema", hết thì trả error observation',
          'Bỏ qua response'],
        answer: 2,
        explanation: 'Lỗi model = transient-ish: retry có giới hạn với prompt sửa; vẫn fail thì error as data — không crash, không lặp vô hạn.' },
    ],
    labIds: ['lab-py-error-obs'],
    concepts: [
      { term: 'Error as data', definition: 'Trả lỗi dưới dạng giá trị thay vì exception — tầng trên quyết định cách xử lý.' },
      { term: 'Transient vs Deterministic error', definition: 'Lỗi tạm (retry được) vs lỗi cố định (retry vô ích).' },
      { term: 'Error propagation', definition: 'Exception đi ngược call stack đến tầng bắt nó — chọn tầng có context xử lý.' },
      { term: 'finally', definition: 'Khối luôn chạy sau try — dọn tài nguyên bất kể kết quả.' },
    ],
    projectComponentId: 'exec',
    projectConnection: 'Đây là contract cốt lõi của Tool Executor: mọi sự cố tool → observation {"ok": false, error, retryable}. Lab này chính là code executor.py của harness bạn.',
  },

  {
    id: 'm2-l6', moduleId: 'm2', index: 6, minutes: 35, hasContent: true,
    title: 'Files, JSON & Serialization',
    objectives: [
      'Đọc/ghi file text an toàn (context manager, encoding)',
      'Serialize/deserialize state qua JSON và hiểu giới hạn của nó',
      'Thiết kế config file và trace log cho harness',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Mọi thứ "sống sót" qua một run của agent đều đi qua serialization: config đọc khi khởi động, trace log ghi mỗi bước, state snapshot lưu để resume, tool_call schema gửi cho LLM — tất cả là JSON.

JSON là "ngôn ngữ chung" giữa Python và thế giới: API nói JSON, file config là JSON, LLM tool_call là JSON. Nắm vững nó = nắm được ranh giới giữa chương trình và bên ngoài.` },
      { type: 'text', heading: 'WHAT',
        body: `- **File I/O**: \`with open(path, 'r'/'w'/'a', encoding='utf-8') as f\` — with đảm bảo đóng file kể cả khi lỗi.
- **JSON types**: object→dict, array→list, string→str, number→int/float, true/false→bool, null→None.
- **Serialize**: \`json.dumps(obj)\` → string; \`json.load(f)\` → object.
- **Giới hạn JSON**: không có set, tuple→list, không có datetime, không có function, key luôn là string.
- **JSONL** (mỗi dòng một JSON object): format chuẩn cho trace/log — append được, stream được.` },
      { type: 'code', heading: 'HOW — serialize run state của agent',
        code: { lang: 'python', source: `import json

# --- config: đọc một lần khi khởi động ---
def load_config(path="config.json") -> dict:
    with open(path, encoding="utf-8") as f:
        return json.load(f)          # JSON text -> dict

# --- trace: mỗi sự kiện một dòng JSONL ---
def log_event(event: dict, trace="trace.jsonl"):
    event["ts"] = now()              # gắn timestamp
    with open(trace, "a", encoding="utf-8") as f:
        f.write(json.dumps(event, ensure_ascii=False) + "\\n")

# --- state snapshot: lưu để resume sau ---
def save_state(state: dict, path="state.json"):
    # json.dumps sẽ lỗi nếu state chứa thứ không-serialize được
    # (function, set, custom object) → chỉ để data thuần trong state
    with open(path, "w", encoding="utf-8") as f:
        json.dump(state, f, ensure_ascii=False, indent=2)

def resume(path="state.json") -> dict:
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return {"observations": [], "i": 0}   # state mặc định cho run đầu` },
        body: 'Ba vai trò JSON trong harness: config (đọc vào), trace (ghi ra append-only), snapshot (ghi-đọc hai chiều để resume).' },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE — những gì JSON không chịu được',
        body: `\`json.dumps({"fn": print, "s": {1,2}})\` → TypeError. Function, set, datetime, class instance đều không serialize được.

Hệ quả thiết kế: **giữ state "JSON-pure"** — chỉ str/int/float/bool/None/list/dict. Object phức tạp → trích field cần thiết ra dict trước khi nhét vào state. Đây là lý do tool_call của LLM được thiết kế là dict thuần.` },
      { type: 'text', heading: 'PRACTICE — vì sao trace là JSONL chứ không phải JSON',
        body: `Một file JSON lớn phải đọc hết mới parse; append vào nó phải đọc-ghi lại toàn bộ. JSONL (mỗi dòng một object độc lập) cho phép: ghi thêm bằng 'a' O(1), đọc từng dòng stream, lọc bằng grep/jq. Mọi hệ thống log nghiêm túc đều dùng dạng này.

Trong lab bạn sẽ ghi/đọc đúng một trace.jsonl của agent run.` },
    ],
    quiz: [
      { id: 'm2l6-q1', kind: 'mcq', level: 1,
        prompt: 'Vì sao dùng `with open(...)` thay vì `f = open(...); f.close()`?',
        options: [
          'Ngắn gọn hơn',
          'with đảm bảo file đóng kể cả khi exception bung giữa chừng — không rò tài nguyên',
          'Nhanh hơn',
          'with cho phép ghi file'],
        answer: 1,
        explanation: 'Context manager = finally tự động. File mở không đóng = rò file descriptor.' },
      { id: 'm2l6-q2', kind: 'truefalse', level: 2,
        prompt: 'json.dumps() serialize được mọi kiểu Python (set, function, datetime).',
        answer: false,
        explanation: 'Chỉ str/int/float/bool/None/list/dict. Giữ state "JSON-pure" để snapshot/resume được.' },
      { id: 'm2l6-q3', kind: 'mcq', level: 2,
        prompt: 'Vì sao trace log của harness dùng JSONL thay vì một JSON array?',
        options: [
          'JSONL đẹp hơn',
          'Append O(1) mỗi sự kiện + đọc/lọc từng dòng không cần parse cả file',
          'JSON array không hợp lệ',
          'Vì LLM yêu cầu'],
        answer: 1,
        explanation: 'Ghi thêm một dòng vs đọc-ghi lại toàn bộ array — và lỗi một dòng không làm hỏng cả file.' },
      { id: 'm2l6-q4', kind: 'mcq', level: 3,
        prompt: 'resume() đọc state.json mà file bị hỏng giữa chừng (JSON sai). Hành vi đúng?',
        options: [
          'Crash — data hỏng',
          'Bắt JSONDecodeError, log cảnh báo, khởi tạo state mặc định — run mới',
          'Bỏ qua, cứ dùng',
          'Retry đọc mãi'],
        answer: 1,
        explanation: 'State corrupt = chấp nhận mất phiên cũ, bắt đầu sạch, NHƯNG phải log — im lặng = mất bằng chứng.' },
    ],
    labIds: ['lab-py-json-state', 'lab-cli-03'],
    concepts: [
      { term: 'Serialization', definition: 'Biến object trong memory → dạng lưu/truyền được (JSON text).' },
      { term: 'JSONL', definition: 'Mỗi dòng một JSON object — format append-only cho log/trace.' },
      { term: 'Context manager (with)', definition: 'Đảm bảo tài nguyên được giải phóng kể cả khi lỗi.' },
      { term: 'JSON-pure data', definition: 'Dữ liệu chỉ gồm str/int/float/bool/None/list/dict — serialize được.' },
    ],
    projectComponentId: 'log',
    projectConnection: 'Logger/Tracer của harness ghi mỗi sự kiện một dòng vào trace.jsonl; State component serialize ra state.json để resume; config.json cấu hình toàn bộ. Ba vai trò JSON bạn vừa code.',
  },

  {
    id: 'm2-l7', moduleId: 'm2', index: 7, minutes: 35, hasContent: true,
    title: 'Async/Await & Asynchronous Programming',
    objectives: [
      'Giải thích event loop ở mức khái niệm: một luồng, nhiều việc xen kẽ',
      'Phân biệt async giúp gì (I/O song song) và KHÔNG giúp gì (CPU nhanh hơn)',
      'Áp dụng timeout và cancellation cho tool calls',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Agent của bạn gọi 3 tool độc lập: đọc 2 file + gọi 1 API. Tuần tự: 100ms + 100ms + 300ms = 500ms. Song song: 300ms. Với agent gọi hàng chục I/O mỗi run, đây là khác biệt 3 giây vs 30 giây.

Nhưng async KHÔNG làm CPU nhanh hơn — nó chỉ lấp đầy thời gian CHỜ. Tính toán nặng vẫn block. Hiểu đúng phạm vi = dùng đúng chỗ.` },
      { type: 'text', heading: 'WHAT',
        body: `- **Sync**: mỗi lời gọi chạy xong mới qua lệnh kế — đơn giản, dễ đoán.
- **Event loop**: một luồng điều phối nhiều coroutine — khi một cái "chờ" (await I/O), luồng chạy cái khác.
- **async def**: định nghĩa coroutine — function có thể TẠM DỪNG tại await.
- **await**: "chờ ở đây, nhường luồng cho việc khác, quay lại khi xong".
- **asyncio.gather**: chạy nhiều coroutine cùng lúc.
- **Timeout**: \`asyncio.wait_for\` — chốt chặn cho việc "có thể treo".` },
      { type: 'mermaid', heading: 'HOW — event loop xen kẽ 3 coroutine trên MỘT luồng',
        mermaid: `sequenceDiagram
    participant EL as Event Loop (1 thread)
    participant A as tool A (đọc file)
    participant B as tool B (gọi API)
    EL->>A: chạy đến await I/O
    A-->>EL: "đang chờ đĩa" — nhường luồng
    EL->>B: chạy đến await I/O
    B-->>EL: "đang chờ mạng" — nhường luồng
    Note over EL: không ai chạy → nhưng luồng không bị khóa
    A-->>EL: I/O xong → tiếp tục
    B-->>EL: I/O xong → tiếp tục` },
      { type: 'code', heading: 'async trong executor — nhiều tool call song song + timeout',
        code: { lang: 'python', source: `import asyncio

async def run_tool(fn, args):
    return await asyncio.to_thread(fn, **args)   # tool sync → chạy trong thread

async def execute_all(calls):
    async def one(call):
        try:
            # TIMEOUT: tool treo không được phá cả run
            res = await asyncio.wait_for(
                run_tool(TOOLS[call["tool"]], call["args"]),
                timeout=5.0)
            return {"ok": True, "result": res}
        except asyncio.TimeoutError:
            return {"ok": False, "error": "timeout"}
        except asyncio.CancelledError:
            return {"ok": False, "error": "cancelled"}

    # gather = chạy song song, chờ TẤT CẢ xong
    return await asyncio.gather(*[one(c) for c in calls])

# tuần tự: tổng = t1+t2+t3   |   song song: tổng = max(t1,t2,t3)` },
        body: 'Pattern cho harness: gather cho fan-out (nhiều tool cùng lúc), wait_for cho timeout từng call, CancelledError cho khi user/harness hủy run giữa chừng.' },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE — khi async phản chủ',
        body: `- **Quên await**: coroutine không bao giờ chạy — "đã gọi mà không thấy chạy" = đã tạo coroutine nhưng quên await.
- **await trong vòng for tuần tự**: \`for c in calls: await one(c)\` — lại tuần tự! Muốn song song phải gather.
- **CPU-bound trong async**: tính toán nặng giữa hai await khóa cả event loop — mọi coroutine khác đứng hình.
- **Async mà không cần**: thêm độ phức tạp (viral: hàm gọi async phải async) cho lợi ích zero nếu chỉ có 1 I/O.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab predict: đọc code async và đoán đúng thứ tự output — kỹ năng "chạy event loop trong đầu" trước khi debug thật.' },
    ],
    quiz: [
      { id: 'm2l7-q1', kind: 'mcq', level: 1,
        prompt: 'async/await tăng tốc cái gì?',
        options: [
          'Tính toán nặng',
          'Thời gian tổng khi có nhiều thao tác CHỜ (I/O, network, đĩa) độc lập',
          'Mọi thứ',
          'Không tăng tốc gì'],
        answer: 1,
        explanation: 'Async lấp đầy thời gian chờ bằng việc khác. CPU-bound không hưởng lợi — vẫn một luồng.' },
      { id: 'm2l7-q2', kind: 'truefalse', level: 2,
        prompt: '`for c in calls: await run_tool(c)` chạy các tool song song.',
        answer: false,
        explanation: 'await trong for = chờ từng cái xong → tuần tự. Song song cần asyncio.gather (hoặc create_task).' },
      { id: 'm2l7-q3', kind: 'mcq', level: 2,
        prompt: 'Vì sao tool call cần asyncio.wait_for / timeout?',
        options: [
          'Để code đẹp',
          'Tool có thể treo (network, deadlock) — timeout chốt chặn biến "treo vô hạn" thành error observation',
          'Python bắt buộc',
          'Tiết kiệm memory'],
        answer: 1,
        explanation: 'Giống max_iterations của loop: timeout là budget thời gian cho mỗi call — nguyên tắc bounded execution.' },
      { id: 'm2l7-q4', kind: 'mcq', level: 3,
        prompt: 'Gọi coroutine mà quên `await`. Kết quả?',
        options: [
          'Lỗi ngay',
          'Coroutine được tạo nhưng KHÔNG chạy — "không có gì xảy ra", bug im lặng khó phát hiện',
          'Chạy ngầm',
          'Chạy hai lần'],
        answer: 1,
        explanation: 'async def tạo coroutine object; chỉ await/event loop mới thực thi nó. Dấu hiệu: "gọi rồi mà log không thấy".' },
      { id: 'm2l7-q5', kind: 'mcq', level: 3,
        prompt: 'Trong event loop, một coroutine đang tính toán nặng 10s giữa hai await. Chuyện gì với coroutine khác?',
        options: [
          'Vẫn chạy bình thường',
          'Đứng hình 10s — event loop là MỘT luồng; chỉ nhường nhau tại await',
          'Chuyển sang luồng khác',
          'Bị hủy'],
        answer: 1,
        explanation: 'Cooperative scheduling: không có preempt — coroutine "tham" CPU sẽ đóng băng cả loop. CPU nặng phải qua thread/process.' },
    ],
    labIds: ['lab-predict-async'],
    concepts: [
      { term: 'Event loop', definition: 'Một luồng điều phối nhiều coroutine — nhường nhau tại mỗi await (cooperative).' },
      { term: 'Coroutine', definition: 'Function tạm dừng được tại await — chỉ chạy khi được event loop điều độ.' },
      { term: 'asyncio.gather', definition: 'Chạy nhiều coroutine đồng thời, chờ tất cả — pattern fan-out.' },
      { term: 'Bounded execution', definition: 'Mọi thao tác có giới hạn: timeout cho call, max_iterations cho loop.' },
    ],
    projectComponentId: 'exec',
    projectConnection: 'Executor của harness nâng cấp ở Module 5 sẽ dùng gather để chạy song song nhiều tool call LLM sinh ra, và wait_for để timeout từng cái — đúng pattern của bài này.',
  },
];

// ── English translations ──────────────────────────────────────
import { applyEn, type LessonEn } from './i18n';

const EN: Record<string, LessonEn> = {
  'm2-l1': {
    titleEn: 'Variables, Data Types & Collections',
    objectivesEn: [
      'Use the right data type for each kind of information in agent state',
      'Distinguish mutable vs immutable and the debugging consequences',
      'Model state/registry/observations with dicts and lists',
    ],
    sectionEn: [
      {
        headingEn: 'WHY — why is data type an architectural decision?',
        bodyEn: `Every variable in the harness is a promise about the shape of data. When the LLM returns a decision, it is a JSON string — you must parse it into a dict before use. When the executor records an observation, it is a dict inside a list. Pick the wrong structure (e.g. storing observations as a string instead of a list) → every place that reads it has to work around the mistake.

Beginners learn the syntax \`x = 5\`. Engineers ask: "where does this data live, who reads it, who writes it, which shape minimizes confusion?"`,
      },
      {
        headingEn: 'WHAT — the data types you actually use',
        bodyEn: `- **Numbers** (\`int\`, \`float\`): iteration counts, timeouts, token usage
- **Strings** (\`str\`): task, prompt, tool names, file contents — immutable
- **Booleans** (\`bool\`): ok/success flags in tool results
- **None**: "no value" — different from empty string or 0
- **List** (\`[]\`): ordered, mutable sequence — observations, plan steps, history
- **Dict** (\`{}\`): key→value mapping — state, tool_call, config, registry
- **Tuple** (\`()\`): fixed sequence — usually for multi-part return values
- **Set** (\`{}\`): unique collection — tools already called, tags

The 80/20 rule for the harness: state = dict, observations = list, registry = dict of functions, tool_call = dict.`,
      },
      { headingEn: 'HOW — mutable vs immutable through agent state', bodyEn: 'Read the comments carefully — this is the most common source of "ghost" bugs in new code.' },
      {
        headingEn: 'Choosing structures for harness parts',
        tableEn: {
          headerEn: ['Data', 'Right structure', 'Why not the others'],
          rowsEn: [
            ['Agent state (task, iteration, plan)', 'dict', 'Named access is clear; a list forces remembering positions — error-prone'],
            ['Observations', 'list of dict', 'Has time ordering, appendable; concatenated strings lose structure'],
            ['Tool registry', 'dict {name: function}', 'O(1) lookup by name; a list must be scanned'],
            ['Tool call from LLM', 'dict {type, tool, args}', 'A contract with a schema; tuples have no field names'],
            ['Config (settings.json)', 'dict', 'Maps 1-1 to JSON read/write'],
          ],
        },
      },
      {
        headingEn: 'FAILURE — classic mutable bugs',
        bodyEn: `Mutable default argument: \`def step(state, obs=[])\` — the list is created ONCE at function definition and shared across every call → this run's observations leak into the next. Correct: \`def step(state, obs=None): obs = obs or []\`.

Shallow copy: \`new_state = state.copy()\` only copies the outer layer — nested dicts/lists are still shared. Use \`copy.deepcopy\` when you need an independent snapshot.`,
      },
      {
        headingEn: 'PRACTICE — project connection',
        bodyEn: 'Open the lab below: you will manipulate the state dict + observations list of an agent run — the same structures you will code in the harness.',
      },
    ],
    quizEn: [
      {
        promptEn: 'The best structure for a Tool Registry {tool name → function}?',
        optionsEn: ['list', 'tuple', 'dict', 'set'],
        explanationEn: 'Need lookup by name → dict. List/set have no keys, tuple is immutable.',
        misconceptionEn: 'Registry = lookup by name. If you find yourself writing a for-loop to find a tool by name — that is a sign to use a dict.',
      },
      {
        promptEn: 'Assigning `ctx = state` (state is a dict) then changing `ctx["x"] = 1` also changes `state`.',
        explanationEn: 'Assignment only copies the REFERENCE — ctx and state point to the same dict. For independence you must copy.',
      },
      {
        promptEn: 'Agent observations should be which structure?',
        optionsEn: ['One long string concatenating results', 'A list of dicts/results in time order', 'A set of results', 'An int counting observations'],
        explanationEn: 'Observations are ordered and appended each iteration → list. Strings lose structure, sets lose order.',
      },
      {
        promptEn: 'Run A\'s state["observations"] "leaks" into run B after re-initialization. Likely cause?',
        optionsEn: ['Python bug', 'A mutable default argument or a shared reference to the old list', 'The LLM remembered', 'Global variables self-reset'],
        explanationEn: 'Classic evidence of shared mutable state — check default args and where the list was created.',
      },
    ],
    conceptEn: [
      { definitionEn: 'Types editable in place (list/dict/set) vs types that can only be re-created (str/int/tuple).' },
      { definitionEn: 'A variable points to an object; assignment shares the object, it does not copy.' },
      { definitionEn: 'A committed data shape — which keys a state dict has and their types.' },
    ],
    projectConnectionEn: 'The harness\'s State/Memory is a dict {task, plan, observations, iterations} — you will manipulate exactly this in the lab. Pick the wrong structure here and every other component has to hack around it.',
  },

  'm2-l2': {
    titleEn: 'Conditions, Loops & Program Flow',
    objectivesEn: [
      'Write if/elif/else and loops with clear exit conditions',
      'Explain why every agent loop needs max_iterations (a budget)',
      'Use break/continue and guard clauses in the right places',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `The Agent Loop is a while loop. All of an agent's operational "intelligence" — stopping when done, retrying on failure, giving up when out of budget — is if/else and loop conditions.

Three questions determine a correct loop: **when does it stop? which state changes each iteration? what prevents it from running forever?** If you can't answer the third, you have an infinite loop burning API money.`,
      },
      {
        headingEn: 'WHAT',
        bodyEn: `- **if/elif/else**: branch on data. Check order matters — specific conditions first, general last.
- **for**: iterate over a DEFINED sequence (list, range) — safe because it has an end.
- **while**: loop until the condition is false — powerful but DANGEROUS if the condition never becomes false.
- **break**: exit the loop immediately (found it → stop).
- **continue**: skip the rest of the current iteration, go to the next (skip a bad element).
- **Guard clause**: if bad_condition: return early — flattens code, avoids nested else.`,
      },
      { headingEn: 'HOW — an Agent Loop with all three safety conditions', bodyEn: 'Compare with the naive `while True` version from Module 1: this one has 3 layers of protection — a primary exit condition, a guard for strange input, and a hard budget.' },
      { headingEn: 'The three stop points of a healthy loop' },
      {
        headingEn: 'FAILURE — infinite loops really do cost money',
        bodyEn: `If the LLM never returns final_answer (vague prompt, tools always fail), while True runs forever — every iteration is an API call costing tokens. There are real cases: an agent left running overnight, a several-hundred-dollar bill the next morning.

Rule: every while loop must have a variable that changes each iteration + a stop condition + a hard limit. Use break when "found it", continue to "skip this element".`,
      },
      {
        headingEn: 'PRACTICE — looping through a multi-step plan',
        bodyEn: `Modern agents don't just loop "ask the LLM" — they also loop through a **multi-step plan**: for step in plan. Same skill: for iterates a defined sequence (safe by default), while handles open-ended loops (needs a budget).

The lab below has you implement a loop with a budget and a guard — the exact pattern of the harness's loop.py.`,
      },
    ],
    quizEn: [
      {
        promptEn: 'Why is an agent loop written with `while` rather than `for`?',
        optionsEn: [
          'while is faster',
          'The number of iterations is unknown in advance — it depends on the LLM\'s decisions; you only know the stop condition and the budget',
          'for does not work with dicts',
          'Because the LLM requires while'],
        explanationEn: 'while = "loop until the condition is false" — the exact nature of an agent loop. for is for sequences of known length.',
      },
      {
        promptEn: '`while True` with `if done: break` is safe enough for an agent loop.',
        explanationEn: 'If `done` never becomes True (the LLM never returns final_answer), the loop runs forever. You also need max_iterations.',
      },
      {
        promptEn: 'In the loop, a tool_call names a tool that does not exist in the registry. Correct action?',
        optionsEn: [
          'Crash immediately — a serious error',
          'Record an error observation then continue — so the LLM sees the failure next iteration and tries another way',
          'Repeat immediately without recording anything',
          'Delete old observations'],
        explanationEn: 'Error-as-observation = the agent recovers itself. Crash = lose the whole run; silence = the LLM never knows there was an error.',
      },
      {
        promptEn: 'The check order inside one agent-loop iteration:',
        optionsEn: ['Run the tool', 'Check budget/loop condition', 'Receive a decision from the LLM', 'Branch: final_answer or tool_call or invalid'],
        explanationEn: 'Budget check → ask LLM → branch on decision → (if tool) execute → record observation → back to the check.',
      },
    ],
    conceptEn: [
      { definitionEn: 'An exit/skip condition placed at the top of a block — flattens code instead of nested else.' },
      { termEn: 'Budget / max_iterations', definitionEn: 'A hard cap on loop iterations — the last resort against infinite loops burning resources.' },
      { definitionEn: 'Something always true at the top of each iteration — if no variable changes, the loop never ends.' },
    ],
    projectConnectionEn: 'The Agent Loop in the harness is a while-loop with 3 safety layers: final_answer, a guard for strange decisions, and MAX_ITERATIONS. You will implement this exact structure in the lab.',
  },

  'm2-l3': {
    titleEn: 'Functions & Modular Programming',
    objectivesEn: [
      'Write functions with clear contracts: params, return, side effects',
      'Distinguish pure functions from side-effecting ones and why that matters for testing',
      'Apply separation of responsibilities: one function, one job',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `Your harness will have ~10 functions: parse_task, ask_llm, execute_tool, run_agent, verify... Each function is a "brick" that can be tested separately, replaced, reused.

When the agent is wrong, you don't read 500 lines — you ask "which function owns this link?" and test it alone. That is only possible when each function has a clear responsibility and a clear contract.`,
      },
      {
        headingEn: 'WHAT — anatomy of a good function',
        bodyEn: `- **Signature**: name + params — conveys 80% of the purpose. \`execute_tool(registry, name, args)\` reads clearly.
- **Return value**: one type, one meaning. Return a consistent \`{"ok": bool, ...}\` dict — not a string one day and None the next.
- **Scope**: variables inside a function die when it ends. Outer (global/module) variables are readable but mutating them is a dangerous side effect.
- **Pure function**: same input → same output, touches nothing outside. Easiest to test.
- **Side effect**: reading files, calling APIs, writing logs, mutating outer dicts. Necessary but must be CONCENTRATED — gather into a few functions, don't scatter everywhere.`,
      },
      { headingEn: 'HOW — pure vs side-effect within the same tool', bodyEn: 'Separate the "deciding" part (pure: build_prompt, parse) from the "acting" part (side effects: read_file, ask_llm). All hard-to-test logic lives in a few thin mockable functions.' },
      {
        headingEn: 'Splitting responsibilities in the harness',
        tableEn: {
          headerEn: ['Function', 'SOLE responsibility', 'Pure?'],
          rowsEn: [
            ['build_prompt()', 'Assemble task+state+tools into a prompt string', 'Yes'],
            ['ask_llm()', 'Call the API, return the raw response', 'No (network)'],
            ['parse_decision()', 'Validate response → decision dict', 'Yes'],
            ['execute_tool()', 'Look up registry, call tool, catch errors', 'No (tool side effects)'],
            ['verify()', 'Compare claimed vs actual', 'Mostly'],
          ],
        },
      },
      {
        headingEn: 'FAILURE — a function doing too much',
        bodyEn: `Signs of a "fat" function: hard to name, needs comments splitting sections, a flag parameter like \`mode="a"|"b"\` doing two different jobs, different return types per branch.

Consequence: can't test in isolation, fixing one branch breaks another. Cure: split into small functions by responsibility — \`run_agent\` orchestrates, it doesn't parse or make HTTP calls itself.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'The lab below asks you to read code and predict output — a direct check of your understanding of scope, return, and side effects.' },
    ],
    quizEn: [
      {
        promptEn: 'What is a pure function?',
        optionsEn: [
          'A function with no parameters',
          'A function: same input → same output, touches no outside state/file/network',
          'A function that returns quickly',
          'A function with no if/else'],
        explanationEn: 'Pure = deterministic + no side effects. Easiest to test, cacheable, safe to reuse.',
      },
      {
        promptEn: 'Why separate build_prompt() (pure) from ask_llm() (API call)?',
        optionsEn: [
          'To make the code longer and more professional-looking',
          'To test prompt generation without paying for API calls — the valuable logic lives in the pure part',
          'Because Python requires it',
          'No reason'],
        explanationEn: 'This is the "functional core, imperative shell" principle: testable logic goes into pure functions; side effects live in a thin outer layer.',
      },
      {
        promptEn: 'A function returning different types per branch (sometimes dict, sometimes None, sometimes string) is good design.',
        explanationEn: 'The caller must if/else every return type — bugs at every call site. One function, one output "shape": return {"ok":...} consistently.',
      },
      {
        promptEn: 'execute_tool() catches tool exceptions and returns an error dict instead of letting them blow up. Main reason?',
        optionsEn: [
          'Exceptions are slow',
          'Turn errors into data (observations) for the loop/LLM to handle — keep the boundary between "tool failed" and "loop crashed"',
          'To hide errors from the user',
          'No reason'],
        explanationEn: 'The executor\'s contract: always return a dict — the loop can\'t distinguish a tool error from its own crash.',
      },
    ],
    conceptEn: [
      { definitionEn: 'Same input → same output, no side effects — the ideal unit test target.' },
      { definitionEn: 'A function interacting with the outside world: I/O, network, mutating shared state.' },
      { definitionEn: 'Logic lives in pure functions; side effects in a thin outer shell.' },
      { definitionEn: 'Name + params + return type: the interface callers rely on.' },
    ],
    projectConnectionEn: 'Each harness component is a function (later a class) with a contract: ask_llm(prompt)→decision, execute_tool(call)→observation, verify(result)→verdict. Consistent contracts = a composable system.',
  },

  'm2-l4': {
    titleEn: 'Classes, Objects & Modules',
    objectivesEn: [
      'Package state + behavior into a class when standalone functions aren\'t enough',
      'Use composition to assemble objects instead of inheritance',
      'Organize code into modules/packages and import correctly',
    ],
    sectionEn: [
      {
        headingEn: 'WHY — when do you need a class?',
        bodyEn: `When you catch yourself passing the same 3-4 variables through every function (\`state, registry, config, logger\`) — that's a sign they belong together in an object. A class = "a function with its own memory": state (attributes) + behavior (methods) packaged together.

AgentHarness is a class because it has BOTH state (observations, budget) AND behavior (run, step). A Tool is a class when it needs its own config (timeout, retry) + behavior (execute).`,
      },
      {
        headingEn: 'WHAT',
        bodyEn: `- **Class** = the blueprint; **object/instance** = a concrete thing built from it.
- **Attribute**: the object's data — \`self.observations\`.
- **Method**: a function attached to an object, first param is \`self\`.
- **Encapsulation**: keep internals inside; the outside only touches the interface (public methods).
- **Composition**: an object CONTAINS other objects — a Harness has-a Registry, has-a Executor. More flexible than inheritance.
- **Module**: a .py file; **package**: a directory with __init__.py. \`from registry import TOOLS\`.`,
      },
      { headingEn: 'HOW — composition assembling the harness', bodyEn: 'No inheritance here — only "A has-a B". This is how real systems are assembled: each component is a class with one responsibility, injected via __init__.' },
      {
        headingEn: 'Modules — splitting files by responsibility',
        bodyEn: `When a file exceeds ~200-300 lines or covers multiple "topics", split into modules:

\`\`\`
harness/
  __init__.py
  loop.py      # AgentHarness
  registry.py  # ToolRegistry
  executor.py  # Executor
  tools/       # real tools package
    fs.py      # read_file, write_file
    net.py     # http_get
\`\`\`

\`loop.py\` does \`from registry import ToolRegistry\` — dependencies flow one direction: loop → executor → registry → tools. If tools imports loop back → circular dependency — a sign of wrong boundaries.`,
      },
      {
        headingEn: 'FAILURE — when NOT to use a class',
        bodyEn: `A class with 1 method and no state = a function in disguise. \`class Helper: def do(self, x): return x*2\` — just write \`def do(x)\`.

Conversely, deep inheritance (Agent → BaseAgent → BaseRunner → Object) makes data flow opaque — composition answers "has-a" more clearly than "is-a".`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab below: implement a Tool class + a registry with validation — a miniature of the harness\'s executor/registry.' },
    ],
    quizEn: [
      {
        promptEn: 'When should code be grouped into a class?',
        optionsEn: [
          'Always — OOP is the standard',
          'When state and behavior belong together (an object "with memory")',
          'When you have more than 2 functions',
          'Never — functions are enough'],
        explanationEn: 'Class = packaging state + behavior. No state → a plain function is simpler.',
      },
      {
        promptEn: 'Executor receives the registry via __init__ (composition) instead of creating it. Benefit?',
        optionsEn: [
          'Saves memory',
          'Test Executor with a fake registry; swap in a different registry without editing Executor — dependency injection',
          'Required by Python',
          'Runs faster'],
        explanationEn: 'Injecting dependencies via __init__ = test with mocks + swap implementations. This is how the harness tests the executor without calling real tools.',
      },
      {
        promptEn: 'tools.py importing loop.py while loop.py also imports tools.py is a fine design.',
        explanationEn: 'Circular import — signals wrong component boundaries. Dependencies must flow one way: loop → executor → registry → tools.',
      },
      {
        promptEn: 'Why does composition ("Harness has-a Executor") usually beat inheritance ("Harness is-a Executor")?',
        optionsEn: [
          'Composition runs faster',
          'Clear responsibility boundaries, easy component swaps, testable parts — inheritance fuses two things into one',
          'Inheritance does not exist in Python',
          'No real reason'],
        explanationEn: '"Has-a" is flexible: swap Executor for DockerExecutor without touching Harness. "Is-a" locks the relationship rigid.',
      },
    ],
    conceptEn: [
      { definitionEn: 'Hiding internal details; communicating through a public interface.' },
      { definitionEn: '"Has-a" — an object containing other objects; a flexible alternative to inheritance.' },
      { definitionEn: 'Passing dependencies through the constructor instead of self-creating — easy testing/swapping.' },
      { definitionEn: 'Two modules importing each other — signals wrong design boundaries.' },
    ],
    projectConnectionEn: 'ToolRegistry and Executor in the harness are two composition classes: the Executor injects the Registry via __init__. The same model you code in this lab — same pattern, just more tools.',
  },

  'm2-l5': {
    titleEn: 'Exception Handling & Error Management',
    objectivesEn: [
      'Use try/except/finally deliberately — catch the right error type at the right layer',
      'Turn tool errors into observations so the agent recovers itself',
      'Decide: retry vs return error vs stop — based on error type',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `In an agent system, errors are not exceptional — they are the NORMAL path: missing files, API timeouts, the LLM returning broken JSON, a tool not in the registry. If every error is a crash, your agent lives about 3 minutes.

The harness's pivotal design: **the executor never lets a tool exception escape** — it catches it, wraps it into an observation {"ok": false, "error": ...}, hands it back to the LLM. The LLM reads the error and tries another way. That is real "self-healing".`,
      },
      {
        headingEn: 'WHAT',
        bodyEn: `- **Exception**: an object signaling something abnormal, propagating up the call stack until someone catches it (or it crashes).
- **try/except**: \`except SpecificError\` — catch the right kind; \`except Exception\` catches everything (dangerous if it swallows errors).
- **finally**: always runs — closing files, releasing locks, error or not.
- **Error propagation**: exceptions bubble up the call stack layer by layer — catch at the layer that KNOWS what to do with it.
- **Error as data**: return {"ok": false, "error": msg} instead of raising — turn the incident into input for the decision layer.`,
      },
      { headingEn: 'HOW — the executor turns exceptions into observations', bodyEn: 'except order matters: specific first, general last (except Exception at the end). Each error type carries the info the LLM needs to act differently: unknown_tool includes the available tool list, timeout is marked retryable.' },
      {
        headingEn: 'Retry or not? — classifying errors',
        tableEn: {
          headerEn: ['Error', 'Type', 'Strategy'],
          rowsEn: [
            ['Timeout, network glitch, rate limit', 'Transient', 'Retry with backoff + a max attempt count'],
            ['File not found, tool does not exist', 'Deterministic', 'No retry — return the error so the LLM changes approach'],
            ['LLM returns broken JSON', 'Model', 'Retry with a corrected prompt + max retries'],
            ['Bug in the harness code', 'Fatal', 'Stop, report — retrying only hides it'],
          ],
        },
      },
      {
        headingEn: 'FAILURE — bare except swallows evidence',
        bodyEn: `\`except: pass\` is a debugging crime: an error occurs, nobody knows, the system returns empty results and you lose 3 hours hunting a ghost.

Rule: if you catch an exception, either handle it fully, LOG it and re-raise, or turn it into an error observation with detail. Never stay silent.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab: implement execute_tool to contract — tool failures become structured observations, classified retryable.' },
    ],
    quizEn: [
      {
        promptEn: 'Why does the executor return {"ok": false, "error": ...} instead of letting the exception escape?',
        optionsEn: [
          'It looks nicer',
          'So the error becomes data the LLM can read → the agent recovers itself instead of crashing the whole run',
          'Exceptions cannot be used in loops',
          'To hide the error'],
        explanationEn: 'Error-as-data is a pillar of agent reliability: every incident becomes an observation → the LLM adjusts.',
      },
      {
        promptEn: 'Where should except Exception go?',
        optionsEn: [
          'First — catches the most',
          'Last — after the specific excepts, as a safety net',
          'Never use it',
          'Instead of all other excepts'],
        explanationEn: 'excepts are checked in order — specific first. Putting Exception first swallows every error before its dedicated handling.',
      },
      {
        promptEn: 'A tool call hits FileNotFoundError. Correct loop action?',
        optionsEn: [
          'Retry immediately 5 times',
          'Stop the run',
          'Return an error observation to the LLM — deterministic error, retrying with the same args fails identically',
          'Ignore it, move to another tool'],
        explanationEn: 'A missing file is deterministic — retrying changes nothing. The LLM needs to know so it can try another path or create the file.',
      },
      {
        promptEn: '`except: pass` is acceptable when the error is "unimportant".',
        explanationEn: 'Silently swallowing errors = losing evidence. At minimum log it; better, return an error observation with detail.',
      },
      {
        promptEn: 'The LLM returns unparseable JSON. The MOST reasonable strategy?',
        optionsEn: [
          'Crash — bad prompt',
          'Retry forever',
          'Retry up to N times with an augmented prompt "return JSON matching the schema", then return an error observation',
          'Ignore the response'],
        explanationEn: 'A model error is transient-ish: bounded retry with a fixed prompt; if it still fails, error-as-data — no crash, no infinite loop.',
      },
    ],
    conceptEn: [
      { definitionEn: 'Returning errors as values instead of exceptions — the layer above decides how to handle them.' },
      { definitionEn: 'Temporary failures (retryable) vs fixed failures (retry is useless).' },
      { definitionEn: 'An exception travels up the call stack to the layer that catches it — pick the layer with context to handle it.' },
      { definitionEn: 'The block that always runs after try — cleans up resources regardless of outcome.' },
    ],
    projectConnectionEn: 'This is the Tool Executor\'s core contract: every tool incident → observation {"ok": false, error, retryable}. This lab is literally the executor.py code of your harness.',
  },

  'm2-l6': {
    titleEn: 'Files, JSON & Serialization',
    objectivesEn: [
      'Read/write text files safely (context manager, encoding)',
      'Serialize/deserialize state via JSON and understand its limits',
      'Design the config file and trace log for the harness',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `Everything that "survives" one agent run goes through serialization: config read at startup, trace log written each step, a state snapshot saved for resume, the tool_call schema sent to the LLM — all JSON.

JSON is the "common language" between Python and the world: APIs speak JSON, config files are JSON, LLM tool_calls are JSON. Mastering it = mastering the boundary between your program and the outside.`,
      },
      {
        headingEn: 'WHAT',
        bodyEn: `- **File I/O**: \`with open(path, 'r'/'w'/'a', encoding='utf-8') as f\` — with guarantees the file closes even on error.
- **JSON types**: object→dict, array→list, string→str, number→int/float, true/false→bool, null→None.
- **Serialize**: \`json.dumps(obj)\` → string; \`json.load(f)\` → object.
- **JSON limits**: no sets, tuple→list, no datetime, no functions, keys are always strings.
- **JSONL** (one JSON object per line): the standard format for traces/logs — appendable, streamable.`,
      },
      { headingEn: 'HOW — serializing agent run state', bodyEn: 'JSON\'s three roles in the harness: config (read in), trace (written out append-only), snapshot (two-way write/read for resume).' },
      {
        headingEn: 'FAILURE — what JSON cannot handle',
        bodyEn: `\`json.dumps({"fn": print, "s": {1,2}})\` → TypeError. Functions, sets, datetimes, class instances cannot be serialized.

Design consequence: **keep state "JSON-pure"** — only str/int/float/bool/None/list/dict. For complex objects, extract the needed fields into a dict before putting them in state. This is why the LLM's tool_call is designed as a plain dict.`,
      },
      {
        headingEn: 'PRACTICE — why the trace is JSONL not JSON',
        bodyEn: `A large JSON file must be fully read to parse; appending means re-writing the whole thing. JSONL (each line an independent object) allows: O(1) append with 'a', line-by-line streaming reads, filtering with grep/jq. Every serious logging system uses this form.

In the lab you will write/read a real trace.jsonl of an agent run.`,
      },
    ],
    quizEn: [
      {
        promptEn: 'Why use `with open(...)` instead of `f = open(...); f.close()`?',
        optionsEn: [
          'It is shorter',
          'with guarantees the file closes even if an exception escapes midway — no resource leak',
          'It is faster',
          'with allows writing files'],
        explanationEn: 'A context manager = automatic finally. An open file never closed = a leaked file descriptor.',
      },
      {
        promptEn: 'json.dumps() can serialize every Python type (set, function, datetime).',
        explanationEn: 'Only str/int/float/bool/None/list/dict. Keep state "JSON-pure" so snapshot/resume works.',
      },
      {
        promptEn: 'Why does the harness trace log use JSONL instead of one JSON array?',
        optionsEn: [
          'JSONL is prettier',
          'O(1) append per event + read/filter line by line without parsing the whole file',
          'JSON arrays are invalid',
          'Because the LLM requires it'],
        explanationEn: 'Appending one line vs re-reading/re-writing the whole array — and one bad line does not corrupt the whole file.',
      },
      {
        promptEn: 'resume() reads state.json but the file is corrupted mid-way (invalid JSON). Correct behavior?',
        optionsEn: [
          'Crash — corrupt data',
          'Catch JSONDecodeError, log a warning, initialize default state — a fresh run',
          'Ignore it, use anyway',
          'Retry reading forever'],
        explanationEn: 'Corrupt state = accept losing the old session, start clean, BUT you must log — silence loses evidence.',
      },
    ],
    conceptEn: [
      { definitionEn: 'Turning an in-memory object into a storable/transmittable form (JSON text).' },
      { definitionEn: 'One JSON object per line — the append-only format for logs/traces.' },
      { termEn: 'Context manager (with)', definitionEn: 'Guarantees resources are released even on error.' },
      { definitionEn: 'Data containing only str/int/float/bool/None/list/dict — serializable.' },
    ],
    projectConnectionEn: 'The harness Logger/Tracer writes one JSONL line per event to trace.jsonl; the State component serializes to state.json for resume; config.json configures everything. Three JSON roles you just coded.',
  },

  'm2-l7': {
    titleEn: 'Async/Await & Asynchronous Programming',
    objectivesEn: [
      'Explain the event loop conceptually: one thread, many interleaved tasks',
      'Distinguish what async helps (parallel I/O) and what it does NOT (faster CPU)',
      'Apply timeout and cancellation to tool calls',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `Your agent calls 3 independent tools: read 2 files + call 1 API. Sequential: 100ms + 100ms + 300ms = 500ms. Parallel: 300ms. For an agent making dozens of I/O calls per run, this is the difference between 3 seconds and 30 seconds.

But async does NOT make the CPU faster — it only fills WAITING time. Heavy computation still blocks. Understand the scope = use it in the right place.`,
      },
      {
        headingEn: 'WHAT',
        bodyEn: `- **Sync**: each call finishes before the next runs — simple, predictable.
- **Event loop**: one thread coordinating many coroutines — when one "waits" (await I/O), the thread runs another.
- **async def**: defines a coroutine — a function that can PAUSE at await.
- **await**: "wait here, yield the thread to other work, come back when done".
- **asyncio.gather**: run many coroutines concurrently.
- **Timeout**: \`asyncio.wait_for\` — the safeguard for things that "might hang".`,
      },
      { headingEn: 'HOW — the event loop interleaving 3 coroutines on ONE thread' },
      { headingEn: 'Async in the executor — parallel tool calls + timeout', bodyEn: 'The harness pattern: gather for fan-out (many tools at once), wait_for for per-call timeout, CancelledError for when the user/harness cancels a run midway.' },
      {
        headingEn: 'FAILURE — when async backfires',
        bodyEn: `- **Forgetting await**: the coroutine never runs — "called it but nothing happened" = created a coroutine but forgot to await.
- **await inside a sequential for**: \`for c in calls: await one(c)\` — sequential again! For parallelism you need gather.
- **CPU-bound inside async**: heavy computation between two awaits locks the whole event loop — every other coroutine freezes.
- **Async when not needed**: adds complexity (viral: callers of async must be async) for zero benefit with a single I/O.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Predict lab: read async code and predict the output order — the skill of "running the event loop in your head" before real debugging.' },
    ],
    quizEn: [
      {
        promptEn: 'What does async/await speed up?',
        optionsEn: [
          'Heavy computation',
          'Total time when there are many independent WAITING operations (I/O, network, disk)',
          'Everything',
          'Nothing'],
        explanationEn: 'Async fills waiting time with other work. CPU-bound gains nothing — still one thread.',
      },
      {
        promptEn: '`for c in calls: await run_tool(c)` runs the tools in parallel.',
        explanationEn: 'await inside for = waits for each one to finish → sequential. Parallelism needs asyncio.gather (or create_task).',
      },
      {
        promptEn: 'Why do tool calls need asyncio.wait_for / timeout?',
        optionsEn: [
          'For pretty code',
          'A tool can hang (network, deadlock) — a timeout turns "hung forever" into an error observation',
          'Python requires it',
          'Saves memory'],
        explanationEn: 'Like max_iterations for loops: timeout is a time budget per call — the bounded-execution principle.',
      },
      {
        promptEn: 'Calling a coroutine but forgetting `await`. Result?',
        optionsEn: [
          'Immediate error',
          'The coroutine is created but NEVER runs — "nothing happened", a silent bug that is hard to spot',
          'Runs in the background',
          'Runs twice'],
        explanationEn: 'async def creates a coroutine object; only await/the event loop executes it. Symptom: "called it but no log appears".',
      },
      {
        promptEn: 'In the event loop, one coroutine does 10s of heavy computation between two awaits. What happens to the others?',
        optionsEn: [
          'They run normally',
          'They freeze for 10s — the event loop is ONE thread; coroutines only yield at await',
          'They move to another thread',
          'They get cancelled'],
        explanationEn: 'Cooperative scheduling: no preemption — a CPU-greedy coroutine freezes the whole loop. Heavy CPU must go through a thread/process.',
      },
    ],
    conceptEn: [
      { definitionEn: 'One thread coordinating many coroutines — they yield to each other at each await (cooperative).' },
      { definitionEn: 'A function that can pause at await — only runs when scheduled by the event loop.' },
      { definitionEn: 'Runs multiple coroutines concurrently, waits for all — the fan-out pattern.' },
      { definitionEn: 'Every operation has a limit: timeout per call, max_iterations per loop.' },
    ],
    projectConnectionEn: 'The harness\'s upgraded Executor in Module 5 will use gather to run the multiple tool calls an LLM emits in parallel, and wait_for to time out each one — this lesson\'s exact pattern.',
  },
};

applyEn(m2Lessons, EN);
