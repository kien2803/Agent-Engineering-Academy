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
