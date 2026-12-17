import type { Lesson } from './types';

// Module 1 — full authored content (Vietnamese, matching the teaching methodology).
// Later modules ship as structured stubs until authored.

export const m1Lessons: Lesson[] = [
  {
    id: 'm1-l1',
    moduleId: 'm1',
    index: 1,
    title: 'Chương trình là gì? Giải phẫu 5 thành phần',
    minutes: 25,
    hasContent: true,
    objectives: [
      'Giải thích tại sao phần mềm tồn tại: biến ý định thành chuỗi bước xác định',
      'Nêu tên và vai trò của 5 thành phần: input, logic, state, output, dependencies',
      'Chỉ ra từng thành phần trong một ví dụ agent thật',
    ],
    sections: [
      {
        type: 'text', heading: 'WHY — Vì sao cần hiểu điều này?',
        body: `Máy tính không hiểu ý định. Máy tính chỉ thực thi chuỗi bước xác định.

Khi bạn bảo AI "viết cho tôi một agent", AI sinh ra **văn bản chỉ dẫn** (code). Từ lúc đó, mọi hành vi của hệ thống nằm trong đoạn văn bản đó. Nếu agent chạy sai, nguyên nhân chỉ nằm ở hai chỗ: code chỉ dẫn sai (lỗi logic), hoặc code đúng nhưng thứ nó tương tác bị sai (file thiếu, mất mạng, LLM trả kết quả lạ).

Người không hiểu chương trình sẽ xử lý bằng câu "AI ơi, sửa lỗi đi". Kỹ sư sẽ hỏi: **"Lỗi ở bước nào trong chuỗi xử lý? Dữ liệu tại bước đó trông như thế nào?"** Đây là ranh giới giữa người dùng công cụ và kỹ sư dùng công cụ.`,
      },
      {
        type: 'text', heading: 'WHAT — 5 thành phần của mọi chương trình',
        body: `Từ script 10 dòng đến hệ thống triệu dòng, mọi chương trình đều gồm:

- **Input** — dữ liệu đi vào (task của user, nội dung file, tham số hàm)
- **Logic (Control Flow)** — các bước xử lý: rẽ nhánh (if/else), lặp (while/for), gọi hàm
- **State** — thứ chương trình đang "nhớ" trong bộ nhớ (biến, danh sách observations)
- **Output** — kết quả trả ra ngoài
- **Dependencies** — thứ bên ngoài chương trình cần nhưng không kiểm soát (file, network, LLM API)

Hai khái niệm nền quan trọng:

**Code là văn bản chỉ dẫn, không phải hành động.** Khi bạn "chạy" chương trình Python, interpreter đọc code theo thứ tự và biến thành hành động. Giống đầu bếp đọc công thức — công thức tự nó không nấu được.

**Function là đơn vị đóng gói.** Một khối có tên: nhận input (tham số), trả output (return). Khi gọi \`read_file("notes.txt")\` bạn không cần biết bên trong làm gì. Đây là cách con người quản lý độ phức tạp: che giấu chi tiết, chỉ lộ giao tiếp.`,
      },
      { type: 'diagram', heading: 'HOW — Sơ đồ tổng quát (click vào từng khối)', diagramId: 'ipo-model',
        body: 'Click vào từng component để xem trách nhiệm, input và output của nó. Thử nút "Luồng xử lý chính" để highlight đường đi của dữ liệu.' },
      {
        type: 'code', heading: 'Code minh họa — chương trình nhỏ nhất có đủ 5 thành phần',
        body: 'Đọc từng dòng — mỗi dòng ánh xạ vào một thành phần trong sơ đồ trên.',
        code: { lang: 'python', source: `def summarize_file(path):          # function: đóng gói một chuỗi bước
    text = read_file(path)            # INPUT (dependency: file trên đĩa)
    words = text.split()              # LOGIC: xử lý dữ liệu
    state = {"count": len(words)}     # STATE: chương trình đang nhớ
    if state["count"] > 100:          # LOGIC: rẽ nhánh
        return "Tài liệu dài"         # OUTPUT
    return "Tài liệu ngắn"            # OUTPUT` },
      },
      {
        type: 'table', heading: 'Ánh xạ sang ví dụ Agent',
        table: {
          header: ['Thành phần', 'Trong agent "đọc notes.txt và tóm tắt"'],
          rows: [
            ['Input', 'Câu lệnh của user'],
            ['Logic', 'Agent loop: hỏi LLM → chạy tool → lặp lại'],
            ['State', 'Task gốc + nội dung file vừa đọc (observations)'],
            ['Output', 'Bản tóm tắt trả về'],
            ['Dependencies', 'File notes.txt, LLM API, quyền đọc file của OS'],
          ],
        },
      },
      {
        type: 'callout', calloutKind: 'info', heading: 'Liên hệ dự án',
        body: 'Trong Agent Harness bạn sẽ xây, "Input Handler" nhận task, "Agent Loop" là logic, "State/Memory" là state, và LLM API + hệ điều hành là dependencies. Mỗi dependency là một điểm có thể gãy — ghi nhớ điều này cho bài debug.',
      },
    ],
    quiz: [
      {
        id: 'm1l1-q1', kind: 'mcq', level: 1,
        prompt: 'Vì sao nói "máy tính không hiểu ý định"?',
        options: [
          'Vì máy tính chỉ chạy được code Python',
          'Vì máy tính chỉ thực thi chuỗi bước xác định do code chỉ dẫn',
          'Vì máy tính không có trí tuệ nhân tạo',
          'Vì ý định luôn mơ hồ',
        ],
        answer: 1,
        explanation: 'Chương trình là chuỗi bước xác định. LLM có thể hiểu ý định, nhưng phần thực thi vẫn là code thông thường.',
        misconception: 'LLM hiểu ý định, nhưng máy thực thi vẫn cần chỉ dẫn tường minh — đó là lý do harness tồn tại.',
      },
      {
        id: 'm1l1-q2', kind: 'mcq', level: 2,
        prompt: 'Trong agent "đọc notes.txt và tóm tắt", đâu là DEPENDENCY?',
        options: [
          'Câu lệnh của user',
          'Vòng lặp agent',
          'File notes.txt trên đĩa',
          'Bản tóm tắt trả về',
        ],
        answer: 2,
        explanation: 'Dependency là thứ bên ngoài chương trình cần nhưng không kiểm soát. User input là Input, không phải dependency.',
        misconception: 'Phân biệt Input (dữ liệu đi vào) với Dependency (tài nguyên bên ngoài cần để chạy). File là cả hai — nhưng ở đây nó là tài nguyên hệ thống cung cấp.',
      },
      {
        id: 'm1l1-q3', kind: 'truefalse', level: 2,
        prompt: 'State của chương trình vẫn tồn tại sau khi chương trình tắt.',
        answer: false,
        explanation: 'State sống trong bộ nhớ của process đang chạy. Muốn giữ lại phải ghi ra file/database (persistence).',
        misconception: 'Đây là lý do agent cần "memory" được serialize — và lý do platform này lưu tiến độ vào localStorage.',
      },
      {
        id: 'm1l1-q4', kind: 'order', level: 3,
        prompt: 'Sắp xếp đúng thứ tự một vòng đời xử lý:',
        options: [
          'Trả output cho user',
          'Nhận input task',
          'Logic xử lý, đọc/ghi state',
          'Gọi dependency (đọc file)',
        ],
        answer: [1, 3, 2, 0],
        explanation: 'Input → (dùng dependency) → xử lý với state → output. Dependency được gọi BÊN TRONG phần logic, trước khi có kết quả cuối.',
      },
    ],
    labIds: ['lab-ipo-sim'],
    concepts: [
      { term: 'Program', definition: 'Chuỗi bước xác định biến đổi input thành output.' },
      { term: 'State', definition: 'Dữ liệu chương trình giữ trong bộ nhớ khi đang chạy.' },
      { term: 'Dependency', definition: 'Tài nguyên bên ngoài chương trình cần nhưng không kiểm soát.' },
      { term: 'Function', definition: 'Khối logic có tên: nhận tham số, trả kết quả, che giấu chi tiết bên trong.' },
    ],
    projectComponentId: 'cli',
    projectConnection: 'Input Handler của harness chính là "Input" trong mô hình này — nó nhận task, validate, và khởi tạo state cho toàn bộ run.',
  },

  {
    id: 'm1-l2',
    moduleId: 'm1',
    index: 2,
    title: 'Control Flow: rẽ nhánh, vòng lặp và Agent Loop',
    minutes: 30,
    hasContent: true,
    objectives: [
      'Giải thích if/else và vòng lặp như cơ chế điều khiển thứ tự thực thi',
      'Đọc được flowchart của Agent Loop',
      'Nhận ra LLM chỉ ra quyết định — vòng lặp code mới là thứ thực thi',
    ],
    sections: [
      {
        type: 'text', heading: 'WHY',
        body: `Nếu chương trình chỉ chạy từ trên xuống dưới một đường thẳng, nó không thể phản ứng với thế giới: không xử lý được input khác nhau, không lặp lại được công việc, không dừng được khi xong. **Control flow** — rẽ nhánh và lặp — là thứ biến "danh sách chỉ dẫn" thành "hệ thống biết quyết định".

Agent của bạn tồn tại được là nhờ một vòng lặp: hỏi LLM → nếu LLM muốn gọi tool thì chạy tool → lặp lại → nếu LLM có câu trả lời cuối thì dừng.`,
      },
      {
        type: 'text', heading: 'WHAT',
        body: `- **Branch (rẽ nhánh):** \`if điều_kiện: làm A else: làm B\` — chương trình chọn đường đi dựa trên dữ liệu hiện tại.
- **Loop (vòng lặp):** \`while điều_kiện: lặp lại\` — thực thi lại một khối cho đến khi điều kiện sai.
- **Loop + branch kết hợp** tạo ra state machine: mỗi vòng lặp, chương trình ở một trạng thái và chuyển sang trạng thái khác tùy quyết định.

Ba "chết người" của vòng lặp: điều kiện thoát sai (chạy mãi), không cập nhật state (lặp vô ích), và không giới hạn số vòng (budget). Agent harness phải có cả ba: điều kiện dừng rõ, state được ghi mỗi vòng, và max iterations.`,
      },
      {
        type: 'mermaid', heading: 'HOW — Flowchart của Agent Loop',
        body: 'Đọc theo mũi tên: đây chính là control flow bạn sẽ code ở milestone.',
        mermaid: `flowchart TD
    S([Bắt đầu]) --> A[Nhận task từ user]
    A --> B{LLM quyết định:<br/>gọi tool hay trả lời?}
    B -->|gọi tool| C[Thực thi tool]
    C --> D[Ghi observation vào state]
    D --> B
    B -->|trả lời| E[Trả kết quả cho user]
    E --> Z([Kết thúc])`,
      },
      {
        type: 'code', heading: 'Và đây là nó dưới dạng code',
        body: 'So sánh từng dòng với flowchart — chúng tương đương 1:1.',
        code: { lang: 'python', source: `def run_agent(task):
    state = {"task": task, "observations": []}  # STATE

    while True:                                  # LOOP + điều kiện thoát bên trong
        decision = ask_llm(state)                # hỏi bộ não

        if decision["type"] == "final_answer":   # BRANCH: thoát
            return decision["text"]

        result = execute_tool(decision["tool"], decision["args"])
        state["observations"].append(result)     # cập nhật state cho vòng sau` },
      },
      {
        type: 'callout', calloutKind: 'warn', heading: 'Insight cốt lõi',
        body: 'LLM là component RA QUYẾT ĐỊNH nằm trong vòng lặp do code của bạn kiểm soát. Nó không tự chạy tool, không tự nhớ state, không tự dừng. Mọi thứ đó là trách nhiệm của harness — phần bạn sẽ viết.',
      },
      { type: 'diagram', heading: 'Sơ đồ đầy đủ của vòng lặp', diagramId: 'agent-loop',
        body: 'Click "Chu trình thực thi tool" để thấy đường đi của một tool call.' },
    ],
    quiz: [
      {
        id: 'm1l2-q1', kind: 'mcq', level: 2,
        prompt: 'Trong Agent Loop, ai thực sự mở file notes.txt?',
        options: ['LLM', 'User', 'Tool Executor trong code harness', 'File tự mở'],
        answer: 2,
        explanation: 'LLM chỉ trả về quyết định "gọi read_file". Executor (code của bạn) mới chạy hành động đó.',
        misconception: 'Đây là hiểu lầm phổ biến nhất: LLM không có tay. Nó là bộ não, harness là cơ thể.',
      },
      {
        id: 'm1l2-q2', kind: 'mcq', level: 2,
        prompt: 'Nếu xóa dòng state["observations"].append(result), chuyện gì xảy ra?',
        options: [
          'Chương trình crash ngay',
          'LLM lần sau không thấy kết quả tool → có thể gọi lại tool mãi hoặc trả lời thiếu dữ liệu',
          'Không sao, LLM tự nhớ',
          'Tool không chạy được',
        ],
        answer: 1,
        explanation: 'LLM là stateless — nó chỉ thấy những gì harness gửi trong prompt. Không ghi observation = quên ngay kết quả.',
        misconception: 'Mỗi lần gọi LLM là một request độc lập. State nằm ở harness, không nằm ở model.',
      },
      {
        id: 'm1l2-q3', kind: 'truefalse', level: 1,
        prompt: 'Một vòng lặp while True không có điều kiện thoát và không giới hạn số vòng là an toàn cho agent.',
        answer: false,
        explanation: 'Cần cả điều kiện dừng (final_answer) LẪN budget (max iterations) — nếu LLM không bao giờ trả final_answer, agent chạy mãi và tốn tiền.',
      },
      {
        id: 'm1l2-q4', kind: 'order', level: 3,
        prompt: 'Thứ tự một chu trình plan→act→observe:',
        options: ['Ghi observation vào state', 'LLM trả quyết định gọi tool', 'Executor chạy tool', 'Loop gửi prompt cho LLM'],
        answer: [3, 1, 2, 0],
        explanation: 'prompt → decision → execute → ghi observation → (vòng sau đọc lại state).',
      },
      {
        id: 'm1l2-q5', kind: 'mcq', level: 4,
        prompt: 'LLM luôn trả "final_answer" ở call đầu tiên mà không gọi tool, khiến file chưa được đọc. Vị trí cần kiểm tra đầu tiên?',
        options: [
          'Tool Executor — có thể nó bỏ qua lệnh',
          'Prompt gửi cho LLM — có thể thiếu danh sách tool hoặc thiếu chỉ dẫn phải dùng tool',
          'File system — có thể file lỗi',
          'Output handler — có thể nó hiển thị sai',
        ],
        answer: 1,
        explanation: 'Triệu chứng nằm ở quyết định của LLM, trước cả khi tool chạy → kiểm tra thứ quyết định đầu vào của LLM: prompt.',
        misconception: 'Debug theo chuỗi: tìm mắt xích ĐẦU TIÊN nơi hành vi lệch kỳ vọng, không phải mắt xích cuối.',
      },
    ],
    labIds: ['lab-agent-loop'],
    concepts: [
      { term: 'Control flow', definition: 'Cơ chế quyết định thứ tự thực thi: tuần tự, rẽ nhánh, lặp.' },
      { term: 'Agent Loop', definition: 'Vòng lặp plan→act→observe cho đến khi có final answer hoặc hết budget.' },
      { term: 'Observation', definition: 'Kết quả tool trả về, được ghi vào state cho LLM đọc ở vòng sau.' },
      { term: 'Stateless LLM', definition: 'Mỗi lần gọi LLM là độc lập; trí nhớ nằm ở state của harness.' },
    ],
    projectComponentId: 'loop',
    projectConnection: 'Agent Loop là trái tim của harness — bạn sẽ implement chính cấu trúc while+if này ở Module 5, với budget, error handling và verification.',
  },

  {
    id: 'm1-l3',
    moduleId: 'm1',
    index: 3,
    title: 'Functions & State: đóng gói logic và trí nhớ của chương trình',
    minutes: 25,
    hasContent: true,
    objectives: [
      'Giải thích function như hợp đồng input→output che giấu chi tiết',
      'Phân biệt state cục bộ (trong function) và state hệ thống',
      'Dự đoán được output của code có loop và dict',
    ],
    sections: [
      {
        type: 'text', heading: 'WHY',
        body: `Không có function, chương trình là một cuộn giấy 10.000 dòng không mục lục. Function cho phép: **đặt tên cho một hành vi** (read_file thay vì 15 dòng mở-đọc-đóng), **tái sử dụng** (gọi ở 50 chỗ mà viết 1 lần), **kiểm thử riêng** (test word_count mà không cần cả agent), và **phân chia trách nhiệm** (người viết executor không cần biết LLM hoạt động thế nào).

Trong harness: mỗi tool là một function. Tool Registry thực chất là một dict ánh xạ \`tên tool → function\`.`,
      },
      {
        type: 'text', heading: 'WHAT — hợp đồng của function',
        body: `Một function tốt trả lời được 4 câu: nhận gì (params), trả gì (return), làm gì bên trong (implementation), có thể lỗi gì (edge cases).

- **Parameter**: input khai báo — \`def word_count(path)\` nhận \`path\`.
- **Return value**: output duy nhất hàm để lại. Nếu không return, Python trả \`None\`.
- **Local state**: biến trong function chết khi function kết thúc — không phải state hệ thống.
- **Side effect**: thứ hàm làm NGOÀI return (ghi file, in log, sửa state toàn cục). Side effect là nguồn bug khó tìm nhất — hàm tốt hạn chế và làm rõ side effect.`,
      },
      {
        type: 'code', heading: 'HOW — một tool function thật',
        code: { lang: 'python', source: `def word_count(path: str) -> dict:
    """Đếm số từ trong file. Trả dict, không trả string —
    vì executor cần biết thành công hay lỗi."""
    try:
        with open(path, encoding="utf-8") as f:
            text = f.read()
    except FileNotFoundError:
        return {"ok": False, "error": f"file not found: {path}"}

    return {"ok": True, "words": len(text.split())}` },
        body: 'Để ý: hàm trả dict có cấu trúc {"ok": ...} thay vì raise exception ra ngoài — vì executor cần biến lỗi thành observation cho LLM. Đây là một quyết định thiết kế, bạn sẽ gặp lại ở bài Exception Handling.',
      },
      {
        type: 'code', heading: 'State hệ thống vs state cục bộ',
        code: { lang: 'python', source: `state = {"task": task, "observations": []}   # state HỆ THỐNG: sống suốt run

def step(state):
    decision = ask_llm(state)                     # đọc state hệ thống
    result = execute_tool(decision)               # 'result' là CỤC BỘ: chết sau hàm
    state["observations"].append(result)          # ghi vào state hệ thống để nhớ` },
      },
      {
        type: 'callout', calloutKind: 'info', heading: 'Liên hệ dự án',
        body: 'Tool Registry trong harness = dict {name: function}. Khi LLM trả {"tool": "word_count", "args": {...}}, executor tra registry và gọi đúng function. Đây là pattern bạn sẽ code trong milestone.',
      },
    ],
    quiz: [
      {
        id: 'm1l3-q1', kind: 'mcq', level: 1,
        prompt: 'Vì sao word_count trả {"ok": False, "error": ...} thay vì để exception bung ra?',
        options: [
          'Vì Python không cho raise trong tool',
          'Vì executor cần biến lỗi thành observation đưa lại cho LLM xử lý',
          'Vì dict nhanh hơn exception',
          'Không có lý do, tùy sở thích',
        ],
        answer: 1,
        explanation: 'Lỗi cần trở thành DỮ LIỆU (observation) để LLM biết và có thể thử cách khác — đây là error recovery của agent.',
      },
      {
        id: 'm1l3-q2', kind: 'truefalse', level: 2,
        prompt: 'Biến tạo bên trong function tồn tại sau khi function return.',
        answer: false,
        explanation: 'Biến cục bộ chết khi hàm kết thúc. Muốn nhớ phải return hoặc ghi vào state ngoài.',
      },
      {
        id: 'm1l3-q3', kind: 'mcq', level: 3,
        prompt: 'Tool Registry trong harness được implement tự nhiên nhất bằng cấu trúc nào?',
        options: ['Một list các tên tool', 'Một dict ánh xạ tên → function', 'Một class lớn chứa mọi logic', 'Một file text'],
        answer: 1,
        explanation: 'Registry cần tra cứu function theo tên → dict {name: fn} là đúng bản chất.',
      },
      {
        id: 'm1l3-q4', kind: 'mcq', level: 2,
        prompt: 'Side effect là gì?',
        options: [
          'Lỗi xảy ra trong function',
          'Hành động hàm gây ra ngoài giá trị return: ghi file, in log, sửa state ngoài',
          'Tham số thứ hai của hàm',
          'Kết quả trả về phụ',
        ],
        answer: 1,
        explanation: 'Side effect khiến hành vi hàm khó dự đoán và khó test — trong harness, mọi side effect của tool nên đi qua executor có kiểm soát.',
      },
    ],
    labIds: ['lab-predict-vars'],
    concepts: [
      { term: 'Parameter / Return', definition: 'Hợp đồng input→output của function.' },
      { term: 'Side effect', definition: 'Hành động của hàm ra ngoài return value — nguồn bug khó tìm.' },
      { term: 'Tool Registry', definition: 'Dict ánh xạ tên tool → function, cho phép executor gọi động.' },
    ],
    projectComponentId: 'reg',
    projectConnection: 'Tool Registry của harness là một dict {tên: function} — bạn sẽ xây nó bằng chính khái niệm function ở bài này.',
  },

  {
    id: 'm1-l4',
    moduleId: 'm1',
    index: 4,
    title: 'Data Flow & điểm gãy: đọc hệ thống như một kỹ sư',
    minutes: 30,
    hasContent: true,
    objectives: [
      'Trace được dữ liệu đổi hình dạng qua từng mắt xích của hệ thống',
      'Liệt kê các điểm gãy có thể trong pipeline agent',
      'Áp dụng quy trình debug: định vị → quan sát → giả thuyết → kiểm chứng',
    ],
    sections: [
      {
        type: 'text', heading: 'WHY',
        body: `Khi agent trả kết quả sai, câu hỏi đầu tiên của kỹ sư không phải "lỗi ở đâu?" mà là **"dữ liệu tại mắt xích nào đầu tiên lệch kỳ vọng?"** — vì mỗi lỗi đều bắt đầu tại MỘT điểm, rồi lan theo data flow.

Không hiểu data flow, bạn sẽ sửa mắt xích cuối (output) khi lỗi nằm ở mắt xích đầu (prompt). Đó là lý do Vibe Coding sửa lỗi kiểu "đổi code rồi cầu may".`,
      },
      { type: 'diagram', heading: 'HOW — Vòng đời của một request', diagramId: 'dataflow',
        body: 'Click từng node: để ý HÌNH DẠNG dữ liệu đổi ở mỗi mắt xích — string → object có cấu trúc → string → answer.' },
      {
        type: 'table', heading: 'Bản đồ điểm gãy',
        table: {
          header: ['Vị trí', 'Triệu chứng', 'Giả thuyết đầu tiên'],
          rows: [
            ['LLM không chọn tool', 'Agent nói "tôi không thể đọc file"', 'Prompt thiếu danh sách tool hoặc LLM hiểu sai task'],
            ['Tool executor', 'Lỗi file not found', 'Sai đường dẫn, file không tồn tại, thiếu quyền'],
            ['Observation → LLM', 'Tóm tắt sai nội dung', 'Observation bị cắt, hoặc LLM bỏ qua dữ liệu'],
            ['Loop', 'Chạy mãi không dừng', 'Thiếu max iterations hoặc điều kiện thoát sai'],
          ],
        },
      },
      {
        type: 'text', heading: 'Quy trình debug của kỹ sư',
        body: `1. **Định vị** — tìm mắt xích đầu tiên có hành vi lệch (đọc log/trace).
2. **Quan sát** — nhìn dữ liệu thực tế tại đó, không đoán.
3. **Giả thuyết** — "nếu X sai thì sẽ thấy Y ở đây".
4. **Kiểm chứng** — chạy một hành động chẩn đoán tối thiểu để xác nhận hoặc loại trừ.

Bạn sẽ luyện quy trình này trong Debugging Simulator của bài này — nơi điểm số đánh giá **quá trình** chẩn đoán, không chỉ đáp án.`,
      },
      {
        type: 'callout', calloutKind: 'err', heading: 'Sai lầm kinh điển',
        body: 'Nhảy thẳng vào sửa code mà chưa xác định mắt xích gãy. 80% thời gian debug là định vị; 20% là sửa. Người mới đảo ngược tỉ lệ này.',
      },
    ],
    quiz: [
      {
        id: 'm1l4-q1', kind: 'mcq', level: 2,
        prompt: 'Agent trả về bản tóm tắt của một file HOÀN TOÀN KHÁC. Bạn kiểm tra đâu trước?',
        options: [
          'Câu trả lời cuối — xem nó format sai chỗ nào',
          'Tool call args trong log — xem executor thực sự đọc file nào',
          'Prompt của user — có thể user gõ nhầm',
          'Restart agent và hi vọng',
        ],
        answer: 1,
        explanation: 'Mắt xích gãy khả dĩ nhất là tool_call args (LLM sinh sai) hoặc executor (đọc sai file). Log cho thấy dữ liệu thực tại mắt xích đó.',
      },
      {
        id: 'm1l4-q2', kind: 'mcq', level: 3,
        prompt: 'Tại sao logger/tracer là "hộp đen" không-thể-thiếu của harness?',
        options: [
          'Vì nó làm output đẹp hơn',
          'Vì nó cho phép quan sát dữ liệu tại từng mắt xích — điều kiện tiên quyết của bước "quan sát" trong quy trình debug',
          'Vì khách hàng yêu cầu',
          'Vì nó tăng tốc chương trình',
        ],
        answer: 1,
        explanation: 'Không có trace, mọi giả thuyết đều là đoán mò. Log biến hệ thống mờ thành hệ thống quan sát được.',
      },
      {
        id: 'm1l4-q3', kind: 'order', level: 3,
        prompt: 'Thứ tự đúng của quy trình debug:',
        options: ['Kiểm chứng bằng hành động chẩn đoán', 'Định vị mắt xích lệch đầu tiên', 'Đặt giả thuyết', 'Quan sát dữ liệu thực tế'],
        answer: [1, 3, 2, 0],
        explanation: 'Định vị → quan sát → giả thuyết → kiểm chứng. Bỏ bước quan sát = giả thuyết vô căn cứ.',
      },
      {
        id: 'm1l4-q4', kind: 'truefalse', level: 4,
        prompt: 'Nếu LLM call #2 nhận observation bị cắt ngắn thì lỗi thuộc về LLM call #2.',
        answer: false,
        explanation: 'Lỗi thuộc về mắt xích TẠO RA dữ liệu sai (cơ chế truncate observation trước khi gửi) — không phải nơi triệu chứng xuất hiện.',
      },
    ],
    labIds: ['lab-debug-wrong-file'],
    concepts: [
      { term: 'Data flow', definition: 'Đường đi của dữ liệu qua các thành phần, đổi hình dạng ở mỗi mắt xích.' },
      { term: 'Điểm gãy', definition: 'Mắt xích đầu tiên nơi dữ liệu lệch kỳ vọng — nguồn gốc của lỗi lan truyền.' },
      { term: 'Observability', definition: 'Khả năng nhìn thấy trạng thái bên trong hệ thống qua log/trace.' },
    ],
    projectComponentId: 'log',
    projectConnection: 'Logger/Tracer trong harness tồn tại chính vì bài này: nó ghi prompt, decision, tool_call, observation ở mọi vòng lặp — hộp đen cho mọi lần debug sau này.',
  },

  {
    id: 'm1-l5',
    moduleId: 'm1',
    index: 5,
    title: 'Milestone: xây Task Processor — agent giả không cần LLM',
    minutes: 45,
    hasContent: true,
    objectives: [
      'Tự implement loop plan→act→observe bằng quy tắc cố định thay LLM',
      'Xây tool registry dạng dict {name: function}',
      'In trace chuẩn [INPUT]/[PLAN]/[ACT]/[OBSERVE]/[OUTPUT]',
    ],
    sections: [
      {
        type: 'text', heading: 'WHY — vì sao xây agent KHÔNG cần LLM?',
        body: `Để chứng minh luận điểm của cả module: **harness và não là hai thứ tách biệt.** Ta thay LLM bằng if/else (rule-based) — nếu code vẫn chạy đúng plan→act→observe, bạn đã hiểu harness là một chương trình bình thường, và LLM chỉ là một dependency có thể thay thế.

Sau này khi cắm LLM thật vào (Module 4), bạn chỉ thay function \`parse_task\` — còn loop, registry, executor, trace giữ nguyên.`,
      },
      { type: 'diagram', heading: 'Kiến trúc Task Processor', diagramId: 'task-processor' },
      {
        type: 'code', heading: 'Khung gợi ý — bạn tự điền phần còn lại',
        code: { lang: 'python', source: `def read_file(path): ...      # trả {"ok":..., "content"/"error"}
def word_count(path): ...     # trả {"ok":..., "words"/"error"}

TOOLS = {"read_file": read_file, "word_count": word_count}  # registry

def parse_task(task):          # "bộ não giả": if/else theo từ khóa
    ...                        # trả {"tool": name, "args": {...}} hoặc None

def run_agent(task):
    # in [INPUT] → [PLAN] → [ACT] → [OBSERVE] → [OUTPUT]` },
      },
      {
        type: 'table', heading: 'Tiêu chí nghiệm thu milestone',
        table: {
          header: ['Tiêu chí', 'Cách kiểm tra'],
          rows: [
            ['Chọn đúng tool cho ≥2 loại task', 'Chạy "đếm từ notes.txt" và "đọc notes.txt"'],
            ['Trace đủ 5 bước', 'So với format mẫu trong lab'],
            ['Task lạ không crash', 'Chạy "nấu ăn ngon" → báo không hiểu, thoát êm'],
            ['Giải thích được data flow', 'Tự kể lại: dữ liệu đi qua function nào, đổi dạng gì'],
          ],
        },
      },
      {
        type: 'callout', calloutKind: 'ok', heading: 'Điểm dừng của Module 1',
        body: 'Hoàn thành lab python bên dưới (chạy Python thật trong browser qua WebAssembly) = bạn đạt Level 3 (Application) cho Module 1 và mở khóa Module 2.',
      },
    ],
    quiz: [
      {
        id: 'm1l5-q1', kind: 'mcq', level: 4,
        prompt: 'Vì sao việc thay LLM bằng if/else vẫn chứng minh được kiến trúc agent?',
        options: [
          'Vì if/else nhanh hơn LLM',
          'Vì harness (loop + tools + state) độc lập với component ra quyết định — LLM chỉ là dependency thay thế được',
          'Vì không có API key',
          'Vì if/else chính xác hơn',
        ],
        answer: 1,
        explanation: 'Đây là kết luận của Module 1: kiến trúc ≠ model. Thay não, giữ cơ thể.',
      },
      {
        id: 'm1l5-q2', kind: 'mcq', level: 3,
        prompt: 'parse_task() đóng vai thành phần nào trong kiến trúc harness thật?',
        options: ['Tool Executor', 'LLM (component ra quyết định)', 'Logger', 'Input handler'],
        answer: 1,
        explanation: 'Nó nhận task → trả quyết định gọi tool nào. Đúng vai trò của LLM call #1.',
      },
    ],
    labIds: ['lab-python-taskproc'],
    concepts: [
      { term: 'Harness/Brain separation', definition: 'Vòng đời thực thi do code kiểm soát; component quyết định (LLM hay rule) thay thế được.' },
      { term: 'Trace', definition: 'Bản ghi tuần tự các sự kiện trong một run — nền tảng của observability.' },
    ],
    projectComponentId: 'exec',
    projectConnection: 'Task processor này là phiên bản sơ khai của toàn bộ harness: parse_task→LLM, TOOLS→registry, run_agent→agent loop. Bạn sẽ nâng cấp nó qua từng module.',
  },
];

// ── English translations ──────────────────────────────────────
import { applyEn, type LessonEn } from './i18n';

const EN: Record<string, LessonEn> = {
  'm1-l1': {
    titleEn: 'What is a program? Dissecting the 5 components',
    objectivesEn: [
      'Explain why software exists: turning intent into a defined sequence of steps',
      'Name and describe the 5 components: input, logic, state, output, dependencies',
      'Point out each component in a real agent example',
    ],
    sectionEn: [
      {
        headingEn: 'WHY — why does this matter?',
        bodyEn: `Computers don't understand intent. Computers only execute defined sequences of steps.

When you tell an AI "write me an agent", the AI produces **instruction text** (code). From that moment on, every behavior of the system lives inside that text. If the agent misbehaves, the cause is in exactly two places: the instructing code is wrong (a logic bug), or the code is right but something it interacts with is wrong (missing file, lost network, a strange LLM response).

Someone who doesn't understand programs handles this by saying "AI, fix the bug". An engineer asks: **"Which step in the processing chain failed? What did the data look like at that step?"** That is the line between a tool user and an engineer who uses tools.`,
      },
      {
        headingEn: 'WHAT — the 5 components of every program',
        bodyEn: `From a 10-line script to a million-line system, every program consists of:

- **Input** — data coming in (the user's task, file contents, function arguments)
- **Logic (Control Flow)** — the processing steps: branching (if/else), looping (while/for), calling functions
- **State** — what the program is "remembering" in memory (variables, the list of observations)
- **Output** — the result sent back out
- **Dependencies** — things outside the program it needs but doesn't control (files, network, the LLM API)

Two important foundational concepts:

**Code is instruction text, not action.** When you "run" a Python program, the interpreter reads the code in order and turns it into action. Like a chef reading a recipe — the recipe itself can't cook.

**A function is a unit of encapsulation.** A named block: takes input (parameters), returns output (return value). When you call \`read_file("notes.txt")\` you don't need to know what happens inside. This is how humans manage complexity: hide details, expose only the interface.`,
      },
      {
        headingEn: 'HOW — the general diagram (click each block)',
        bodyEn: 'Click each component to see its responsibility, inputs, and outputs. Try the "Main processing flow" button to highlight the path data takes.',
      },
      {
        headingEn: 'Example code — the smallest program with all 5 components',
        bodyEn: 'Read line by line — each line maps to a component in the diagram above.',
      },
      {
        headingEn: 'Mapping onto the Agent example',
        tableEn: {
          headerEn: ['Component', 'In the agent "read notes.txt and summarize"'],
          rowsEn: [
            ['Input', "The user's instruction"],
            ['Logic', 'The agent loop: ask LLM → run tool → repeat'],
            ['State', 'The original task + the file contents just read (observations)'],
            ['Output', 'The returned summary'],
            ['Dependencies', 'The notes.txt file, the LLM API, OS file-read permissions'],
          ],
        },
      },
      {
        headingEn: 'Project connection',
        bodyEn: 'In the Agent Harness you will build, the "Input Handler" receives the task, the "Agent Loop" is the logic, "State/Memory" is the state, and the LLM API + operating system are dependencies. Every dependency is a potential break point — remember this for the debugging lesson.',
      },
    ],
    quizEn: [
      {
        promptEn: 'Why do we say "computers don\'t understand intent"?',
        optionsEn: [
          'Because computers can only run Python code',
          'Because computers only execute a defined sequence of steps dictated by code',
          'Because computers have no artificial intelligence',
          'Because intent is always vague',
        ],
        explanationEn: 'A program is a defined sequence of steps. An LLM can understand intent, but the execution part is still ordinary code.',
        misconceptionEn: 'An LLM understands intent, but the executing machine still needs explicit instructions — that is why the harness exists.',
      },
      {
        promptEn: 'In the agent "read notes.txt and summarize", which is a DEPENDENCY?',
        optionsEn: [
          "The user's instruction",
          'The agent loop',
          'The notes.txt file on disk',
          'The returned summary',
        ],
        explanationEn: 'A dependency is something outside the program that it needs but does not control. User input is Input, not a dependency.',
        misconceptionEn: 'Distinguish Input (data coming in) from Dependency (an external resource needed to run). A file can be both — but here it is a resource the system provides.',
      },
      {
        promptEn: 'A program\'s state still exists after the program exits.',
        explanationEn: 'State lives in the memory of the running process. To keep it you must write it to a file/database (persistence).',
        misconceptionEn: 'This is why agents need serialized "memory" — and why this platform stores progress in localStorage.',
      },
      {
        promptEn: 'Arrange a processing lifecycle in the correct order:',
        optionsEn: [
          'Return output to the user',
          'Receive the input task',
          'Logic processes, reads/writes state',
          'Call a dependency (read file)',
        ],
        explanationEn: 'Input → (use dependency) → process with state → output. The dependency is invoked INSIDE the logic, before the final result exists.',
      },
    ],
    conceptEn: [
      { definitionEn: 'A defined sequence of steps that transforms input into output.' },
      { definitionEn: 'Data a program holds in memory while running.' },
      { definitionEn: 'A resource outside the program that it needs but does not control.' },
      { definitionEn: 'A named block of logic: takes parameters, returns a result, hides internal details.' },
    ],
    projectConnectionEn: 'The harness\'s Input Handler is exactly the "Input" in this model — it receives the task, validates it, and initializes state for the whole run.',
  },

  'm1-l2': {
    titleEn: 'Control Flow: branching, loops, and the Agent Loop',
    objectivesEn: [
      'Explain if/else and loops as mechanisms that control execution order',
      'Read a flowchart of the Agent Loop',
      'Recognize that the LLM only produces decisions — the code loop is what executes',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `If a program could only run top-to-bottom in a straight line, it couldn't react to the world: it couldn't handle different inputs, couldn't repeat work, couldn't stop when finished. **Control flow** — branching and looping — is what turns a "list of instructions" into a "system that can decide".

Your agent exists thanks to a loop: ask the LLM → if the LLM wants to call a tool, run the tool → repeat → if the LLM has a final answer, stop.`,
      },
      {
        headingEn: 'WHAT',
        bodyEn: `- **Branch:** \`if condition: do A else: do B\` — the program picks a path based on current data.
- **Loop:** \`while condition: repeat\` — re-executes a block until the condition is false.
- **Loop + branch combined** create a state machine: each iteration, the program is in one state and transitions to another depending on decisions.

The three killers of loops: a wrong exit condition (runs forever), not updating state (useless repetition), and no iteration cap (budget). An agent harness needs all three: a clear stop condition, state written each iteration, and max iterations.`,
      },
      {
        headingEn: 'HOW — the Agent Loop flowchart',
        bodyEn: 'Follow the arrows: this is exactly the control flow you will code in the milestone.',
      },
      {
        headingEn: 'And here it is as code',
        bodyEn: 'Compare each line with the flowchart — they correspond 1:1.',
      },
      {
        headingEn: 'Core insight',
        bodyEn: 'The LLM is a DECISION-MAKING component sitting inside a loop your code controls. It does not run tools itself, does not remember state itself, does not stop itself. All of that is the harness\'s responsibility — the part you will write.',
      },
      {
        headingEn: 'The full loop diagram',
        bodyEn: 'Click "Tool execution cycle" to see the path of one tool call.',
      },
    ],
    quizEn: [
      {
        promptEn: 'In the Agent Loop, who actually opens notes.txt?',
        optionsEn: ['The LLM', 'The user', 'The Tool Executor in the harness code', 'The file opens itself'],
        explanationEn: 'The LLM only returns a decision "call read_file". The Executor (your code) performs that action.',
        misconceptionEn: 'This is the most common misconception: the LLM has no hands. It is the brain; the harness is the body.',
      },
      {
        promptEn: 'If you delete the line state["observations"].append(result), what happens?',
        optionsEn: [
          'The program crashes immediately',
          'The LLM next turn cannot see the tool result → it may call the tool forever or answer without data',
          'Nothing — the LLM remembers on its own',
          'The tool cannot run',
        ],
        explanationEn: 'The LLM is stateless — it only sees what the harness sends in the prompt. Not recording the observation = instantly forgetting the result.',
        misconceptionEn: 'Each LLM call is an independent request. State lives in the harness, not in the model.',
      },
      {
        promptEn: 'A `while True` loop with no exit condition and no iteration cap is safe for an agent.',
        explanationEn: 'You need BOTH a stop condition (final_answer) AND a budget (max iterations) — if the LLM never returns final_answer, the agent runs forever and burns money.',
      },
      {
        promptEn: 'The correct order of one plan→act→observe cycle:',
        optionsEn: ['Write the observation into state', 'The LLM returns a tool-call decision', 'The executor runs the tool', 'The loop sends a prompt to the LLM'],
        explanationEn: 'prompt → decision → execute → record observation → (next iteration reads the state).',
      },
      {
        promptEn: 'The LLM always returns "final_answer" on the first call without calling tools, so the file never gets read. Where do you check first?',
        optionsEn: [
          'The Tool Executor — maybe it skipped the command',
          'The prompt sent to the LLM — maybe it lacks the tool list or the instruction to use tools',
          'The file system — maybe the file is broken',
          'The output handler — maybe it displays incorrectly',
        ],
        explanationEn: 'The symptom is in the LLM\'s decision, before any tool runs → check what determines the LLM\'s input: the prompt.',
        misconceptionEn: 'Debug along the chain: find the FIRST link where behavior deviates from expectation, not the last.',
      },
    ],
    conceptEn: [
      { definitionEn: 'The mechanism deciding execution order: sequential, branching, looping.' },
      { definitionEn: 'The plan→act→observe loop that runs until a final answer or the budget runs out.' },
      { definitionEn: 'The result a tool returns, recorded into state for the LLM to read next iteration.' },
      { definitionEn: 'Each LLM call is independent; memory lives in the harness\'s state.' },
    ],
    projectConnectionEn: 'The Agent Loop is the heart of the harness — you will implement this exact while+if structure in Module 5, with budget, error handling, and verification.',
  },

  'm1-l3': {
    titleEn: 'Functions & State: packaging logic and the program\'s memory',
    objectivesEn: [
      'Explain a function as an input→output contract that hides details',
      'Distinguish local state (inside a function) from system state',
      'Predict the output of code with loops and dicts',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `Without functions, a program is a 10,000-line scroll with no table of contents. Functions let you: **name a behavior** (read_file instead of 15 lines of open-read-close), **reuse** (call it in 50 places, write it once), **test in isolation** (test word_count without the whole agent), and **divide responsibility** (whoever writes the executor doesn't need to know how the LLM works).

In the harness: every tool is a function. The Tool Registry is literally a dict mapping \`tool name → function\`.`,
      },
      {
        headingEn: 'WHAT — the function contract',
        bodyEn: `A good function answers 4 questions: what does it take (params), what does it return (return value), what does it do inside (implementation), what can go wrong (edge cases).

- **Parameter**: the declared input — \`def word_count(path)\` takes \`path\`.
- **Return value**: the single output a function leaves behind. Without a return, Python gives back \`None\`.
- **Local state**: variables inside a function die when it ends — not system state.
- **Side effect**: what a function does BESIDES returning (writing files, printing logs, mutating global state). Side effects are the hardest bugs to find — good functions limit and document them.`,
      },
      {
        headingEn: 'HOW — a real tool function',
        bodyEn: 'Notice: the function returns a structured dict {"ok": ...} instead of raising an exception outward — because the executor must turn errors into observations for the LLM. This is a design decision you will meet again in the Exception Handling lesson.',
      },
      { headingEn: 'System state vs local state' },
      {
        headingEn: 'Project connection',
        bodyEn: 'The Tool Registry in the harness = a dict {name: function}. When the LLM returns {"tool": "word_count", "args": {...}}, the executor looks up the registry and calls the right function. This is the pattern you will code in the milestone.',
      },
    ],
    quizEn: [
      {
        promptEn: 'Why does word_count return {"ok": False, "error": ...} instead of letting the exception blow up?',
        optionsEn: [
          'Because Python forbids raising inside tools',
          'Because the executor must turn the error into an observation handed back to the LLM',
          'Because dicts are faster than exceptions',
          'No reason — personal preference',
        ],
        explanationEn: 'Errors must become DATA (observations) so the LLM knows and can try another way — this is agent error recovery.',
      },
      {
        promptEn: 'A variable created inside a function survives after the function returns.',
        explanationEn: 'Local variables die when the function ends. To remember, you must return the value or write it to outer state.',
      },
      {
        promptEn: 'What structure most naturally implements a Tool Registry in the harness?',
        optionsEn: ['A list of tool names', 'A dict mapping name → function', 'One giant class holding all logic', 'A text file'],
        explanationEn: 'A registry needs function lookup by name → a {name: fn} dict is the essence.',
      },
      {
        promptEn: 'What is a side effect?',
        optionsEn: [
          'An error occurring inside a function',
          'An action a function causes beyond its return value: writing files, logging, mutating outer state',
          'The second parameter of a function',
          'A secondary return value',
        ],
        explanationEn: 'Side effects make function behavior hard to predict and test — in the harness, every tool side effect should go through a controlled executor.',
      },
    ],
    conceptEn: [
      { definitionEn: 'The input→output contract of a function.' },
      { definitionEn: 'An action a function takes beyond its return value — the hardest bugs to find.' },
      { definitionEn: 'A dict mapping tool name → function, letting the executor dispatch dynamically.' },
    ],
    projectConnectionEn: 'The harness\'s Tool Registry is a dict {name: function} — you will build it using the very function concepts from this lesson.',
  },

  'm1-l4': {
    titleEn: 'Data Flow & break points: reading a system like an engineer',
    objectivesEn: [
      'Trace data changing shape across each link of the system',
      'List the possible break points in an agent pipeline',
      'Apply the debug process: locate → observe → hypothesize → verify',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `When an agent returns a wrong result, the engineer's first question isn't "where's the bug?" but **"at which link did the data first deviate from expectation?"** — because every error starts at ONE point and propagates along the data flow.

Without understanding data flow, you'll fix the last link (output) when the bug is at the first link (prompt). That's why Vibe Coding fixes bugs by "change the code and pray".`,
      },
      {
        headingEn: 'HOW — the lifecycle of a request',
        bodyEn: 'Click each node: notice the SHAPE of the data changing at each link — string → structured object → string → answer.',
      },
      {
        headingEn: 'Break-point map',
        tableEn: {
          headerEn: ['Location', 'Symptom', 'First hypothesis'],
          rowsEn: [
            ['LLM picks no tool', 'Agent says "I cannot read the file"', 'Prompt missing the tool list, or the LLM misunderstood the task'],
            ['Tool executor', 'File-not-found error', 'Wrong path, file missing, insufficient permissions'],
            ['Observation → LLM', 'Summary mismatches content', 'Observation truncated, or the LLM ignored the data'],
            ['Loop', 'Runs forever', 'Missing max iterations or a wrong exit condition'],
          ],
        },
      },
      {
        headingEn: 'The engineer\'s debug process',
        bodyEn: `1. **Locate** — find the first link whose behavior deviates (read logs/traces).
2. **Observe** — look at the actual data there, don't guess.
3. **Hypothesize** — "if X is broken, I should see Y here".
4. **Verify** — run a minimal diagnostic action to confirm or rule out.

You'll practice this process in this lesson's Debugging Simulator — where the score evaluates your diagnostic **process**, not just the answer.`,
      },
      {
        headingEn: 'Classic mistake',
        bodyEn: 'Jumping straight into fixing code before identifying the broken link. 80% of debugging time is locating; 20% is fixing. Beginners invert this ratio.',
      },
    ],
    quizEn: [
      {
        promptEn: 'The agent returns a summary of a COMPLETELY DIFFERENT file. Where do you check first?',
        optionsEn: [
          'The final answer — see where the format is wrong',
          'The tool-call args in the log — see which file the executor actually read',
          "The user's prompt — maybe they typo'd",
          'Restart the agent and hope',
        ],
        explanationEn: 'The most likely broken links are the tool_call args (LLM generated wrong) or the executor (read the wrong file). The log shows actual data at those links.',
      },
      {
        promptEn: 'Why is the logger/tracer the indispensable "black box" of the harness?',
        optionsEn: [
          'Because it makes output prettier',
          'Because it lets you observe data at each link — the prerequisite for the "observe" step in the debug process',
          'Because customers require it',
          'Because it speeds up the program',
        ],
        explanationEn: 'Without a trace, every hypothesis is a guess. Logging turns an opaque system into an observable one.',
      },
      {
        promptEn: 'The correct order of the debug process:',
        optionsEn: ['Verify with a diagnostic action', 'Locate the first deviating link', 'Form a hypothesis', 'Observe the actual data'],
        explanationEn: 'Locate → observe → hypothesize → verify. Skipping observation = baseless hypotheses.',
      },
      {
        promptEn: 'If LLM call #2 receives a truncated observation, the fault belongs to LLM call #2.',
        explanationEn: 'The fault belongs to the link that PRODUCED the bad data (the observation-truncation mechanism before sending) — not where the symptom appears.',
      },
    ],
    conceptEn: [
      { definitionEn: 'The path data takes through components, changing shape at each link.' },
      { termEn: 'Break point', definitionEn: 'The first link where data deviates from expectation — the origin of a propagating error.' },
      { definitionEn: 'The ability to see inside a system\'s state via logs/traces.' },
    ],
    projectConnectionEn: 'The Logger/Tracer in the harness exists because of this lesson: it records the prompt, decision, tool_call, and observation at every loop — the black box for every future debugging session.',
  },

  'm1-l5': {
    titleEn: 'Milestone: build a Task Processor — a fake agent with no LLM',
    objectivesEn: [
      'Implement a plan→act→observe loop yourself using fixed rules instead of an LLM',
      'Build a tool registry as a dict {name: function}',
      'Print a standard [INPUT]/[PLAN]/[ACT]/[OBSERVE]/[OUTPUT] trace',
    ],
    sectionEn: [
      {
        headingEn: 'WHY — why build an agent WITHOUT an LLM?',
        bodyEn: `To prove this module's thesis: **the harness and the brain are two separate things.** We replace the LLM with if/else (rule-based) — if the code still runs plan→act→observe correctly, you've understood that the harness is an ordinary program, and the LLM is just a replaceable dependency.

Later, when you plug in a real LLM (Module 4), you only swap the \`parse_task\` function — the loop, registry, executor, and trace stay unchanged.`,
      },
      { headingEn: 'Task Processor architecture' },
      { headingEn: 'Suggested skeleton — you fill in the rest' },
      {
        headingEn: 'Milestone acceptance criteria',
        tableEn: {
          headerEn: ['Criterion', 'How to verify'],
          rowsEn: [
            ['Picks the right tool for ≥2 task types', 'Run "count words in notes.txt" and "read notes.txt"'],
            ['Full 5-step trace', 'Compare with the sample format in the lab'],
            ['Unknown task doesn\'t crash', 'Run "cook a good meal" → reports it doesn\'t understand, exits gracefully'],
            ['Can explain the data flow', 'Retell it yourself: which functions data passes through, how it changes shape'],
          ],
        },
      },
      {
        headingEn: 'Module 1 finish line',
        bodyEn: 'Completing the python lab below (running real Python in the browser via WebAssembly) = you reach Level 3 (Application) for Module 1 and unlock Module 2.',
      },
    ],
    quizEn: [
      {
        promptEn: 'Why does replacing the LLM with if/else still prove the agent architecture?',
        optionsEn: [
          'Because if/else is faster than an LLM',
          'Because the harness (loop + tools + state) is independent of the decision-making component — the LLM is just a replaceable dependency',
          'Because there\'s no API key',
          'Because if/else is more accurate',
        ],
        explanationEn: 'This is Module 1\'s conclusion: architecture ≠ model. Swap the brain, keep the body.',
      },
      {
        promptEn: 'Which harness component does parse_task() play the role of?',
        optionsEn: ['Tool Executor', 'The LLM (decision-making component)', 'Logger', 'Input handler'],
        explanationEn: 'It takes a task → returns a decision about which tool to call. Exactly the role of LLM call #1.',
      },
    ],
    conceptEn: [
      { definitionEn: 'The execution lifecycle is controlled by code; the decision component (LLM or rules) is replaceable.' },
      { definitionEn: 'A sequential record of events in a run — the foundation of observability.' },
    ],
    projectConnectionEn: 'This task processor is the embryonic version of the whole harness: parse_task→LLM, TOOLS→registry, run_agent→agent loop. You will upgrade it module by module.',
  },
};

applyEn(m1Lessons, EN);
