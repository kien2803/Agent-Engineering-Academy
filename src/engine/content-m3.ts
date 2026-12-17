import type { Lesson } from './types';

// Module 3 — Software Engineering & System Architecture (authored, Vietnamese).

export const m3Lessons: Lesson[] = [
  {
    id: 'm3-l1', moduleId: 'm3', index: 1, minutes: 30, hasContent: true,
    title: 'What is Software Engineering?',
    objectives: [
      'Phân biệt "code chạy được" vs "hệ thống bảo trì được"',
      'Liệt kê các yêu cầu phi-chức-năng: maintainability, testability, observability',
      'Nhận ra mọi quyết định thiết kế là trade-off, không có đáp án tuyệt đối',
    ],
    sections: [
      { type: 'text', heading: 'WHY — programming ≠ software engineering',
        body: `Viết script chạy đúng một lần là programming. Software engineering bắt đầu khi: code phải sống 6 tháng, người khác (hoặc bạn của tương lai) phải sửa nó, nó chạy trong điều kiện bạn không kiểm soát, và "đúng" không phải nhị phân mà là một spectrum (đủ đúng, đủ nhanh, đủ rẻ).

AI sinh code rất giỏi ở "chạy được một lần". Phần còn lại — cấu trúc, ranh giới, khả năng debug, trade-off — là kỹ năng của bạn. Đây là lý do khóa học này tồn tại.` },
      { type: 'text', heading: 'WHAT — các trụ cột của một hệ thống "được kỹ sư hóa"',
        body: `- **Requirements**: hệ thống phải làm gì (functional) và phải tốt thế nào (non-functional: latency, reliability, cost).
- **Components & responsibilities**: mỗi phần làm MỘT việc, có interface rõ.
- **Maintainability**: người lạ đọc hiểu + sửa được mà không phá chỗ khác.
- **Testability**: từng component kiểm chứng được riêng lẻ.
- **Observability**: nhìn thấy bên trong hệ thống khi nó chạy (log, trace, metrics).
- **Trade-offs**: mọi quyết định đổi thứ này lấy thứ kia — tốc độ vs độ chắc, đơn giản vs linh hoạt.` },
      { type: 'table', heading: 'Vibe coding vs engineering — cùng một yêu cầu',
        table: { header: ['Tình huống', 'Vibe coding', 'Engineering'],
          rows: [
            ['Tool call lỗi', '"AI ơi sửa đi"', 'Đọc trace → định vị mắt xích → root cause → fix + test'],
            ['Thêm feature', 'Vá vào chỗ chạy được đầu tiên', 'Hỏi component nào SỞ HỮU trách nhiệm này'],
            ['Chọn thiết kế', 'Cái đầu tiên chạy được', 'Liệt kê option, đánh giá trade-off, ghi lý do'],
            ['"Xong"', '"Chạy được demo"', 'Có test, có log, có cách biết nó sai khi nó sai'],
          ] } },
      { type: 'text', heading: 'HOW — quy trình kỹ sư thực tế',
        body: `1. **Hiểu yêu cầu + ràng buộc** trước khi viết dòng nào (agent cần chạy trong giới hạn gì? bao nhiêu token/call?)
2. **Phác kiến trúc** trên giấy: component nào, trách nhiệm gì, nói chuyện qua interface nào.
3. **Implement theo ranh giới** — mỗi component độc lập test được.
4. **Verify** — test, trace, benchmark; không tin "chạy được một lần".
5. **Iterate** — hệ thống tốt là hệ thống được refactor liên tục.` },
      { type: 'callout', calloutKind: 'err', heading: 'FAILURE — dấu hiệu hệ thống chưa được kỹ sư hóa',
        body: `- Sửa một chỗ, hỏng ba chỗ khác (coupling cao)
- Không ai biết vì sao code viết thế (không quyết định nào được ghi lại)
- Lỗi chỉ phát hiện khi user phàn nàn (không observability)
- "Đừng đụng vào đoạn đó, nó đang chạy" (không test, không hiểu)` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-01: điều hướng một repo lạ bằng terminal — bước đầu của "đọc hệ thống như kỹ sư".' },
    ],
    quiz: [
      { id: 'm3l1-q1', kind: 'mcq', level: 1,
        prompt: 'Điểm khác biệt cốt lõi giữa programming và software engineering?',
        options: [
          'Engineering dùng ngôn ngữ khó hơn',
          'Engineering quan tâm code sống lâu: bảo trì, test, quan sát, người khác đọc được — không chỉ "chạy được"',
          'Engineering có nhiều file hơn',
          'Không khác gì'],
        answer: 1,
        explanation: 'Một lần chạy đúng là xác suất; chạy đúng liên tục trong điều kiện thay đổi là engineering.' },
      { id: 'm3l1-q2', kind: 'mcq', level: 2,
        prompt: 'Non-functional requirement là gì?',
        options: [
          'Yêu cầu về tính năng',
          'Yêu cầu về CHẤT LƯỢNG của hệ thống: latency, reliability, cost, security',
          'Yêu cầu bị hủy',
          'Yêu cầu của user'],
        answer: 1,
        explanation: '"Agent phải trả trong <30s, <50k token, không mất state khi crash" — đó là non-functional.' },
      { id: 'm3l1-q3', kind: 'truefalse', level: 2,
        prompt: 'Một thiết kế "đúng" tồn tại độc lập với context.',
        answer: false,
        explanation: 'Mọi thiết kế là trade-off theo ràng buộc: prototype cần tốc độ, production cần reliability. "Đúng" phụ thuộc mục tiêu.' },
      { id: 'm3l1-q4', kind: 'mcq', level: 3,
        prompt: 'Hệ thống "đừng đụng vào đoạn đó, nó đang chạy" mắc bệnh gì?',
        options: [
          'Quá nhiều test',
          'Thiếu test + thiếu hiểu biết + coupling cao — code không kiểm chứng được nên sợ sửa',
          'Documentation quá nhiều',
          'Quá đơn giản'],
        answer: 1,
        explanation: 'Sợ refactor = không có test làm lưới an toàn và/hoặc không hiểu data flow. Đó là nợ kỹ thuật hiện hình.' },
    ],
    labIds: ['lab-cli-01'],
    concepts: [
      { term: 'Functional / Non-functional requirement', definition: 'Hệ thống làm gì vs hệ thống tốt thế nào (latency, reliability, cost).' },
      { term: 'Maintainability', definition: 'Khả năng người lạ hiểu, sửa, mở rộng code mà không phá chỗ khác.' },
      { term: 'Trade-off', definition: 'Quyết định đổi một chất lượng lấy chất lượng khác — không có lựa chọn "miễn phí".' },
      { term: 'Technical debt', definition: 'Chi phí tích lũy của quyết định nhanh-nhưng-cẩu thả — trả sau bằng sợ-sửa.' },
    ],
    projectConnection: 'Toàn bộ khóa học là "engineering một AI Agent Harness": mỗi module thêm một yêu cầu non-functional — reliability (M5), isolation (M6), observability (M7) — vào cùng một hệ thống.',
  },

  {
    id: 'm3-l2', moduleId: 'm3', index: 2, minutes: 35, hasContent: true,
    title: 'Components, Modules & Separation of Concerns',
    objectives: [
      'Chia hệ thống theo trách nhiệm (concern), không theo loại kỹ thuật',
      'Thiết kế interface giữa components: hợp đồng nhỏ, ổn định',
      'Đánh giá coupling (sự dính nhau) và cohesion (sự gắn kết nội bộ)',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Hệ thống 10.000 dòng một file không đọc được — não người chỉ giữ ~7 thứ cùng lúc. Chia component là cách chúng ta "đánh lừa" độ phức tạp: mỗi phần đủ nhỏ để hiểu trọn, ghép lại bằng interface mỏng.

Với harness: Planner lo "quyết định làm gì", Executor lo "chạy tool", Verifier lo "kết quả có đúng không". Nếu Planner tự chạy tool, bạn vừa mất khả năng test planner mà không chạm filesystem.` },
      { type: 'text', heading: 'WHAT',
        body: `- **Component**: đơn vị có trách nhiệm rõ + interface rõ (module, class, service).
- **Separation of concerns**: mỗi concern (quyết định, thực thi, lưu trữ, kiểm chứng) một chủ sở hữu.
- **Interface/contract**: phần hai bên cam kết — params, kiểu trả về, lỗi có thể. Nhỏ + ổn định > to + tiện.
- **Coupling**: mức độ A phụ thuộc chi tiết của B. Cao = sửa B phá A.
- **Cohesion**: mức độ các phần trong component cùng một mục đích. Cao = component "về một việc".

Nguyên tắc: **high cohesion, low coupling**.` },
      { type: 'diagram', heading: 'HOW — bản đồ component của harness (click để xem trách nhiệm)', diagramId: 'harness-arch',
        body: 'Để ý mỗi node là MỘT concern: Input nhận task, Loop điều phối, Executor chạy, Verifier kiểm chứng, Logger ghi vết. Mũi tên = hợp đồng dữ liệu giữa chúng.' },
      { type: 'code', heading: 'Interface mỏng vs interface "rò"',
        code: { lang: 'python', source: `# TỐT: interface nhỏ — executor chỉ cần biết "gọi tool này"
def execute(call: dict) -> dict: ...        # in: tool_call, out: observation

# XẤU: executor cần biết cấu trúc bên trong state của loop
def execute(call, state, logger, config, retry_policy, callbacks): ...

# RÒ: loop đọc thẳng biến trong của executor
executor._internal_count += 1             # phá encapsulation — giờ hai component dính chặt` },
        body: 'Cứ mỗi tham số hay field bên ngoài đụng vào là một mối dính. Giữ interface 2-3 tham số có nghĩa; dữ liệu đi qua bằng dict có schema rõ, không bằng "mọi thứ đối tượng kia có".' },
      { type: 'table', heading: 'Vị trí ranh giới trong harness',
        table: { header: ['Hai component', 'Hợp đồng qua', 'Nếu ranh giới mờ'],
          rows: [
            ['Loop ↔ LLM', 'prompt string ↔ decision dict', 'Loop parse text tự do của LLM = coupling vào phrasing'],
            ['Loop ↔ Executor', 'tool_call dict ↔ observation dict', 'Loop biết tool cụ thể = thêm tool phải sửa loop'],
            ['Executor ↔ Tool', 'args dict ↔ result dict', 'Executor gọi tool function trực tiếp = không validate được'],
            ['Mọi thứ ↔ Logger', 'event dict → trace', 'Component tự print = log rời rạc, không correlation'],
          ] } },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE — ranh giới sai thì đau thế nào',
        body: `- Loop gọi trực tiếp open() → không thay file giả khi test; tool call "đọc internet" không đi qua được.
- Verifier gọi lại LLM để "hỏi kết quả đúng không" → kiểm chứng lệ thuộc chính thứ có thể nói dối.
- Chia theo LOẠI kỹ thuật (utils.py, helpers.py, misc.py) → mọi file làm mọi việc, không ai sở hữu gì.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-05: lần theo ranh giới planner/registry/executor/verifier trong một repo thật — nhận diện concern nào ở file nào.' },
    ],
    quiz: [
      { id: 'm3l2-q1', kind: 'mcq', level: 1,
        prompt: 'High cohesion, low coupling nghĩa là gì?',
        options: [
          'Nhiều component, ít file',
          'Mỗi component gắn kết nội bộ theo một mục đích; giữa các component ít phụ thuộc chi tiết lẫn nhau',
          'Code ngắn, file nhiều',
          'Tất cả trong một class'],
        answer: 1,
        explanation: 'Cohesion cao = component "về một việc". Coupling thấp = sửa component A không phá B.' },
      { id: 'm3l2-q2', kind: 'mcq', level: 2,
        prompt: 'Vì sao Verifier không nên hỏi LLM "kết quả này đúng không"?',
        options: [
          'LLM chậm',
          'Kiểm chứng phụ thuộc chính nguồn có thể sai — verifier phải check bằng bằng chứng khách quan (file tồn tại? test pass?)',
          'LLM không hiểu câu hỏi',
          'Tốn token — lý do duy nhất'],
        answer: 1,
        explanation: 'Concern của verifier là ground truth. Dùng LLM để verify LLM = vòng xác nhận không kiểm chứng.' },
      { id: 'm3l2-q3', kind: 'truefalse', level: 2,
        prompt: 'Chia code theo file utils.py/helpers.py là separation of concerns tốt.',
        answer: false,
        explanation: 'Đó là chia theo LOẠI, không theo TRÁCH NHIỆM — mọi concern vẫn lẫn nhau, chỉ ở file khác.' },
      { id: 'm3l2-q4', kind: 'mcq', level: 3,
        prompt: 'Executor đọc trực tiếp field nội bộ của state object trong Loop. Vấn đề?',
        options: [
          'Không vấn đề — nhanh',
          'Coupling cao: đổi cấu trúc state phá Executor; phải đi qua interface ổn định',
          'Python không cho phép',
          'Chậm hơn'],
        answer: 1,
        explanation: 'Đụng implementation detail = hai component dính nhau. Interface ổn định cho phép đổi bên trong mà không lan ra.' },
    ],
    labIds: ['lab-cli-05'],
    concepts: [
      { term: 'Concern', definition: 'Một trách nhiệm/lĩnh vực quan tâm riêng: quyết định, thực thi, kiểm chứng, ghi vết.' },
      { term: 'Coupling', definition: 'Mức A lệ thuộc chi tiết của B — cao = sửa một đằng gãy đằng kia.' },
      { term: 'Cohesion', definition: 'Mức các phần trong component cùng phục vụ một mục đích.' },
      { term: 'Interface / Contract', definition: 'Phần giao tiếp hai bên cam kết: params, kiểu trả về, lỗi — nên nhỏ và ổn định.' },
    ],
    projectComponentId: 'loop',
    projectConnection: 'Diagram harness-arch trong Project Workspace chính là bản đồ separation of concerns bạn sẽ build: mỗi node một concern, mỗi cạnh một hợp đồng dữ liệu.',
  },

  {
    id: 'm3-l3', moduleId: 'm3', index: 3, minutes: 35, hasContent: true,
    title: 'Dependencies & Data Flow',
    objectives: [
      'Đọc dependency graph của một hệ thống',
      'Phân biệt data flow (dữ liệu đi đâu) vs control flow (ai điều khiển ai)',
      'Trace một giá trị xuyên qua repo để trả lời "nó đến từ đâu"',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Khi agent sản sinh output sai, câu hỏi không phải "file nào sai" mà là "dữ liệu đã đi qua những mắt xích nào, và mắt xích nào đầu tiên bẻ cong nó?". Đó là data flow.

Còn khi bạn muốn đổi executor: "cái gì sẽ vỡ?" — đó là dependency graph: ai phụ thuộc executor, executor phụ thuộc ai.` },
      { type: 'text', heading: 'WHAT',
        body: `- **Dependency**: A cần B để hoạt động (import, gọi, đọc config của B). A phụ thuộc B.
- **Dependency graph**: đồ thị mũi tên phụ thuộc — phải là DAG (không vòng); vòng = thiết kế gãy.
- **Data flow**: đường đi của DỮ LIỆU qua components — task → prompt → decision → args → observation → answer.
- **Control flow**: ai GỌI ai, ai quyết định thứ tự — loop gọi executor, executor gọi tool.
- Hai thứ thường đi cùng chiều nhưng không phải lúc nào cũng vậy: observation chảy NGƯỢC lại từ tool về loop.` },
      { type: 'mermaid', heading: 'HOW — dependency graph của harness (đi một chiều)',
        mermaid: `flowchart LR
    CLI[Input Handler] --> LOOP[Agent Loop]
    LOOP --> LLM[LLM Client]
    LOOP --> EXEC[Executor]
    LOOP --> VER[Verifier]
    EXEC --> REG[Registry]
    EXEC --> TOOLS[Tools]
    LOOP --> LOG[Logger]
    LOOP --> STATE[State]
    style LLM fill:#1a2230,stroke:#353c46
    style TOOLS fill:#1a2230,stroke:#353c46` },
      { type: 'code', heading: 'Trace một giá trị: "42" đi từ đĩa tới câu trả lời',
        code: { lang: 'python', source: `# data flow của "số từ trong notes.txt":
# [file notes.txt]           dependency: filesystem
#   -> read_file(path)       tool: string content
#   -> word_count(content)   tool: 42 (int)
#   -> observation dict      executor: {"ok":true,"words":42}
#   -> state.observations    state: append
#   -> prompt                loop: "...kết quả: 42..."
#   -> final_answer          llm: "File có 42 từ."
#   -> answer                loop: trả user

# Mỗi mũi tên là một ĐIỂM CÓ THỂ GÃY — debug = tìm mắt xích đầu tiên lệch.` },
        body: 'Khi output sai, bạn đặt "trạm kiểm soát" ở từng mũi tên: đọc file đúng chưa? → dict đúng chưa? → prompt chứa nó chưa? → answer format đúng chưa?' },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE — dependency đi ngược',
        body: `tools.py import loop.py để "tiện log" → circular. Khi đó: không test tool riêng được, đổi loop rủi ro phá tool, build thứ tự phức tạp.

Quy tắc: dependency chỉ đi TỪ điều phối ĐẾN chi tiết — loop phụ thuộc tools, tools không bao giờ biết loop tồn tại.` },
      { type: 'text', heading: 'PRACTICE — trace data flow trong repo thật',
        body: `Khi gặp repo lạ, đừng đọc từ đầu file đến cuối. Hỏi:
1. Input ở đâu? (entry point)
2. Giá trị đó đi đâu? (theo dõi biến qua các hàm)
3. Output sinh ở đâu? (return/print/write)
4. Ai gọi function này? (grep tên)

Lab CLI-05 cho bạn thực hành đúng quy trình này trên repo harness mini.` },
    ],
    quiz: [
      { id: 'm3l3-q1', kind: 'mcq', level: 1,
        prompt: 'Data flow khác control flow ở điểm nào?',
        options: [
          'Không khác',
          'Data flow = đường đi của dữ liệu; control flow = thứ tự ai gọi ai',
          'Data flow là vòng lặp',
          'Control flow là JSON'],
        answer: 1,
        explanation: 'Hai lăng kính khác nhau nhìn cùng một hệ thống: dữ liệu đi đâu vs ai ra lệnh.' },
      { id: 'm3l3-q2', kind: 'mcq', level: 2,
        prompt: 'Vì sao dependency graph của harness phải là DAG (không vòng)?',
        options: [
          'Vòng thì chậm',
          'Vòng phụ thuộc = không component nào đứng độc lập, không test riêng được, thứ tự khởi tạo mơ hồ',
          'DAG đẹp hơn',
          'Python không cho vòng'],
        answer: 1,
        explanation: 'Circular dependency = không ai khởi tạo trước ai được sạch sẽ. DAG = có "đáy" để test dần lên.' },
      { id: 'm3l3-q3', kind: 'mcq', level: 3,
        prompt: 'Agent trả answer sai. Theo data flow, bước đầu tiên là?',
        options: [
          'Sửa phần sinh answer',
          'Tìm mắt xích ĐẦU TIÊN nơi dữ liệu lệch kỳ vọng — đọc observation/prompt trong trace',
          'Chạy lại',
          'Đổi model LLM'],
        answer: 1,
        explanation: 'Lỗi lan theo data flow — sửa mắt xích cuối không chữa gốc ở mắt xích đầu.' },
      { id: 'm3l3-q4', kind: 'truefalse', level: 2,
        prompt: 'Observation chảy từ tool ngược về loop — data flow và control flow luôn cùng chiều.',
        answer: false,
        explanation: 'Control: loop gọi tool. Data: observation trả ngược lại. Hai chiều độc lập — đây là ví dụ chúng khác chiều.' },
    ],
    labIds: ['lab-cli-05', 'lab-predict-state'],
    concepts: [
      { term: 'Dependency graph / DAG', definition: 'Đồ thị phụ thuộc phải không vòng — có "đáy" để build và test dần.' },
      { term: 'Data flow', definition: 'Đường đi của dữ liệu qua các mắt xích, đổi hình dạng ở mỗi bước.' },
      { term: 'Control flow', definition: 'Ai gọi ai, theo thứ tự nào — khác với đường đi của dữ liệu.' },
      { term: 'Trace', definition: 'Theo dõi một giá trị xuyên qua các function/file để định vị nơi nó lệch.' },
    ],
    projectComponentId: 'loop',
    projectConnection: 'Dependency graph của harness bạn vừa thấy: loop ở trung tâm điều phối, mọi component phụ thuộc một chiều. Bạn sẽ tự vẽ nó ở milestone ms3.',
  },

  {
    id: 'm3-l4', moduleId: 'm3', index: 4, minutes: 35, hasContent: true,
    title: 'State Management & System Lifecycle',
    objectives: [
      'Mô tả vòng đời state: init → mutate → persist → restore',
      'Phân biệt in-memory state vs persistent state và khi nào cần cái nào',
      'Hiểu state transition — trạng thái hợp lệ vs không hợp lệ của một run',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Một agent run có vòng đời: khởi tạo → lặp qua các bước → kết thúc (thành công / fail / timeout). Mỗi bước đọc-ghi state. Nếu bạn không mô hình hóa state và vòng đời của nó, bạn sẽ gặp: run "treo" mãi trạng thái RUNNING, resume sau crash với state rác, hai run ghi đè lên nhau.

State là thứ duy nhất biến "chuỗi request độc lập" thành "một hành trình có trí nhớ".` },
      { type: 'text', heading: 'WHAT',
        body: `- **State**: tập dữ liệu biểu diễn tình huống hiện tại — {task, plan, observations, status, i}.
- **State transition**: run chuyển trạng thái theo sự kiện — IDLE → RUNNING → (TOOL_CALL → OBSERVE)* → DONE | FAILED | TIMEOUT.
- **In-memory state**: nhanh, chết theo process — đủ cho một run.
- **Persistent state**: ghi ra file/db — cần cho resume, audit, debug sau khi process chết.
- **Sync update**: ghi xong mới đi tiếp — đơn giản. **Async update**: ghi sau/batched — nhanh hơn nhưng crash có thể mất bản ghi cuối.
- **Lifecycle**: created → initialized → running → terminating → destroyed — mỗi pha có việc riêng (init state, run, flush log, cleanup).` },
      { type: 'mermaid', heading: 'HOW — state machine của một agent run',
        mermaid: `stateDiagram-v2
    [*] --> IDLE
    IDLE --> RUNNING: nhận task, init state
    RUNNING --> TOOL_CALL: LLM quyết định dùng tool
    TOOL_CALL --> RUNNING: observation ghi vào state
    RUNNING --> VERIFY: LLM trả final_answer
    VERIFY --> DONE: pass
    VERIFY --> RUNNING: fail → thử lại (nếu còn budget)
    RUNNING --> TIMEOUT: hết iterations/time
    TOOL_CALL --> FAILED: lỗi không phục hồi
    DONE --> [*]
    FAILED --> [*]
    TIMEOUT --> [*]` },
      { type: 'code', heading: 'State transitions trong code',
        code: { lang: 'python', source: `def transition(state: dict, event: dict) -> dict:
    """Mỗi sự kiện biến state sang trạng thái mới — KHÔNG sửa lung tung."""
    match state["status"], event["type"]:
        case "RUNNING", "tool_call":
            return {**state, "phase": "ACT"}
        case "RUNNING", "observation":
            return {**state, "observations": state["observations"] + [event["data"]]}
        case "RUNNING", "final_answer":
            return {**state, "status": "VERIFYING"}
        case "VERIFYING", "pass":
            return {**state, "status": "DONE", "answer": event["answer"]}
        case "VERIFYING", "fail":
            return {**state, "status": "RUNNING"}   # thử lại trong budget
        case _:
            raise ValueError(f"invalid transition: {state['status']} + {event['type']}")

# Trạng thái không hợp lệ → invalid transition raise ngay
# (ví dụ: đã DONE mà còn tool_call tới)` },
        body: 'Mô hình hóa state + transition rõ ràng biến "code lỗi lạ lúc chạy" thành "sự kiện không hợp lệ cho trạng thái này" — phát hiện sớm thay vì lan nhầm.' },
      { type: 'table', heading: 'In-memory vs persistent state',
        table: { header: ['Nhu cầu', 'In-memory', 'Persistent (file/db)'],
          rows: [
            ['Trong một run đang chạy', 'Đúng — nhanh, đơn giản', 'Thừa — ghi mỗi bước là chậm'],
            ['Resume sau crash', 'Không — mất hết', 'Cần — load lại state'],
            ['Audit/debug sau run', 'Không — process chết là mất', 'Cần — trace.jsonl'],
            ['Share giữa nhiều process', 'Không', 'Cần'],
          ] } },
      { type: 'callout', calloutKind: 'err', heading: 'FAILURE — state không được quản',
        body: `- Async flush mất vài event cuối khi crash → trace thiếu đúng chỗ cần debug.
- State object được nhiều chỗ sửa → không ai biết giá trị "đúng" hiện tại (race).
- Run cũ để status RUNNING mãi sau crash → hệ thống tưởng nó còn sống (cần heartbeat/timeout).` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab predict: đọc code có state transitions và dự đoán trạng thái cuối — kỹ năng "chạy state machine trong đầu".' },
    ],
    quiz: [
      { id: 'm3l4-q1', kind: 'mcq', level: 1,
        prompt: 'Khi nào CẦN persistent state thay vì in-memory?',
        options: [
          'Luôn luôn',
          'Khi cần resume sau crash, audit sau run, hoặc share giữa processes',
          'Khi muốn nhanh',
          'Không bao giờ'],
        answer: 1,
        explanation: 'In-memory đủ cho một run; persist khi giá trị phải sống qua process.' },
      { id: 'm3l4-q2', kind: 'mcq', level: 2,
        prompt: 'Vì sao mô hình hóa state transitions (IDLE→RUNNING→DONE...) thay vì biến tự do?',
        options: [
          'Đẹp hơn',
          'Phát hiện sự kiện không hợp lệ NGAY tại ranh giới (tool_call sau DONE → raise) thay vì để state rác lan',
          'Nhanh hơn',
          'Bắt buộc bởi Python'],
        answer: 1,
        explanation: 'Invalid transition = lỗi sớm, tại chỗ. State tự do = lỗi muộn, ở nơi khác.' },
      { id: 'm3l4-q3', kind: 'truefalse', level: 2,
        prompt: 'Ghi trace bằng async batch luôn an toàn cho debugging.',
        answer: false,
        explanation: 'Crash giữa batch → mất chính các event cuối chứa lỗi. Trade-off: flush sync ở sự kiện quan trọng.' },
      { id: 'm3l4-q4', kind: 'mcq', level: 3,
        prompt: 'Run agent crash đột ngột; restart thấy status="RUNNING" cũ trong state.json. Đây là?',
        options: [
          'Không vấn đề',
          'Stale state — run chết nhưng hệ thống tưởng sống; cần timeout/heartbeat đánh dấu FAILED',
          'Lỗi JSON',
          'Cần restart lại'],
        answer: 1,
        explanation: 'Lifecycle không đóng sạch → zombie state. Production cần "lease": run không báo hiệu sau T giây → FAILED.' },
    ],
    labIds: ['lab-predict-state', 'lab-cli-01'],
    concepts: [
      { term: 'State transition', definition: 'Sự kiện chuyển hệ thống sang trạng thái hợp lệ kế tiếp — transition không hợp lệ = lỗi sớm.' },
      { term: 'Lifecycle', definition: 'Các pha của một run: init → running → terminating → destroyed.' },
      { term: 'Persistence', definition: 'State sống qua process — file/db; cần cho resume và audit.' },
      { term: 'Stale/zombie state', definition: 'Trạng thái từ run đã chết trông như còn sống — cần timeout/lease.' },
    ],
    projectComponentId: 'state',
    projectConnection: 'State component của harness chính là state machine này: nhận event, transition, persist snapshot ra state.json, resume khi cần. Bạn sẽ implement nó ở Module 5.',
  },

  {
    id: 'm3-l5', moduleId: 'm3', index: 5, minutes: 40, hasContent: true,
    title: 'Repository Structure & Design Patterns',
    objectives: [
      'Đọc cấu trúc một repository Python chuẩn',
      'Nhận ra và dùng 3 pattern: Registry, Adapter, Strategy',
      'Có quy trình "làm quen repo lạ" trong 15 phút',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Repository structure là "bản đồ thành phố" của codebase. Repo chuẩn cho bạn đoán file nằm đâu trước khi mở; repo lung tung buộc bạn đọc mọi thứ.

Còn design patterns là "cách nói tắt" của kỹ sư: nói "đây là Registry" và người nghe hiểu ngay tra-cứu-theo-tên, thay-vì-giải-thích-10-dòng.` },
      { type: 'text', heading: 'WHAT — giải phẫu repo chuẩn',
        body: `\`\`\`
project/
  pyproject.toml      # metadata + dependencies — "giấy khai sinh"
  README.md           # đích đọc đầu tiên
  .env.example        # biến môi trường cần (không giá trị thật)
  .gitignore          # thứ không commit
  src/package/        # mã nguồn chính
    __init__.py
    main.py           # entry point
    core/  tools/  adapters/
  tests/              # mirror cấu trúc src
  docs/               # tài liệu, ADR
\`\`\`

Entry point = nơi chương trình BẮT ĐẦU (main.py / __main__.py / CLI command). Tìm nó = tìm đầu mối để trace toàn bộ.` },
      { type: 'code', heading: 'HOW — ba pattern bạn sẽ dùng trong harness',
        code: { lang: 'python', source: `# 1. REGISTRY — tra cứu implementation theo tên
TOOLS = {"read_file": read_file, "write_file": write_file}
fn = TOOLS[name]          # LLM trả tên → executor tra ra function

# 2. ADAPTER — bọc API bên ngoài thành interface nội bộ ổn định
class LLMClient:          # interface NỘI BỘ: ask(prompt) -> decision dict
    def ask(self, prompt) -> dict: ...
class OpenAIAdapter(LLMClient):   # adapter cho provider cụ thể
    def ask(self, prompt):
        r = openai.chat(...)      # API của họ
        return {"type": r.type, "tool": r.tool}   # dịch sang format mình
class MockAdapter(LLMClient):     # adapter cho test/demo
    def ask(self, prompt): return {"type": "final_answer", "text": "..."}

# 3. STRATEGY — chọn thuật toán lúc chạy theo context
def get_planner(kind):
    return {"rule": rule_planner, "llm": llm_planner}[kind]
planner = get_planner(config["planner"])   # config quyết định chiến lược` },
        body: 'Registry = "theo tên lấy cái gì". Adapter = "dịch interface ngoài thành trong". Strategy = "chọn cách làm lúc runtime". Cả ba đều nhằm một mục đích: điểm thay-đổi tập trung vào một chỗ.' },
      { type: 'table', heading: 'Quy trình 15 phút với repo lạ',
        table: { header: ['Bước', 'Làm gì', 'Học được gì'],
          rows: [
            ['1', 'tree / ls', 'Kích thước, layout, thư mục nào quan trọng'],
            ['2', 'cat README + pyproject.toml', 'Mục đích, dependencies, entry point'],
            ['3', 'Tìm entry point', 'main.py / __main__.py — đầu mối để trace'],
            ['4', 'grep "def " + "class "', 'Bản đồ function/component'],
            ['5', 'Đọc theo data flow một use-case', 'Từ entry → qua components → output'],
            ['6', 'Đọc tests', 'Hệ thống ĐƯỢC KỲ VỌNG hoạt động thế nào'],
          ] } },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE — pattern dùng sai chỗ',
        body: `- Registry khi chỉ có 2 option → dict-if/else cũng được, đừng over-engineer.
- Adapter mỏng đến mức chỉ đổi tên → thêm tầng không thêm giá trị.
- Strategy khi chỉ có một chiến lược → abstraction sớm. Pattern trả lời "đổi sẽ dễ thế nào" — nếu không có gì đổi, nó chỉ là chi phí.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Hai lab: CLI-02 dựng skeleton repo chuẩn từ con số 0; CLI-05 điều tra repo harness sẵn có — áp dụng quy trình 15 phút.' },
    ],
    quiz: [
      { id: 'm3l5-q1', kind: 'mcq', level: 1,
        prompt: 'File đầu tiên nên đọc khi mở một repo lạ?',
        options: ['File lớn nhất', 'README.md + pyproject.toml — mục đích, deps, entry point', 'test đầu tiên', 'File abc đầu tiên'],
        answer: 1,
        explanation: 'README + metadata cho context tổng thể trước khi lặn vào code.' },
      { id: 'm3l5-q2', kind: 'mcq', level: 2,
        prompt: 'Adapter pattern giải quyết vấn đề gì?',
        options: [
          'Chạy nhanh hơn',
          'Interface bên ngoài (API của provider) khác interface nội bộ bạn muốn — adapter dịch, giữ code trong sạch và provider thay-được',
          'Tiết kiệm memory',
          'Tạo class mới'],
        answer: 1,
        explanation: 'LLMClient là interface của BẠN; OpenAIAdapter dịch API của họ sang nó. Đổi provider = đổi adapter, không đổi loop.' },
      { id: 'm3l5-q3', kind: 'mcq', level: 2,
        prompt: 'Registry pattern trong harness là gì?',
        options: [
          'Một class lớn',
          'Dict {tên: function/schema} để executor tra tool theo tên LLM trả về — không hardcode if/else từng tool',
          'Một database',
          'Một file config'],
        answer: 1,
        explanation: 'Registry = tra-cứu-theo-tên. Thêm tool = thêm entry, không sửa executor.' },
      { id: 'm3l5-q4', kind: 'truefalse', level: 3,
        prompt: 'Dùng Strategy/Adapter cho mọi thứ luôn là thiết kế tốt.',
        answer: false,
        explanation: 'Pattern là chi phí trả cho khả-năng-thay-đổi. Không có điểm cần đổi → abstraction sớm = nhiễu.' },
      { id: 'm3l5-q5', kind: 'mcq', level: 3,
        prompt: 'Muốn đổi provider LLM (OpenAI → Anthropic) trong harness, thiết kế nào giảm đau nhất?',
        options: [
          'if provider == "openai" khắp code',
          'Interface LLMClient + adapter cho từng provider — chỉ viết adapter mới, không đụng loop',
          'Viết lại loop',
          'Gọi trực tiếp API ở mọi chỗ'],
        answer: 1,
        explanation: 'Đó chính là lý do adapter tồn tại: thay-đổi tập trung một chỗ — class adapter mới.' },
    ],
    labIds: ['lab-cli-02', 'lab-cli-05'],
    concepts: [
      { term: 'Entry point', definition: 'Nơi chương trình bắt đầu chạy — đầu mối để trace toàn bộ hệ thống.' },
      { term: 'Registry', definition: 'Tra implementation theo tên — dict {name: fn}; thêm tool không sửa caller.' },
      { term: 'Adapter', definition: 'Dịch interface bên ngoài thành interface nội bộ ổn định.' },
      { term: 'Strategy', definition: 'Chọn thuật toán/cách làm lúc runtime — đổi qua config không đổi code.' },
    ],
    projectComponentId: 'reg',
    projectConnection: 'Milestone ms3: bạn sẽ tự vẽ architecture + dựng skeleton repo với đúng layout này — src/, tests/, config, README — và dùng Registry (tools) + Adapter (LLM provider) làm hai pattern đầu tiên.',
  },
];

// ── English translations ──────────────────────────────────────
import { applyEn, type LessonEn } from './i18n';

const EN: Record<string, LessonEn> = {
  'm3-l1': {
    titleEn: 'What is Software Engineering?',
    objectivesEn: [
      'Distinguish "code that runs" from "a system that can be maintained"',
      'List non-functional requirements: maintainability, testability, observability',
      'Recognize that every design decision is a trade-off, with no absolute answers',
    ],
    sectionEn: [
      {
        headingEn: 'WHY — programming ≠ software engineering',
        bodyEn: `Writing a script that runs correctly once is programming. Software engineering begins when: code must live for 6 months, someone else (or future you) has to modify it, it runs in conditions you don't control, and "correct" isn't binary but a spectrum (correct enough, fast enough, cheap enough).

AI is very good at generating code that "works once". The rest — structure, boundaries, debuggability, trade-offs — is your skill. That is why this course exists.`,
      },
      {
        headingEn: 'WHAT — the pillars of an "engineered" system',
        bodyEn: `- **Requirements**: what the system must do (functional) and how well it must do it (non-functional: latency, reliability, cost).
- **Components & responsibilities**: each part does ONE thing, with a clear interface.
- **Maintainability**: a stranger can read, understand, and modify it without breaking other parts.
- **Testability**: each component can be verified in isolation.
- **Observability**: you can see inside the system while it runs (logs, traces, metrics).
- **Trade-offs**: every decision exchanges one quality for another — speed vs certainty, simplicity vs flexibility.`,
      },
      {
        headingEn: 'Vibe coding vs engineering — the same requirement',
        tableEn: {
          headerEn: ['Situation', 'Vibe coding', 'Engineering'],
          rowsEn: [
            ['A tool call fails', '"AI, fix it"', 'Read the trace → locate the broken link → root cause → fix + test'],
            ['Adding a feature', 'Patch it into the first place that works', 'Ask which component OWNS this responsibility'],
            ['Choosing a design', 'The first thing that works', 'List options, evaluate trade-offs, record reasoning'],
            ['"Done"', '"The demo runs"', 'Has tests, has logs, has a way to know when it\'s wrong'],
          ],
        },
      },
      {
        headingEn: 'HOW — a real engineering process',
        bodyEn: `1. **Understand requirements + constraints** before writing a line (what limits must the agent run within? how many tokens/calls?)
2. **Sketch the architecture** on paper: which components, what responsibilities, which interfaces they communicate through.
3. **Implement along boundaries** — each component independently testable.
4. **Verify** — tests, traces, benchmarks; don't trust "it ran once".
5. **Iterate** — a good system is continuously refactored.`,
      },
      {
        headingEn: 'FAILURE — signs of an un-engineered system',
        bodyEn: `- Fix one place, break three others (high coupling)
- Nobody knows why the code was written this way (no recorded decisions)
- Errors only surface when users complain (no observability)
- "Don't touch that part, it's working" (no tests, no understanding)`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab CLI-01: navigate an unfamiliar repo through the terminal — the first step of "reading a system like an engineer".' },
    ],
    quizEn: [
      {
        promptEn: 'The core difference between programming and software engineering?',
        optionsEn: [
          'Engineering uses harder languages',
          'Engineering cares about code living long: maintainable, testable, observable, readable by others — not just "it runs"',
          'Engineering has more files',
          'No difference'],
        explanationEn: 'Running correctly once is probability; running correctly continuously under changing conditions is engineering.',
      },
      {
        promptEn: 'What is a non-functional requirement?',
        optionsEn: [
          'A requirement about features',
          'A requirement about the system\'s QUALITY: latency, reliability, cost, security',
          'A cancelled requirement',
          'A user requirement'],
        explanationEn: '"The agent must respond in <30s, <50k tokens, not lose state on crash" — those are non-functional.',
      },
      {
        promptEn: 'A "correct" design exists independently of context.',
        explanationEn: 'Every design is a trade-off against constraints: a prototype needs speed, production needs reliability. "Correct" depends on the goal.',
      },
      {
        promptEn: 'A system where people say "don\'t touch that part, it\'s working" suffers from what?',
        optionsEn: [
          'Too many tests',
          'Missing tests + missing understanding + high coupling — unverifiable code makes people afraid to change it',
          'Too much documentation',
          'Too simple'],
        explanationEn: 'Fear of refactoring = no test safety net and/or no understanding of data flow. That is technical debt made visible.',
      },
    ],
    conceptEn: [
      { definitionEn: 'What the system does vs how well it does it (latency, reliability, cost).' },
      { definitionEn: 'How easily a stranger can understand, modify, and extend code without breaking other parts.' },
      { definitionEn: 'A decision trading one quality for another — no choice is "free".' },
      { definitionEn: 'The accumulated cost of quick-but-sloppy decisions — paid later as fear-of-change.' },
    ],
    projectConnectionEn: 'This whole course is "engineering an AI Agent Harness": each module adds one non-functional requirement — reliability (M5), isolation (M6), observability (M7) — into the same system.',
  },

  'm3-l2': {
    titleEn: 'Components, Modules & Separation of Concerns',
    objectivesEn: [
      'Split a system by responsibility (concern), not by technology type',
      'Design interfaces between components: small, stable contracts',
      'Evaluate coupling (interdependence) and cohesion (internal unity)',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `A 10,000-line single file is unreadable — the human brain holds ~7 things at once. Splitting into components is how we "trick" complexity: each part small enough to fully understand, joined by thin interfaces.

In the harness: the Planner owns "decide what to do", the Executor owns "run the tool", the Verifier owns "is the result correct". If the Planner runs tools itself, you just lost the ability to test the planner without touching the filesystem.`,
      },
      {
        headingEn: 'WHAT',
        bodyEn: `- **Component**: a unit with a clear responsibility + clear interface (module, class, service).
- **Separation of concerns**: each concern (deciding, executing, storing, verifying) has one owner.
- **Interface/contract**: what both sides commit to — params, return type, possible errors. Small + stable beats big + convenient.
- **Coupling**: how much A depends on B's details. High = changing B breaks A.
- **Cohesion**: how much the parts inside a component serve one purpose. High = the component is "about one thing".

The principle: **high cohesion, low coupling**.`,
      },
      { headingEn: 'HOW — the harness component map (click for responsibilities)', bodyEn: 'Notice each node is ONE concern: Input takes the task, Loop orchestrates, Executor runs, Verifier checks, Logger records. Arrows = data contracts between them.' },
      { headingEn: 'Thin interface vs a "leaky" interface', bodyEn: 'Every extra parameter or field the outside touches is a bond. Keep interfaces to 2-3 meaningful parameters; data passes through as dicts with clear schemas, not "everything that object has".' },
      {
        headingEn: 'Where the boundaries sit in the harness',
        tableEn: {
          headerEn: ['Two components', 'Contract via', 'If the boundary blurs'],
          rowsEn: [
            ['Loop ↔ LLM', 'prompt string ↔ decision dict', 'Loop parsing the LLM\'s free text = coupling to phrasing'],
            ['Loop ↔ Executor', 'tool_call dict ↔ observation dict', 'Loop knowing specific tools = adding a tool means editing the loop'],
            ['Executor ↔ Tool', 'args dict ↔ result dict', 'Executor calling tool functions directly = no validation possible'],
            ['Everything ↔ Logger', 'event dict → trace', 'Components printing themselves = scattered logs, no correlation'],
          ],
        },
      },
      {
        headingEn: 'FAILURE — how wrong boundaries hurt',
        bodyEn: `- The loop calls open() directly → can't substitute a fake file in tests; a "read the internet" tool call can't pass through.
- The Verifier asks the LLM "is this result correct?" → verification depends on the very thing that might lie.
- Splitting by technology TYPE (utils.py, helpers.py, misc.py) → every file does everything, nobody owns anything.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab CLI-05: trace the planner/registry/executor/verifier boundaries in a real repo — identify which concern lives in which file.' },
    ],
    quizEn: [
      {
        promptEn: 'What does "high cohesion, low coupling" mean?',
        optionsEn: [
          'Many components, few files',
          'Each component is internally unified around one purpose; components depend little on each other\'s details',
          'Short code, many files',
          'Everything in one class'],
        explanationEn: 'High cohesion = the component is "about one thing". Low coupling = changing component A doesn\'t break B.',
      },
      {
        promptEn: 'Why shouldn\'t the Verifier ask the LLM "is this result correct"?',
        optionsEn: [
          'The LLM is slow',
          'Verification would depend on the very source that might be wrong — a verifier must check objective evidence (does the file exist? do tests pass?)',
          'The LLM doesn\'t understand the question',
          'It costs tokens — the only reason'],
        explanationEn: 'The verifier\'s concern is ground truth. Using the LLM to verify the LLM = an unfalsifiable confirmation loop.',
      },
      {
        promptEn: 'Splitting code into utils.py/helpers.py is good separation of concerns.',
        explanationEn: 'That is splitting by TYPE, not by RESPONSIBILITY — the concerns are still mixed, just in different files.',
      },
      {
        promptEn: 'The Executor reads an internal field of the Loop\'s state object directly. The problem?',
        optionsEn: [
          'No problem — it\'s fast',
          'High coupling: changing the state structure breaks the Executor; access must go through a stable interface',
          'Python does not allow it',
          'It\'s slower'],
        explanationEn: 'Touching implementation details = the two components are fused. A stable interface lets internals change without ripple effects.',
      },
    ],
    conceptEn: [
      { definitionEn: 'A distinct responsibility/area of interest: deciding, executing, verifying, recording.' },
      { definitionEn: 'How much A depends on B\'s details — high = changing one side breaks the other.' },
      { definitionEn: 'How much a component\'s parts serve a single purpose together.' },
      { definitionEn: 'The communication surface both sides commit to: params, return type, errors — should be small and stable.' },
    ],
    projectConnectionEn: 'The harness-arch diagram in the Project Workspace is exactly the separation-of-concerns map you will build: each node one concern, each edge one data contract.',
  },

  'm3-l3': {
    titleEn: 'Dependencies & Data Flow',
    objectivesEn: [
      'Read a system\'s dependency graph',
      'Distinguish data flow (where data goes) from control flow (who calls whom)',
      'Trace a value across a repo to answer "where did it come from"',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `When an agent produces wrong output, the question isn't "which file is wrong" but "which links did the data pass through, and which link first bent it?". That is data flow.

And when you want to change the executor: "what will break?" — that's the dependency graph: who depends on the executor, whom does the executor depend on.`,
      },
      {
        headingEn: 'WHAT',
        bodyEn: `- **Dependency**: A needs B to work (imports, calls, reads B's config). A depends on B.
- **Dependency graph**: the graph of dependency arrows — must be a DAG (no cycles); a cycle = a broken design.
- **Data flow**: the path DATA takes through components — task → prompt → decision → args → observation → answer.
- **Control flow**: who CALLS whom, who decides the order — the loop calls the executor, the executor calls tools.
- The two usually run in the same direction but not always: the observation flows BACKWARD from the tool to the loop.`,
      },
      { headingEn: 'HOW — the harness dependency graph (one direction)' },
      { headingEn: 'Tracing a value: "42" travels from disk to the answer', bodyEn: 'When output is wrong, you set a "checkpoint" at each arrow: was the file read correctly? → is the dict right? → does the prompt contain it? → is the answer formatted right?' },
      {
        headingEn: 'FAILURE — dependencies flowing backward',
        bodyEn: `tools.py imports loop.py "for convenient logging" → circular. Then: can't test a tool alone, changing the loop risks breaking tools, build order gets complicated.

Rule: dependencies only flow FROM orchestration TO detail — the loop depends on tools; tools never know the loop exists.`,
      },
      {
        headingEn: 'PRACTICE — tracing data flow in a real repo',
        bodyEn: `Facing an unfamiliar repo, don't read files top to bottom. Ask:
1. Where does input come in? (entry point)
2. Where does that value go? (follow variables through functions)
3. Where is output produced? (return/print/write)
4. Who calls this function? (grep the name)

Lab CLI-05 has you practice exactly this process on a mini harness repo.`,
      },
    ],
    quizEn: [
      {
        promptEn: 'How does data flow differ from control flow?',
        optionsEn: [
          'No difference',
          'Data flow = the path data takes; control flow = the order of who calls whom',
          'Data flow is the loop',
          'Control flow is JSON'],
        explanationEn: 'Two different lenses on the same system: where data goes vs who issues commands.',
      },
      {
        promptEn: 'Why must the harness dependency graph be a DAG (no cycles)?',
        optionsEn: [
          'Cycles are slow',
          'Circular dependencies = no component stands alone, nothing testable in isolation, ambiguous init order',
          'DAGs look nicer',
          'Python forbids cycles'],
        explanationEn: 'Circular dependency = nothing initializes cleanly before anything else. A DAG has a "bottom" to test upward from.',
      },
      {
        promptEn: 'The agent returns a wrong answer. By data flow, the first step is?',
        optionsEn: [
          'Fix the answer-generation part',
          'Find the FIRST link where data deviates from expectation — read observations/prompt in the trace',
          'Run it again',
          'Switch the LLM model'],
        explanationEn: 'Errors propagate along the data flow — fixing the last link doesn\'t cure the root at the first.',
      },
      {
        promptEn: 'The observation flows backward from tool to loop — so data flow and control flow always go the same direction.',
        explanationEn: 'Control: the loop calls the tool. Data: the observation returns backward. The directions are independent — this is an example of them opposing.',
      },
    ],
    conceptEn: [
      { definitionEn: 'The dependency graph must be acyclic — it needs a "bottom" to build and test upward from.' },
      { definitionEn: 'The path data takes through links, changing shape at each step.' },
      { definitionEn: 'Who calls whom, in what order — distinct from the path data takes.' },
      { definitionEn: 'Following a value through functions/files to locate where it deviates.' },
    ],
    projectConnectionEn: 'You just saw the harness dependency graph: the loop at the center orchestrating, every component depending one-directionally. You will draw it yourself in milestone ms3.',
  },

  'm3-l4': {
    titleEn: 'State Management & System Lifecycle',
    objectivesEn: [
      'Describe the state lifecycle: init → mutate → persist → restore',
      'Distinguish in-memory state vs persistent state and when each is needed',
      'Understand state transitions — valid vs invalid states of a run',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `An agent run has a lifecycle: initialize → loop through steps → end (success / fail / timeout). Each step reads and writes state. If you don't model state and its lifecycle, you'll meet: runs "hanging" in RUNNING forever, resuming after a crash with garbage state, two runs overwriting each other.

State is the only thing that turns "a series of independent requests" into "a journey with memory".`,
      },
      {
        headingEn: 'WHAT',
        bodyEn: `- **State**: the dataset representing the current situation — {task, plan, observations, status, i}.
- **State transition**: a run changes state on events — IDLE → RUNNING → (TOOL_CALL → OBSERVE)* → DONE | FAILED | TIMEOUT.
- **In-memory state**: fast, dies with the process — enough for a single run.
- **Persistent state**: written to file/db — needed for resume, audit, debugging after the process dies.
- **Sync update**: write then continue — simple. **Async update**: deferred/batched writes — faster but a crash can lose the last records.
- **Lifecycle**: created → initialized → running → terminating → destroyed — each phase has its own job (init state, run, flush log, cleanup).`,
      },
      { headingEn: 'HOW — the state machine of an agent run' },
      { headingEn: 'State transitions in code', bodyEn: 'Modeling state + transitions explicitly turns "weird code failing at runtime" into "an invalid event for this state" — detected early instead of propagating wrongly.' },
      {
        headingEn: 'In-memory vs persistent state',
        tableEn: {
          headerEn: ['Need', 'In-memory', 'Persistent (file/db)'],
          rowsEn: [
            ['During a running run', 'Right — fast, simple', 'Overkill — writing every step is slow'],
            ['Resume after a crash', 'No — everything lost', 'Needed — reload the state'],
            ['Audit/debug after a run', 'No — gone when the process dies', 'Needed — trace.jsonl'],
            ['Sharing across processes', 'No', 'Needed'],
          ],
        },
      },
      {
        headingEn: 'FAILURE — unmanaged state',
        bodyEn: `- Async flush loses the last few events on crash → the trace is missing exactly where you need to debug.
- A state object mutated from many places → nobody knows the current "true" value (race).
- An old run left at status RUNNING after a crash → the system thinks it's still alive (needs heartbeat/timeout).`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Predict lab: read code with state transitions and predict the final state — the skill of "running the state machine in your head".' },
    ],
    quizEn: [
      {
        promptEn: 'When do you NEED persistent state instead of in-memory?',
        optionsEn: [
          'Always',
          'When you need resume-after-crash, post-run audit, or sharing between processes',
          'When you want speed',
          'Never'],
        explanationEn: 'In-memory suffices for one run; persist when values must outlive the process.',
      },
      {
        promptEn: 'Why model state transitions (IDLE→RUNNING→DONE...) instead of free-form variables?',
        optionsEn: [
          'It looks nicer',
          'Invalid events are caught AT the boundary (tool_call after DONE → raise) instead of letting garbage state spread',
          'It is faster',
          'Required by Python'],
        explanationEn: 'An invalid transition = an early, local error. Free-form state = a late error, somewhere else.',
      },
      {
        promptEn: 'Writing the trace via async batching is always safe for debugging.',
        explanationEn: 'A crash mid-batch → you lose exactly the last events containing the error. Trade-off: sync-flush on important events.',
      },
      {
        promptEn: 'An agent run crashes abruptly; on restart you find status="RUNNING" in state.json. This is?',
        optionsEn: [
          'No problem',
          'Stale state — the run died but the system thinks it lives; needs a timeout/heartbeat marking it FAILED',
          'A JSON error',
          'Just restart again'],
        explanationEn: 'The lifecycle wasn\'t closed cleanly → zombie state. Production needs a "lease": a run that doesn\'t report in T seconds → FAILED.',
      },
    ],
    conceptEn: [
      { definitionEn: 'An event moves the system to the next valid state — an invalid transition = an early error.' },
      { definitionEn: 'The phases of a run: init → running → terminating → destroyed.' },
      { definitionEn: 'State outliving the process — file/db; needed for resume and audit.' },
      { termEn: 'Stale/zombie state', definitionEn: 'State from a dead run that looks alive — needs a timeout/lease.' },
    ],
    projectConnectionEn: 'The harness\'s State component is exactly this state machine: receive events, transition, persist a snapshot to state.json, resume when needed. You will implement it in Module 5.',
  },

  'm3-l5': {
    titleEn: 'Repository Structure & Design Patterns',
    objectivesEn: [
      'Read the structure of a standard Python repository',
      'Recognize and use 3 patterns: Registry, Adapter, Strategy',
      'Have a "getting to know a new repo" process in 15 minutes',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `Repository structure is the "city map" of a codebase. A standard repo lets you guess where a file lives before opening it; a messy repo forces you to read everything.

And design patterns are the engineer's "shorthand": saying "this is a Registry" instantly communicates lookup-by-name, instead of explaining for ten lines.`,
      },
      {
        headingEn: 'WHAT — anatomy of a standard repo',
        bodyEn: `\`\`\`
project/
  pyproject.toml      # metadata + dependencies — the "birth certificate"
  README.md           # the first thing to read
  .env.example        # required env vars (no real values)
  .gitignore          # what not to commit
  src/package/        # main source code
    __init__.py
    main.py           # entry point
    core/  tools/  adapters/
  tests/              # mirrors src structure
  docs/               # docs, ADRs
\`\`\`

The entry point = where the program STARTS (main.py / __main__.py / a CLI command). Finding it = finding the thread to trace everything.`,
      },
      { headingEn: 'HOW — the three patterns you\'ll use in the harness', bodyEn: 'Registry = "get something by name". Adapter = "translate an outside interface into an inside one". Strategy = "choose the approach at runtime". All three serve one purpose: concentrating change-points in one place.' },
      {
        headingEn: 'The 15-minute process for a new repo',
        tableEn: {
          headerEn: ['Step', 'Do what', 'Learn what'],
          rowsEn: [
            ['1', 'tree / ls', 'Size, layout, which directories matter'],
            ['2', 'cat README + pyproject.toml', 'Purpose, dependencies, entry point'],
            ['3', 'Find the entry point', 'main.py / __main__.py — the thread to trace'],
            ['4', 'grep "def " + "class "', 'A map of functions/components'],
            ['5', 'Read one use-case along data flow', 'From entry → through components → output'],
            ['6', 'Read the tests', 'How the system is EXPECTED to behave'],
          ],
        },
      },
      {
        headingEn: 'FAILURE — patterns in the wrong place',
        bodyEn: `- A Registry when there are only 2 options → an if/else dict works too; don't over-engineer.
- An Adapter so thin it only renames → a layer adding no value.
- Strategy when there's only one strategy → premature abstraction. Patterns answer "how easy will change be" — if nothing changes, they're pure cost.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Two labs: CLI-02 builds a standard repo skeleton from zero; CLI-05 investigates an existing harness repo — applying the 15-minute process.' },
    ],
    quizEn: [
      {
        promptEn: 'The first file to read when opening an unfamiliar repo?',
        optionsEn: ['The largest file', 'README.md + pyproject.toml — purpose, deps, entry point', 'The first test', 'The alphabetically-first file'],
        explanationEn: 'README + metadata give overall context before diving into code.',
      },
      {
        promptEn: 'What problem does the Adapter pattern solve?',
        optionsEn: [
          'Runs faster',
          'The external interface (a provider\'s API) differs from the internal one you want — the adapter translates, keeping your code clean and the provider swappable',
          'Saves memory',
          'Creates a new class'],
        explanationEn: 'LLMClient is YOUR interface; OpenAIAdapter translates their API into it. Changing providers = changing adapters, never touching the loop.',
      },
      {
        promptEn: 'What is the Registry pattern in the harness?',
        optionsEn: [
          'One large class',
          'A dict {name: function/schema} so the executor looks up tools by the name the LLM returns — no per-tool hardcoded if/else',
          'A database',
          'A config file'],
        explanationEn: 'Registry = lookup-by-name. Adding a tool = adding an entry, no executor changes.',
      },
      {
        promptEn: 'Using Strategy/Adapter for everything is always good design.',
        explanationEn: 'A pattern is a cost paid for changeability. With no change-point → premature abstraction = noise.',
      },
      {
        promptEn: 'To swap the LLM provider (OpenAI → Anthropic) in the harness, which design hurts least?',
        optionsEn: [
          'if provider == "openai" scattered everywhere',
          'An LLMClient interface + one adapter per provider — write a new adapter, never touch the loop',
          'Rewrite the loop',
          'Call the API directly everywhere'],
        explanationEn: 'That is precisely why adapters exist: change concentrated in one place — the new adapter class.',
      },
    ],
    conceptEn: [
      { definitionEn: 'Where the program starts running — the thread to trace the whole system.' },
      { definitionEn: 'Look up an implementation by name — dict {name: fn}; adding a tool doesn\'t change callers.' },
      { definitionEn: 'Translates an external interface into a stable internal one.' },
      { definitionEn: 'Choose the algorithm/approach at runtime — change via config, not code.' },
    ],
    projectConnectionEn: 'Milestone ms3: you will draw the architecture yourself + scaffold a repo skeleton with exactly this layout — src/, tests/, config, README — using Registry (tools) + Adapter (LLM provider) as your first two patterns.',
  },
};

applyEn(m3Lessons, EN);
