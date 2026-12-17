import type { Lesson } from './types';

// Module 5 — AI Agent Architecture (authored, Vietnamese).

export const m5Lessons: Lesson[] = [
  {
    id: 'm5-l1', moduleId: 'm5', index: 1, minutes: 35, hasContent: true,
    title: 'Chatbot vs Workflow vs Agent',
    objectives: [
      'Phân biệt chatbot, workflow và agent theo ai-ra-quyết-định',
      'Nhận diện khi nào KHÔNG cần agent — workflow deterministic đủ và rẻ hơn',
      'Giải thích trade-off: tự chủ vs đoán được',
    ],
    sections: [
      { type: 'text', heading: 'WHY — câu hỏi quan trọng nhất của thiết kế',
        body: `"Có cần agent không?" là câu hỏi đầu tiên — không phải "dùng model nào". Đa số bài toán thực tế KHÔNG cần agent: pipeline cố định 3 bước giải quyết được thì agent chỉ thêm chi phí, độ trễ, và chỗ để sai.

Chọn sai tầng = trả giá: dùng agent cho việc deterministic = đốt tiền + kết quả không ổn định; dùng workflow cứng cho việc cần phán đoán = hệ thống bó tay trước input lạ.` },
      { type: 'table', heading: 'WHAT — ba cấp độ hệ thống LLM',
        table: { header: ['', 'Chatbot', 'Workflow', 'Agent'],
          rows: [
            ['Cấu trúc', 'Trả lời 1 lượt từ prompt', 'Chuỗi bước CỐ ĐỊNH, LLM ở một số bước', 'LLM quyết định bước kế trong vòng lặp'],
            ['Ai ra quyết định', 'Không ai — chỉ sinh text', 'Code của bạn (deterministic)', 'LLM (mỗi iteration)'],
            ['Tool/dữ liệu', 'Không hoặc RAG đơn giản', 'Có — ở bước được định sẵn', 'Có — model tự chọn dùng cái nào'],
            ['Đoán được', 'Cao', 'Rất cao', 'Thấp — emergent'],
            ['Chi phí/rủi ro', 'Thấp', 'Trung bình', 'Cao — mỗi vòng là tiền + rủi ro'],
          ] } },
      { type: 'mermaid', heading: 'HOW — ba mô hình nhìn trên một hình',
        mermaid: `flowchart LR
    subgraph CB[Chatbot]
        q1[user] --> m1[LLM] --> a1[answer]
    end
    subgraph WF[Workflow]
        i2[input] --> s1[b1: LLM tóm tắt] --> s2[b2: code format] --> s3[b3: LLM dịch] --> o2[out]
    end
    subgraph AG[Agent]
        t3[task] --> l3{LLM quyết định}
        l3 -->|tool_call| e3[execute] --> l3
        l3 -->|final| o3[answer]
    end` },
      { type: 'text', heading: 'Khi nào MỖI cái là đúng',
        body: `- **Chatbot**: hỏi-đáp, viết-sửa văn bản, giải thích — một lượt, không hành động.
- **Workflow**: quy trình BIẾT TRƯỚC — "tóm tắt → trích keyword → lưu DB". Bước cố định, LLM nhồi vào như một hàm thông minh. Nhanh, rẻ, test được.
- **Agent**: KHÔNG biết trước số bước hay thứ tự — "tìm và sửa bug trong repo", "nghiên cứu chủ đề X". Cần quan sát kết quả mới biết làm gì tiếp.

Quy tắc ngón tay: nếu bạn vẽ được flowchart cố định của solution → đó là workflow, không phải agent.` },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE — dùng agent cho việc của workflow',
        body: `Task "đọc file → tóm tắt → gửi mail" biết trước 3 bước. Cho agent tự quyết: nó có thể gọi sai tool, lặp lại, hoặc quên gửi mail — và tốn 10 lượt LLM thay vì 1 pipeline.

Ngược lại, workflow cứng cho "debug repo" sẽ gãy ngay khi file không nằm đúng chỗ giả định — agent đọc error và đổi hướng được.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab mô phỏng agent loop ở Module 1 — chạy lại nó với con mắt mới: đây là điểm khác biệt giữa "chuỗi bước cố định" và "LLM quyết định mỗi vòng".' },
    ],
    quiz: [
      { id: 'm5l1-q1', kind: 'mcq', level: 1,
        prompt: 'Khác biệt CỐT LÕI giữa workflow và agent?',
        options: [
          'Agent dùng model lớn hơn',
          'Workflow: code quyết định bước; Agent: LLM quyết định bước kế mỗi iteration',
          'Agent có nhiều tool hơn',
          'Workflow không dùng LLM'],
        answer: 1,
        explanation: 'Định nghĩa theo "ai ra quyết định control flow": code (workflow) hay model (agent).' },
      { id: 'm5l1-q2', kind: 'mcq', level: 2,
        prompt: 'Task "trích ngày từ email rồi lưu vào calendar". Cần agent không?',
        options: [
          'Cần — có AI',
          'Không — quy trình biết trước; một workflow 2 bước đủ, rẻ và đoán được hơn',
          'Cần vì có 2 bước',
          'Không thể làm được'],
        answer: 1,
        explanation: 'Vẽ được flowchart cố định = workflow. Agent chỉ đáng khi không biết trước thứ tự/số bước.' },
      { id: 'm5l1-q3', kind: 'truefalse', level: 2,
        prompt: 'Agent luôn tốt hơn workflow vì nó "thông minh hơn".',
        answer: false,
        explanation: 'Agent trả giá bằng chi phí, độ trễ, và tính không đoán được. Workflow cố định thắng khi quy trình biết trước.' },
      { id: 'm5l1-q4', kind: 'mcq', level: 3,
        prompt: 'Dấu hiệu bài toán THỰC SỰ cần agent?',
        options: [
          'Có nhiều file',
          'Không biết trước số bước/thứ tự — phải quan sát kết quả mới biết làm gì tiếp',
          'User muốn AI',
          'Task phức tạp'],
        answer: 1,
        explanation: 'Tiêu chí quyết định: control flow emergent (không định trước được) → agent; không thì workflow.' },
    ],
    labIds: ['lab-agent-loop'],
    concepts: [
      { term: 'Deterministic workflow', definition: 'Chuỗi bước cố định do code quyết định — LLM như một hàm trong đó.' },
      { term: 'Agent', definition: 'Hệ thống mà LLM chọn bước kế trong vòng lặp dựa trên observations.' },
      { term: 'Emergent control flow', definition: 'Thứ tự hành động nảy sinh lúc chạy, không viết sẵn — định nghĩa của agent.' },
    ],
    projectConnection: 'Harness của bạn là một Agent theo đúng định nghĩa — LLM chọn tool mỗi iteration. Nhưng bài này dạy bạn khi nào KHÔNG nên dùng nó — kỹ năng engineering quan trọng hơn build.',
  },

  {
    id: 'm5-l2', moduleId: 'm5', index: 2, minutes: 40, hasContent: true,
    title: 'Agent Loop & Orchestration',
    objectives: [
      'Giải thích đầy đủ lifecycle: observe → decide → act → observe',
      'Liệt kê mọi điều kiện dừng: final_answer, budget, timeout, no-progress',
      'Vai trò của orchestrator — thứ điều phối mà không "thông minh"',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Agent Loop là trái tim của harness — và nó là code BÌNH THƯỜNG: một vòng while, một switch, một budget counter. "Trí tuệ" nằm trong LLM; "kỹ thuật" nằm ở việc vòng lặp đó an toàn, có giới hạn, và ghi vết được.

Orchestration = phần điều phối xung quanh loop: ai cấp task, ai cấp budget, ai nhận kết quả, ai xử lý khi loop fail.` },
      { type: 'mermaid', heading: 'WHAT — vòng đời một iteration',
        mermaid: `flowchart TD
    O[OBSERVE: đọc state + observations] --> D[DECIDE: LLM chọn action]
    D -->|tool_call| A[ACT: executor chạy tool]
    A --> O2[Ghi observation vào state]
    O2 --> O
    D -->|final_answer| V[VERIFY: check kết quả thật]
    V -->|pass| DONE[Trả answer]
    V -->|fail, còn budget| O
    D -->|hết budget/timeout| STOP[Dừng có lý do]` },
      { type: 'text', heading: 'HOW — bốn điều kiện dừng',
        body: `1. **final_answer** — điều kiện dừng CHÍNH: model tuyên bố xong (nhưng phải verify!).
2. **max_iterations** — budget: hết lượt → dừng, báo "không hoàn thành trong ngân sách".
3. **timeout/wall-clock** — giới hạn thời gian tổng, bắt cả khi mỗi call chậm.
4. **no-progress** — N vòng liên tiếp không có observation hữu ích/tool thành công → đang lặp, dừng sớm.

Một loop "an toàn" có TẤT CẢ bốn — mỗi cái bắt một mode kẹt khác nhau.` },
      { type: 'code', heading: 'Orchestrator bọc loop',
        code: { lang: 'python', source: `def run(task: str, cfg: dict) -> dict:
    """Orchestrator: cấp ngân sách, bọc loop, chuẩn hóa kết quả."""
    state = init_state(task)                    # status=RUNNING
    deadline = now() + cfg["max_seconds"]

    while state["i"] < cfg["max_iterations"] and now() < deadline:
        state["i"] += 1
        if no_progress(state, window=3):        # điều kiện 4
            return finish(state, "FAILED", "no progress in 3 iterations")

        decision = safe_ask_llm(state)          # gọi LLM + parse + validate
        if decision["type"] == "final_answer":
            verdict = verify(state, decision["text"])
            if verdict["pass"]:
                return finish(state, "DONE", decision["text"])
            state["observations"].append({"verify_failed": verdict["why"]})
            continue                            # quay lại — chưa xong thật
        obs = executor.run(decision["tool"], decision["args"])
        state["observations"].append(obs)
        log_event({"iter": state["i"], "obs": obs})   # ghi vết MỖI bước

    return finish(state, "TIMEOUT", "hết ngân sách")` },
        body: 'Orchestrator là "người quản lý không thông minh": nó không quyết định làm gì (LLM làm) — nó chỉ cấp budget, gọi đúng thứ, ghi vết, và ép dừng khi cần.' },
      { type: 'callout', calloutKind: 'err', heading: 'FAILURE — các mode kẹt của loop',
        body: `- **Loop vô hạn**: LLM không bao giờ trả final_answer → chỉ max_iterations cứu.
- **Fast-fail lặp**: tool lỗi → LLM thử lại y hệt → lỗi → ... no-progress bắt được.
- **Verify-bypass**: model nói "xong" → bạn tin → kết quả không tồn tại. Luôn verify bằng bằng chứng.
- **Silent stop**: loop dừng mà không ghi lý do → không debug được.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab simulation: chạy từng bước một agent run và xem state máy chuyển qua các trạng thái — thấy tận mắt budget và điều kiện dừng hoạt động.' },
    ],
    quiz: [
      { id: 'm5l2-q1', kind: 'mcq', level: 1,
        prompt: 'Trong agent loop, phần "thông minh" nằm ở đâu?',
        options: [
          'Vòng while',
          'LLM quyết định action mỗi iteration — loop chỉ điều phối, ép budget, ghi vết',
          'Executor',
          'Tool registry'],
        answer: 1,
        explanation: 'Loop là code thường; trí tuệ là quyết định LLM mỗi vòng. Phân biệt này giúp bạn debug đúng chỗ.' },
      { id: 'm5l2-q2', kind: 'mcq', level: 2,
        prompt: 'Vì sao final_answer cần verify trước khi tin?',
        options: [
          'Không cần',
          'LLM có thể tuyên bố xong khi chưa xong — verify bằng bằng chứng khách quan (file? test pass?) trước khi chấp nhận',
          'Để chậm lại',
          'API bắt'],
        answer: 1,
        explanation: 'Model nói ≠ sự thật. Verifier là lá chắn chống "false success" — lỗi nguy hiểm nhất của agent.' },
      { id: 'm5l2-q3', kind: 'mcq', level: 2,
        prompt: 'Agent gọi cùng một tool fail 3 lần liên tiếp không đổi args. Điều kiện dừng nào bắt được?',
        options: [
          'max_iterations (cuối cùng)',
          'no-progress detection — dừng SỚM thay vì chờ hết budget',
          'Không cái nào',
          'final_answer'],
        answer: 1,
        explanation: 'No-progress = nhận diện "đang lặp không tiến triển" và cắt sớm — tiết kiệm budget.' },
      { id: 'm5l2-q4', kind: 'truefalse', level: 2,
        prompt: 'Một loop an toàn chỉ cần max_iterations.',
        answer: false,
        explanation: 'Cần nhiều lớp: max_iterations + wall-clock timeout + no-progress + verify. Mỗi lớp bắt một mode kẹt khác nhau.' },
      { id: 'm5l2-q5', kind: 'mcq', level: 3,
        prompt: 'Orchestrator nên chứa logic "quyết định dùng tool nào" không?',
        options: [
          'Có — nó điều phối',
          'Không — quyết định là của LLM; orchestrator chỉ cấp budget, gọi đúng thứ, ép dừng, ghi vết',
          'Chỉ khi task khó',
          'Tùy'],
        answer: 1,
        explanation: 'Tách "điều phối" (orchestrator, deterministic) khỏi "quyết định" (LLM) — test được từng phần.' },
    ],
    labIds: ['lab-sim-agent-run'],
    concepts: [
      { term: 'Observe-Decide-Act', definition: 'Nhịp của một iteration: đọc state → LLM chọn → chạy → ghi observation.' },
      { term: 'Termination condition', definition: 'Điều kiện dừng: final_answer, budget, timeout, no-progress — cần đủ bộ.' },
      { term: 'Orchestrator', definition: 'Lớp điều phối deterministic: cấp ngân sách, ép dừng, ghi vết — không quyết định.' },
      { term: 'No-progress detection', definition: 'Nhận diện N vòng không tiến triển → cắt sớm thay vì hết budget.' },
    ],
    projectComponentId: 'loop',
    projectConnection: 'Agent Loop trong Project Workspace chính là code này: observe-decide-act, 4 điều kiện dừng, verify trước khi tin final_answer. Bạn sẽ implement nó ở milestone ms5.',
  },

  {
    id: 'm5-l3', moduleId: 'm5', index: 3, minutes: 35, hasContent: true,
    title: 'Task Analysis & Planning',
    objectives: [
      'Phân rã một task mơ hồ thành subtasks có thể kiểm chứng',
      'Biểu diễn plan dưới dạng dữ liệu (không phải text tự do)',
      'Nhận diện planning failures: plan quá mơ hồ, sai thứ tự, không verify được',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `"Fix the bug" không phải một task — đó là một yêu cầu mơ hồ. Agent giỏi không phải agent "thông minh nhất", mà là agent biến yêu cầu mơ hồ thành **chuỗi subtask cụ thể, có thứ tự, kiểm chứng được**.

Plan = bản đồ. Không plan = agent mò từng bước, dễ lạc, không biết khi nào xong. Plan tồi = bản đồ sai — còn nguy hiểm hơn vì nó cho cảm giác tiến triển giả.` },
      { type: 'text', heading: 'WHAT',
        body: `- **Task understanding**: trích từ input — mục tiêu, ràng buộc, dữ liệu có sẵn, tiêu chí "xong".
- **Decomposition**: chia task thành subtask nhỏ đủ để một tool_call gánh được.
- **Structured plan**: plan là DỮ LIỆU — list các step {id, action, done, result} — không phải đoạn văn.
- **Ordering**: subtask có phụ thuộc — "đọc file" trước "sửa file".
- **Replanning**: plan bị reality phá (file không tồn tại) → sửa plan, không phải hủy cả run.` },
      { type: 'code', heading: 'HOW — plan là dữ liệu, không phải prose',
        code: { lang: 'python', source: `# XẤU: plan dạng văn — không kiểm chứng, không đánh dấu xong
plan_text = "Đầu tiên tôi sẽ tìm hiểu code rồi sửa cho đúng..."

# TỐT: plan là list step có cấu trúc
plan = [
    {"id": 1, "action": "read_file",  "args": {"path": "src/auth.py"},
     "done": False, "result": None},
    {"id": 2, "action": "grep",        "args": {"pat": "login", "path": "src/"},
     "done": False, "result": None},
    {"id": 3, "action": "edit_file",   "args": {"path": "src/auth.py"},
     "done": False, "result": None},
    {"id": 4, "action": "run_tests",   "args": {"path": "tests/"},
     "done": False, "result": None},    # VERIFY step cuối cùng
]

def next_step(plan):
    return next((s for s in plan if not s["done"]), None)   # bước chưa xong đầu tiên` },
        body: 'Plan-as-data cho phép: đánh dấu done, xem tiến độ, nhét vào state, cho verifier đọc. Step cuối nên luôn là VERIFY — "chạy test để chứng minh fix đúng".' },
      { type: 'table', heading: 'Planning failure modes',
        table: { header: ['Failure', 'Dấu hiệu', 'Chữa'],
          rows: [
            ['Plan quá mơ hồ', '"hiểu code rồi sửa" — không map được thành tool_call', 'Mỗi step phải gắn 1 tool + args cụ thể'],
            ['Sai thứ tự/phụ thuộc', 'sửa file trước khi đọc', 'Sắp theo dependency: đọc→hiểu→sửa→test'],
            ['Không verify', 'không step "chạy test/check kết quả"', 'Step cuối luôn là kiểm chứng khách quan'],
            ['Plan cứng, không replan', 'step 1 fail → cả run chết', 'Replan khi reality khác giả định'],
          ] } },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE — plan đẹp nhưng reality khác',
        body: `Plan giả định file tồn tại; step 1 trả "not found". Agent cứng: vẫn làm step 2 với file không có → mọi bước sau rác.

Chữa: mỗi step có "expectation" (file phải tồn tại sau step này); nếu expectation gãy → replan (đổi plan), không mù tiếp.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-05: đọc planner.py trong repo harness — xem plan được biểu diễn và cập nhật thế nào trong code thật.' },
    ],
    quiz: [
      { id: 'm5l3-q1', kind: 'mcq', level: 1,
        prompt: 'Vì sao plan nên là dữ liệu (list step có cấu trúc) thay vì đoạn văn?',
        options: [
          'Đẹp hơn',
          'Đánh dấu done được, theo dõi tiến độ, nhét vào state, cho verifier và LLM đọc — text tự do không làm được',
          'Nhanh hơn',
          'LLM thích JSON'],
        answer: 1,
        explanation: 'Plan-as-data = plan là state, thao tác được bằng code. Plan-as-prose = chỉ người đọc hiểu.' },
      { id: 'm5l3-q2', kind: 'mcq', level: 2,
        prompt: 'Step cuối của một plan tốt thường là gì?',
        options: [
          'Báo cáo xong',
          'VERIFY — chạy test/check bằng chứng khách quan rằng mục tiêu đạt được',
          'Lưu file',
          'Gọi LLM lần nữa'],
        answer: 1,
        explanation: 'Plan không có bước kiểm chứng = "làm xong nhưng không biết đúng không" — false success.' },
      { id: 'm5l3-q3', kind: 'mcq', level: 2,
        prompt: 'Step 1 giả định file tồn tại nhưng thực tế không. Agent nên?',
        options: [
          'Tiếp tục plan',
          'Hủy run',
          'Replan — reality khác giả định thì sửa plan (đổi path, tạo file, hỏi lại), không mù đi tiếp',
          'Bỏ qua step 1'],
        answer: 2,
        explanation: 'Plan là giả thuyết — reality phá nó thì điều chỉnh. Tiếp tục mù = làm việc trên giả định sai.' },
      { id: 'm5l3-q4', kind: 'truefalse', level: 3,
        prompt: 'Subtask tốt là subtask có thể map 1-1 thành một tool_call.',
        answer: true,
        explanation: 'Nếu subtask mơ hồ đến mức không quy về một action cụ thể → nó cần chia nhỏ hơn.' },
    ],
    labIds: ['lab-cli-05'],
    concepts: [
      { term: 'Decomposition', definition: 'Chia task mơ hồ thành subtasks đủ nhỏ map thành tool_call.' },
      { term: 'Plan-as-data', definition: 'Plan là cấu trúc dữ liệu trong state — không phải văn bản tự do.' },
      { term: 'Replanning', definition: 'Sửa plan khi reality khác giả định — thay vì hủy hoặc đi tiếp mù.' },
      { term: 'Expectation', definition: 'Điều kiện mỗi step phải đạt — gãy = tín hiệu replan.' },
    ],
    projectComponentId: 'loop',
    projectConnection: 'Planner của harness sinh plan-as-data ở đầu run, cập nhật done mỗi step, và replan khi observation gãy expectation — nằm ngay trong Agent Loop.',
  },

  {
    id: 'm5-l4', moduleId: 'm5', index: 4, minutes: 40, hasContent: true,
    title: 'Tool Registry & Tool Execution',
    objectives: [
      'Thiết kế tool schema: name, description, params — đủ cho LLM chọn đúng',
      'Phân tách Registry (tra cứu) khỏi Executor (thực thi + bắt lỗi)',
      'Validate tool_call trước khi chạy: tool tồn tại? args hợp lệ?',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Tools là cách agent "chạm thế giới". Một tool thiết kế tệ — tên mơ hồ, mô tả sai, args không rõ — sẽ khiến LLM chọn sai hoặc gọi sai args liên tục. Tool tốt = LLM đoán đúng cách dùng chỉ bằng đọc schema.

Hai trách nhiệm riêng biệt thường bị trộn: **Registry** = "tool nào tồn tại, schema gì" (dữ liệu); **Executor** = "chạy tool_call an toàn" (hành vi).` },
      { type: 'code', heading: 'WHAT — tool schema mô tả đủ để LLM chọn',
        code: { lang: 'python', source: `TOOL_SCHEMAS = {
  "read_file": {
    "description": "Đọc nội dung một file text. Dùng để xem code/config/log.",
    "params": {
      "path": {"type": "string", "required": True,
               "desc": "đường dẫn tương đối trong workspace"}
    },
    "returns": "nội dung file (string) hoặc error",
  },
  "run_tests": {
    "description": "Chạy pytest trong thư mục, trả pass/fail + output cuối.",
    "params": {"path": {"type": "string", "required": True}},
    "returns": '{"passed": int, "failed": int, "output": str}',
  },
  # description là TÀI LIỆU CHO LLM — viết cho model đọc, không phải cho người
}` },
        body: 'Schema có 2 khán giả: LLM (đọc description để chọn + điền args) và executor (đọc params để validate). Viết description như hướng dẫn cho một đồng nghiệp chỉ thấy mô tả, không thấy code.' },
      { type: 'code', heading: 'HOW — Registry tra cứu, Executor thực thi',
        code: { lang: 'python', source: `class Registry:                        # DỮ LIỆU: tool nào tồn tại
    def __init__(self): self._t = {}
    def register(self, name, fn, schema): self._t[name] = {"fn": fn, **schema}
    def get(self, name): return self._t.get(name)
    def schemas(self):                     # gửi LLM trong prompt
        return {n: {"description": v["description"], "params": v["params"]}
                for n, v in self._t.items()}

class Executor:                          # HÀNH VI: chạy tool_call an toàn
    def __init__(self, reg): self.reg = reg
    def run(self, call: dict) -> dict:
        # VALIDATE trước khi chạy — 3 lớp
        name, args = call.get("tool"), call.get("args", {})
        entry = self.reg.get(name)
        if entry is None:
            return {"ok": False, "error": "unknown_tool", "valid": list(self.reg._t)}
        for p, spec in entry["params"].items():
            if spec.get("required") and p not in args:
                return {"ok": False, "error": f"missing_arg: {p}"}
        try:
            return {"ok": True, "result": entry["fn"](**args)}
        except Exception as e:
            return {"ok": False, "error": type(e).__name__, "detail": str(e)}` },
        body: 'Registry không biết gì về chạy tool; Executor không biết gì về tool cụ thể — nó chỉ cần contract {tool,args}→{ok,result|error}. Tách ra = test executor bằng registry giả, thêm tool không đụng executor.' },
      { type: 'text', heading: 'Validation trước execution',
        body: `Ba câu hỏi TRƯỚC khi chạy tool_call:
1. Tool có trong registry không? (LLM bịa tên → error observation)
2. Args có đủ required params không? (thiếu → error kèm tên thiếu)
3. Args có đúng kiểu không? (path phải string, không phải int)

Chỉ sau đó mới gọi fn. Mọi vi phạm → error observation có detail — LLM vòng sau tự sửa, không crash.` },
      { type: 'callout', calloutKind: 'err', heading: 'FAILURE',
        body: `- Tool description mơ hồ ("xử lý file") → LLM chọn nhầm giữa read_file/edit_file.
- Args không validate → tool nhận path=null → exception sâu trong code, khó hiểu.
- Executor gọi trực tiếp function mà không qua registry → không thêm tool động được, không log tập trung.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-05: tìm registry.py và executor.py trong repo, đọc contract giữa chúng. Lab Python m5-l4 cho bạn code executor với đủ 3 lớp validate.' },
    ],
    quiz: [
      { id: 'm5l4-q1', kind: 'mcq', level: 1,
        prompt: 'Tool schema phục vụ ai?',
        options: [
          'Chỉ người đọc code',
          'LLM (chọn tool + điền args từ description) VÀ executor (validate params)',
          'Chỉ LLM',
          'Chỉ executor'],
        answer: 1,
        explanation: 'Hai khán giả: model đọc description để quyết định; executor đọc params để kiểm tra.' },
      { id: 'm5l4-q2', kind: 'mcq', level: 2,
        prompt: 'Vì sao tách Registry khỏi Executor?',
        options: [
          'Cho nhiều file',
          'Registry = dữ liệu (tool nào/schema gì), Executor = hành vi (chạy an toàn) — test riêng, thêm tool không đụng executor',
          'Nhanh hơn',
          'Bắt buộc'],
        answer: 1,
        explanation: 'Separation of concerns: tra-cứu vs thực-thi. Executor chỉ cần contract, không cần biết tool cụ thể.' },
      { id: 'm5l4-q3', kind: 'mcq', level: 2,
        prompt: 'tool_call thiếu required param "path". Executor?',
        options: [
          'Chạy với None',
          'Trả error observation {"error":"missing_arg: path"} trước khi gọi fn — fail nhanh, rõ, LLM tự sửa',
          'Đoán path',
          'Crash'],
        answer: 1,
        explanation: 'Validate trước execute: missing_arg → error cụ thể → LLM điền đủ vòng sau.' },
      { id: 'm5l4-q4', kind: 'truefalse', level: 3,
        prompt: 'Viết tool description như viết docstring cho người đọc là đủ.',
        answer: false,
        explanation: 'Description là prompt cho MODEL — phải nói rõ "khi nào dùng tool này, khi nào không" để LLM chọn đúng.' },
    ],
    labIds: ['lab-cli-05'],
    concepts: [
      { term: 'Tool schema', definition: 'Đặc tả tool: name/description/params — đủ cho LLM chọn và executor validate.' },
      { term: 'Registry', definition: 'Tra cứu tool theo tên + giữ schemas — dữ liệu, không hành vi.' },
      { term: 'Executor', definition: 'Thực thi tool_call an toàn: validate → gọi → gói kết quả/lỗi.' },
      { term: 'Validate-then-execute', definition: 'Check tồn tại + args đủ/đúng TRƯỚC khi chạy — fail nhanh, rõ.' },
    ],
    projectComponentId: 'reg',
    projectConnection: 'Registry + Executor là hai component trong harness bạn: Registry giữ tool schemas cho LLM, Executor validate rồi chạy — contract {tool,args}→observation.',
  },

  {
    id: 'm5-l5', moduleId: 'm5', index: 5, minutes: 35, hasContent: true,
    title: 'State, Memory & Context Management',
    objectives: [
      'Phân biệt execution state, short-term memory, và long-term memory',
      'Xây context window: chọn gì đưa vào prompt mỗi iteration',
      'Xử lý context limit: cắt, tóm tắt, lưu ra ngoài',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `LLM không có trí nhớ — mỗi call là một lần "quên hết". Trí nhớ của agent hoàn toàn nằm ở việc BẠN đưa gì vào messages mỗi lần gọi. Đây là context management — phần kỹ thuật quan trọng nhất và ít được hiểu đúng nhất.

Đưa quá ít → agent "mất trí nhớ", lặp lại, hỏi lại. Đưa quá nhiều → tràn context window, tốn token, và model "chìm" trong nhiễu.` },
      { type: 'table', heading: 'WHAT — ba lớp "trí nhớ"',
        table: { header: ['Lớp', 'Là gì', 'Sống bao lâu', 'Ví dụ trong harness'],
          rows: [
            ['Execution state', 'Dữ liệu run hiện tại: task, plan, i, observations', 'Một run', 'state dict bạn đã thấy'],
            ['Short-term / working memory', 'Context đưa vào prompt mỗi call — phần của state', 'Một call', 'N observation gần nhất'],
            ['Long-term memory', 'Kiến thức giữa các run — file notes, vector store', 'Nhiều run', 'lessons.md agent tự ghi'],
          ] } },
      { type: 'code', heading: 'HOW — xây context window mỗi iteration',
        code: { lang: 'python', source: `def build_messages(state: dict, tools: dict, cfg: dict) -> list:
    """Chọn gì đưa vào prompt — ngân sách context là hữu hạn."""
    msgs = [{"role": "system", "content": SYSTEM.format(tools=tools)}]
    msgs.append({"role": "user", "content": f"Task: {state['task']}"})

    # plan hiện tại — ngắn, luôn đưa
    msgs.append({"role": "user", "content": f"Plan: {fmt_plan(state['plan'])}"})

    # observations: KHÔNG đưa hết — đưa K cái gần nhất + tóm tắt cũ
    obs = state["observations"]
    if len(obs) > cfg["keep_recent"]:
        old, recent = obs[:-cfg["keep_recent"]], obs[-cfg["keep_recent"]:]
        msgs.append({"role": "user",
                     "content": f"Tóm tắt {len(old)} bước trước: {summarize(old)}"})
    else:
        recent = obs
    for o in recent:
        msgs.append({"role": "user", "content": f"obs: {compact(o)}"})
    return msgs

# compact(o): cắt observation dài — log 5000 dòng thành 30 dòng đầu+cuối` },
        body: 'Ba đòn bẩy quản context: (1) đưa gần-nhất thay vì tất-cả, (2) tóm tắt phần cũ, (3) nén observation dài (log → head+tail). Giữ ngân sách mà không mất thông tin quyết định.' },
      { type: 'text', heading: 'Khi context chạm trần',
        body: `Chiến lược theo thứ tự ưu tiên:
1. **Compact** — nén từng observation (head/tail thay vì full).
2. **Window** — chỉ giữ K observation gần nhất + summarize phần cũ.
3. **Externalize** — kết quả dài ghi ra file, trong context chỉ giữ path + tóm tắt. "Nội dung ở out.txt" thay vì paste 10KB.
4. **Forget có chọn** — observation thất bại đã được vượt qua thì bỏ hẳn.` },
      { type: 'callout', calloutKind: 'err', heading: 'FAILURE',
        body: `- Đưa cả file log 10.000 dòng vào prompt → tràn context, model mất system prompt → hành vi loạn.
- Tóm tắt mất CHI TIẾT QUYẾT ĐỊNH (path đã sửa, lệnh đã chạy) → agent lặp lại việc cũ.
- State rỗng giữa hai call → agent "quên" đang làm gì → hỏi lại task.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab Python: viết build_messages cắt+compact observations để vừa ngân sách token — kỹ năng context management thật.' },
    ],
    quiz: [
      { id: 'm5l5-q1', kind: 'mcq', level: 1,
        prompt: '"Trí nhớ" của một LLM agent thực chất là gì?',
        options: [
          'LLM nhớ giữa các call',
          'Phần messages bạn đưa vào mỗi call — LLM stateless, trí nhớ là context bạn build',
          'Model lưu DB',
          'RAM của server'],
        answer: 1,
        explanation: 'Mỗi call là độc lập — "nhớ" = bạn đưa lại history/observations vào prompt.' },
      { id: 'm5l5-q2', kind: 'mcq', level: 2,
        prompt: 'Observation trả về log 8000 dòng. Cách đưa vào context đúng?',
        options: [
          'Đưa hết',
          'Compact: head + tail + đếm dòng (ví dụ 20 dòng đầu, 20 cuối, "…7960 dòng…")',
          'Bỏ luôn',
          'Gửi file cho LLM'],
        answer: 1,
        explanation: 'Compact giữ thông tin quyết định (lỗi thường ở cuối log) mà không đốt context.' },
      { id: 'm5l5-q3', kind: 'mcq', level: 2,
        prompt: 'Chiến lược nào KHÔNG hợp lý khi context sắp tràn?',
        options: [
          'Giữ K observation gần nhất',
          'Tóm tắt phần cũ',
          'Ghi kết quả dài ra file, chỉ giữ path',
          'Gửi toàn bộ history — model tự lo'],
        answer: 3,
        explanation: 'Gửi hết = tràn window → call lỗi hoặc mất system prompt. Phải chủ động quản ngân sách.' },
      { id: 'm5l5-q4', kind: 'truefalse', level: 3,
        prompt: 'Tóm tắt history cũ luôn an toàn — miễn là ngắn lại.',
        answer: false,
        explanation: 'Tóm tắt làm mất chi tiết quyết định (path đã sửa, lệnh đã chạy) → agent có thể lặp việc. Phải giữ "what was decided".' },
    ],
    labIds: ['lab-py-context-window'],
    concepts: [
      { term: 'Context window', definition: 'Ngân sách token của một call — phải build có chọn, không dump hết.' },
      { term: 'Working memory', definition: 'Phần state đưa vào prompt mỗi call — khác với toàn bộ state.' },
      { term: 'Compaction / summarization', definition: 'Nén observation/history giữ thông tin quyết định, bỏ nhiễu.' },
      { term: 'Externalize', definition: 'Kết quả lớn ghi ra file; context chỉ giữ con trỏ (path + tóm tắt).' },
    ],
    projectComponentId: 'state',
    projectConnection: 'Context Builder trong harness là hàm build_messages này — chọn system + task + plan + K observation gần nhất đã compact. Đây là chỗ "memory" thực sự sống.',
  },

  {
    id: 'm5-l6', moduleId: 'm5', index: 6, minutes: 40, hasContent: true,
    title: 'Verification, Reliability & Recovery',
    objectives: [
      'Phân biệt "agent nói xong" vs "việc thực sự xong" — và verify bằng bằng chứng',
      'Thiết kế retry/recovery theo loại lỗi (transient vs deterministic)',
      'Giữ execution bounded: mọi thứ có giới hạn',
    ],
    sections: [
      { type: 'text', heading: 'WHY — false success là lỗi nguy hiểm nhất',
        body: `Agent crash thì bạn THẤY lỗi. Nhưng agent trả "Đã sửa xong!" khi file không đổi — bạn tin, deploy, và bug vẫn còn. False success = agent "nói dối" không cố ý mà hệ thống không kiểm chứng.

Reliability của agent không phải "LLM giỏi cỡ nào" — mà là "hệ thống có bắt được khi LLM sai không". Verifier là lá chắn đó.` },
      { type: 'code', heading: 'WHAT — verify bằng bằng chứng, không bằng niềm tin',
        code: { lang: 'python', source: `def verify(state: dict, task: dict, claimed: str) -> dict:
    """Đối chiếu claim của agent với THỰC TẾ — không tin lời nói."""
    checks = []

    # Bằng chứng khách quan theo loại task:
    if task.get("expect_file"):
        p = task["expect_file"]
        checks.append({"file_exists": os.path.exists(p),
                       "evidence": f"path={p} exists={os.path.exists(p)}"})
    if task.get("expect_tests_pass"):
        r = run_cmd(["pytest", task["expect_tests_pass"]])
        checks.append({"tests_pass": r.returncode == 0,
                       "evidence": r.tail(20)})          # 20 dòng cuối

    ok = all(all(c.values()) if False else c.pop("evidence") or True
             for c in checks)  # đơn giản hóa: thực tế check từng key bool
    return {"pass": all_pass(checks), "checks": checks,
            "why": None if all_pass(checks) else "chưa đạt bằng chứng"}` },
        body: 'Verifier hỏi: "điều kiện THỰC TẾ nào chứng minh task xong?" — file tồn tại? test pass? output khớp? Không phải "agent có nói xong không".' },
      { type: 'table', heading: 'Recovery theo loại lỗi',
        table: { header: ['Lỗi', 'Loại', 'Recovery'],
          rows: [
            ['Tool timeout/network', 'Transient', 'Retry với backoff, max N lần'],
            ['Tool báo file_not_found', 'Deterministic', 'Không retry — đưa error cho LLM đổi cách'],
            ['LLM trả JSON hỏng', 'Model', 'Retry với prompt nhắc schema (max 2-3)'],
            ['Verify fail (agent nói xong nhưng chưa)', 'Logic', 'Ghi "verify_failed" observation → LLM làm tiếp'],
            ['Hết budget', 'Resource', 'Dừng êm, báo "không hoàn thành trong ngân sách"'],
          ] } },
      { type: 'text', heading: 'Bounded execution — mọi thứ có giới hạn',
        body: `Một run đáng tin cậy bị "khóa" bởi nhiều giới hạn chồng nhau:
- **max_iterations**: số vòng loop.
- **max_seconds**: wall-clock tổng.
- **per-call timeout**: mỗi tool/LLM call.
- **max_retries**: mỗi loại lỗi.
- **token budget**: tổng token được đốt.

Nguyên tắc: KHÔNG có tài nguyên nào vô hạn. Một agent không giới hạn là một lỗ hổng chi phí.` },
      { type: 'callout', calloutKind: 'err', heading: 'FAILURE — agent "tin nhầm"',
        body: `- Verifier hỏi LLM "có đúng không" → LLM nói "đúng" → xác nhận vòng. Phải check bằng chứng khách quan.
- Retry mù cho lỗi deterministic (path sai) → 5 lần fail y hệt, tốn token.
- Không giới hạn nào → một run treo đốt API qua đêm.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-06: đọc trace của một agent run FAIL — tìm chỗ verifier bắt được false claim, và chỗ recovery đúng/sai.' },
    ],
    quiz: [
      { id: 'm5l6-q1', kind: 'mcq', level: 2,
        prompt: 'Vì sao false success nguy hiểm hơn crash rõ ràng?',
        options: [
          'Không nguy hiểm hơn',
          'Crash thì thấy lỗi; false success đi qua không ai biết — file không đổi mà agent báo "xong"',
          'Crash tốn tiền hơn',
          'False success dễ sửa'],
        answer: 1,
        explanation: 'Lỗi im lặng (false success) vượt qua mọi phát hiện → kết quả sai được tin là đúng.' },
      { id: 'm5l6-q2', kind: 'mcq', level: 2,
        prompt: 'Verify kết quả agent đúng cách là?',
        options: [
          'Hỏi LLM "bạn chắc chưa"',
          'Check bằng chứng khách quan: file có tồn tại/đổi không, test có pass không — không tin claim',
          'Tin nếu agent tự tin',
          'Chạy lại'],
        answer: 1,
        explanation: 'Bằng chứng độc lập với LLM (filesystem, test output) — không dùng chính nguồn có thể sai để xác nhận.' },
      { id: 'm5l6-q3', kind: 'mcq', level: 3,
        prompt: 'Tool trả "file_not_found". Recovery đúng?',
        options: [
          'Retry 5 lần',
          'Không retry — đưa error observation cho LLM đổi cách (lỗi deterministic)',
          'Crash',
          'Tạo file rỗng'],
        answer: 1,
        explanation: 'Lỗi deterministic: retry cùng args cho cùng kết quả. LLM cần thấy lỗi để đổi hướng.' },
      { id: 'm5l6-q4', kind: 'truefalse', level: 2,
        prompt: 'Bounded execution nghĩa là chỉ cần giới hạn số vòng lặp.',
        answer: false,
        explanation: 'Cần chồng giới hạn: iterations + wall-clock + per-call timeout + retries + token. Mỗi lớp bắt mode kẹt khác.' },
    ],
    labIds: ['lab-cli-06'],
    concepts: [
      { term: 'False success', definition: 'Agent báo xong khi thực tế chưa — lỗi im lặng nguy hiểm nhất.' },
      { term: 'Verification (ground truth)', definition: 'Kiểm chứng bằng chứng khách quan (file/test/output), không tin claim.' },
      { term: 'Transient vs deterministic', definition: 'Lỗi tạm retry được vs lỗi cố định cần đổi hướng.' },
      { term: 'Bounded execution', definition: 'Mọi tài nguyên có giới hạn: iterations, time, retries, tokens.' },
    ],
    projectComponentId: 'ver',
    projectConnection: 'Verifier trong harness là component này: nhận final_answer claim, check bằng chứng khách quan, trả pass/fail+kèm evidence. Đây là chỗ khiến agent "đáng tin".',
  },

  {
    id: 'm5-l7', moduleId: 'm5', index: 7, minutes: 30, hasContent: true,
    title: 'Single Agent vs Multi-Agent',
    objectives: [
      'Giải thích mô hình orchestrator + workers và khi nào nó đáng',
      'Đánh giá chi phí coordination: communication overhead, lỗi bàn giao',
      'Nhận diện khi multi-agent là over-engineering',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `"Nhiều agent" nghe như "mạnh hơn" — nhưng mỗi agent thêm vào là một nguồn ngẫu nhiên + một giao tiếp có thể gãy. Hai agent nói chuyện = hai lượt LLM + một cơ hội hiểu nhầm nhau.

Multi-agent chỉ đáng khi: task chia được thành phần độc lập, mỗi phần cần context/tools riêng, và lợi ích song song/chuyên môn thắng chi phí phối hợp.` },
      { type: 'mermaid', heading: 'WHAT — orchestrator + workers',
        mermaid: `flowchart TD
    U[User task] --> O[Orchestrator Agent]
    O -->|giao subtask A| W1[Worker: Researcher]
    O -->|giao subtask B| W2[Worker: Coder]
    W1 -->|kết quả A| O
    W2 -->|kết quả B| O
    O --> V[Verifier tổng hợp] --> R[Answer]` },
      { type: 'table', heading: 'Khi nào multi-agent ĐÁNG vs KHÔNG',
        table: { header: ['Tình huống', 'Phán quyết', 'Lý do'],
          rows: [
            ['Task đơn, một chuỗi bước', 'Single agent', 'Coordination cost > lợi ích'],
            ['Task chia được độc lập (research song song)', 'Multi có thể đáng', 'Song song hóa + context riêng'],
            ['Phần việc cần tools/context rất khác', 'Multi có thể đáng', 'Mỗi worker chuyên biệt'],
            ['"Nghe hay" nhưng task tuần tự', 'Single', 'Multi chỉ thêm lượt LLM + chỗ gãy'],
          ] } },
      { type: 'text', heading: 'Chi phí coordination — con số thật',
        body: `Mỗi lần bàn giao giữa agents: orchestrator phải MÃ HÓA subtask (mất thông tin gốc), worker chạy (nhiều LLM call), trả kết quả (mã hóa lại), orchestrator HIỂU kết quả (call nữa). Một subtask có thể tốn 5-10x token so với tự làm.

Và mỗi bàn giao là một chỗ mất-thông-tin: orchestrator nói "sửa bug" — worker không biết bug nào, file nào, đã thử gì.` },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE — multi-agent đi sai',
        body: `- Orchestrator giao subtask mơ hồ → worker làm sai hướng, trả rác.
- Workers phụ thuộc lẫn nhau nhưng chạy song song → một cái chờ cái kia, deadlock logic.
- Kết quả worker qua nhiều lớp tóm tắt → mất chi tiết quan trọng khi về orchestrator.
- Nhiều agent = nhiều nguồn nondeterminism → debug gấp bội.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab simulation: xem một orchestrator phân phối subtask — và đếm số LLM call tiêu tốn so với single agent.' },
    ],
    quiz: [
      { id: 'm5l7-q1', kind: 'mcq', level: 1,
        prompt: 'Khi nào multi-agent THỰC SỰ hợp lý?',
        options: [
          'Luôn luôn — nhiều hơn là tốt hơn',
          'Khi task chia được phần độc lập, cần context/tools riêng, và lợi ích thắng chi phí phối hợp',
          'Khi task khó',
          'Khi có nhiều GPU'],
        answer: 1,
        explanation: 'Multi-agent trả giá coordination — chỉ đáng khi song song/chuyên-môn-hóa mang lại lợi ích rõ.' },
      { id: 'm5l7-q2', kind: 'mcq', level: 2,
        prompt: 'Chi phí lớn nhất của bàn giao giữa orchestrator và worker?',
        options: [
          'CPU',
          'Mất thông tin (subtask bị nén) + nhiều LLM call để mã hóa/giải mã — có thể 5-10x token',
          'Memory',
          'Network'],
        answer: 1,
        explanation: 'Mỗi bàn giao = nén context + thêm call — vừa tốn vừa mất chi tiết quan trọng.' },
      { id: 'm5l7-q3', kind: 'truefalse', level: 2,
        prompt: 'Multi-agent luôn chính xác hơn vì nhiều "não" cùng làm.',
        answer: false,
        explanation: 'Nhiều agent = nhiều nguồn ngẫu nhiên + chỗ gãy giao tiếp. Nếu task không chia độc lập được, multi chỉ thêm rủi ro.' },
      { id: 'm5l7-q4', kind: 'mcq', level: 3,
        prompt: 'Worker A cần kết quả worker B mới làm tiếp. Thiết kế?',
        options: [
          'Chạy song song',
          'Đây là phụ thuộc tuần tự — song song hóa không giúp; một agent làm chuỗi đơn giản hơn',
          'Thêm worker C',
          'Orchestrator tự làm'],
        answer: 1,
        explanation: 'Phụ thuộc giữa workers phá lý do song song — về bản chất là một chuỗi, single agent gọn hơn.' },
    ],
    labIds: ['lab-sim-agent-run'],
    concepts: [
      { term: 'Orchestrator', definition: 'Agent điều phối: chia subtask, giao worker, tổng hợp kết quả.' },
      { term: 'Worker agent', definition: 'Agent con chuyên một phần việc, context/tools riêng.' },
      { term: 'Coordination cost', definition: 'Chi phí bàn giao: mã hóa subtask + nhiều call + mất thông tin.' },
      { term: 'Delegation', definition: 'Giao việc cho worker — chỉ đáng khi việc độc lập và chuyên biệt.' },
    ],
    projectConnection: 'Harness bạn build là SINGLE agent — đúng lựa chọn cho đa số task. Bài này dạy bạn khi nào và vì sao KHÔNG nên nhân nó ra nhiều.',
  },
];

// ── English translations ──────────────────────────────────────
import { applyEn, type LessonEn } from './i18n';

const EN: Record<string, LessonEn> = {
  'm5-l1': {
    titleEn: 'Chatbot vs Workflow vs Agent',
    objectivesEn: [
      'Distinguish chatbot, workflow, and agent by who-makes-decisions',
      'Recognize when an agent is NOT needed — a deterministic workflow is enough and cheaper',
      'Explain the trade-off: autonomy vs predictability',
    ],
    sectionEn: [
      {
        headingEn: 'WHY — the most important design question',
        bodyEn: `"Do we need an agent?" is the first question — not "which model to use". Most real problems do NOT need an agent: if a fixed 3-step pipeline solves it, an agent only adds cost, latency, and places to go wrong.

Choosing the wrong tier has a price: using an agent for deterministic work = burning money + unstable results; using a rigid workflow for judgment work = a system helpless before novel input.`,
      },
      {
        headingEn: 'WHAT — three tiers of LLM systems',
        tableEn: {
          headerEn: ['', 'Chatbot', 'Workflow', 'Agent'],
          rowsEn: [
            ['Structure', 'One-shot answer from a prompt', 'A FIXED chain of steps, LLM at some steps', 'The LLM decides the next step inside a loop'],
            ['Who decides', 'No one — just generates text', 'Your code (deterministic)', 'The LLM (each iteration)'],
            ['Tools/data', 'None, or simple RAG', 'Yes — at predefined steps', 'Yes — the model picks which to use'],
            ['Predictability', 'High', 'Very high', 'Low — emergent'],
            ['Cost/risk', 'Low', 'Medium', 'High — every iteration is money + risk'],
          ],
        },
      },
      { headingEn: 'HOW — three models on one diagram' },
      {
        headingEn: 'When EACH one is right',
        bodyEn: `- **Chatbot**: Q&A, writing/editing text, explaining — one turn, no actions.
- **Workflow**: a KNOWN process — "summarize → extract keywords → save to DB". Fixed steps, the LLM plugged in as a smart function. Fast, cheap, testable.
- **Agent**: the number of steps or their order is UNKNOWN — "find and fix the bug in this repo", "research topic X". You need to observe results to know what to do next.

Rule of thumb: if you can draw a fixed flowchart of the solution → it's a workflow, not an agent.`,
      },
      {
        headingEn: 'FAILURE — using an agent for a workflow\'s job',
        bodyEn: `The task "read file → summarize → send email" has 3 known steps. Let an agent decide: it may call the wrong tool, loop back, or forget to send the mail — and burn 10 LLM turns instead of 1 pipeline.

Conversely, a rigid workflow for "debug the repo" breaks the moment a file isn't where it assumed — an agent reads the error and changes course.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'The agent-loop simulation lab from Module 1 — run it again with fresh eyes: this is the difference between "a fixed chain of steps" and "the LLM decides each iteration".' },
    ],
    quizEn: [
      {
        promptEn: 'The CORE difference between a workflow and an agent?',
        optionsEn: [
          'Agents use bigger models',
          'Workflow: code decides the steps; Agent: the LLM decides the next step each iteration',
          'Agents have more tools',
          'Workflows do not use LLMs'],
        explanationEn: 'Defined by "who controls the control flow": code (workflow) or the model (agent).',
      },
      {
        promptEn: 'Task: "extract the date from an email and save to calendar". Does it need an agent?',
        optionsEn: [
          'Yes — it uses AI',
          'No — the process is known in advance; a 2-step workflow is enough, cheaper and more predictable',
          'Yes because it has 2 steps',
          'It cannot be done'],
        explanationEn: 'If you can draw a fixed flowchart = workflow. An agent is only worth it when step count/order is unknown.',
      },
      {
        promptEn: 'An agent is always better than a workflow because it is "smarter".',
        explanationEn: 'An agent pays in cost, latency, and unpredictability. A fixed workflow wins when the process is known.',
      },
      {
        promptEn: 'The sign a problem REALLY needs an agent?',
        optionsEn: [
          'Many files involved',
          'Step count/order is unknown in advance — you must observe results to decide next',
          'The user wants AI',
          'The task is complex'],
        explanationEn: 'The deciding criterion: emergent control flow (cannot be predetermined) → agent; otherwise workflow.',
      },
    ],
    conceptEn: [
      { definitionEn: 'A fixed chain of steps decided by code — the LLM acts as a function inside it.' },
      { definitionEn: 'A system where the LLM picks the next step in a loop based on observations.' },
      { definitionEn: 'The action order emerges at runtime, not written in advance — the definition of an agent.' },
    ],
    projectConnectionEn: 'Your harness is an Agent by the true definition — the LLM picks a tool each iteration. But this lesson teaches you when NOT to use one — a more important engineering skill than building.',
  },

  'm5-l2': {
    titleEn: 'Agent Loop & Orchestration',
    objectivesEn: [
      'Explain the full lifecycle: observe → decide → act → observe',
      'List every stop condition: final_answer, budget, timeout, no-progress',
      'The role of the orchestrator — the coordinator that is not "smart"',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `The Agent Loop is the heart of the harness — and it is ORDINARY code: a while loop, a switch, a budget counter. The "intelligence" lives in the LLM; the "engineering" lives in making that loop safe, bounded, and auditable.

Orchestration = the coordination around the loop: who supplies the task, who supplies the budget, who receives the result, who handles it when the loop fails.`,
      },
      { headingEn: 'WHAT — the lifecycle of one iteration' },
      {
        headingEn: 'HOW — the four stop conditions',
        bodyEn: `1. **final_answer** — the MAIN stop condition: the model declares done (but must be verified!).
2. **max_iterations** — the budget: out of turns → stop, report "did not finish within budget".
3. **timeout/wall-clock** — a total time limit, catching even slow individual calls.
4. **no-progress** — N consecutive iterations with no useful observation/successful tool → it's spinning, cut early.

A "safe" loop has ALL FOUR — each catches a different stuck mode.`,
      },
      { headingEn: 'The orchestrator wrapping the loop', bodyEn: 'The orchestrator is a "non-intelligent manager": it doesn\'t decide what to do (the LLM does) — it only grants budget, calls the right things, logs, and forces stops when needed.' },
      {
        headingEn: 'FAILURE — the loop\'s stuck modes',
        bodyEn: `- **Infinite loop**: the LLM never returns final_answer → only max_iterations saves you.
- **Fast-fail loop**: tool fails → LLM retries identically → fails → ... no-progress catches this.
- **Verify-bypass**: the model says "done" → you believe it → the result doesn't exist. Always verify with evidence.
- **Silent stop**: the loop stops without recording why → impossible to debug.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Simulation lab: step through an agent run one step at a time and watch the state machine transition — see budget and stop conditions working firsthand.' },
    ],
    quizEn: [
      {
        promptEn: 'In an agent loop, where does the "smart" part live?',
        optionsEn: [
          'The while loop',
          'The LLM deciding the action each iteration — the loop only coordinates, enforces budget, logs',
          'The executor',
          'The tool registry'],
        explanationEn: 'The loop is ordinary code; the intelligence is the LLM\'s decision each iteration. This distinction helps you debug in the right place.',
      },
      {
        promptEn: 'Why must a final_answer be verified before being believed?',
        optionsEn: [
          'No need',
          'The LLM can declare done when it isn\'t — verify with objective evidence (file? tests pass?) before accepting',
          'To slow things down',
          'The API requires it'],
        explanationEn: 'What the model says ≠ truth. The verifier is the shield against "false success" — an agent\'s most dangerous failure.',
      },
      {
        promptEn: 'The agent calls the same tool, failing 3 times in a row with unchanged args. Which stop condition catches it?',
        optionsEn: [
          'max_iterations (eventually)',
          'no-progress detection — stops EARLY instead of waiting out the budget',
          'None of them',
          'final_answer'],
        explanationEn: 'No-progress = detecting "spinning without advancing" and cutting early — saves budget.',
      },
      {
        promptEn: 'A safe loop only needs max_iterations.',
        explanationEn: 'You need multiple layers: max_iterations + wall-clock timeout + no-progress + verify. Each layer catches a different stuck mode.',
      },
      {
        promptEn: 'Should the orchestrator contain logic that "decides which tool to use"?',
        optionsEn: [
          'Yes — it orchestrates',
          'No — deciding is the LLM\'s job; the orchestrator only grants budget, calls the right things, forces stops, logs',
          'Only for hard tasks',
          'Depends'],
        explanationEn: 'Separate "coordination" (orchestrator, deterministic) from "deciding" (LLM) — each part is testable.',
      },
    ],
    conceptEn: [
      { definitionEn: 'The rhythm of one iteration: read state → LLM picks → execute → record observation.' },
      { definitionEn: 'Stop conditions: final_answer, budget, timeout, no-progress — you need the full set.' },
      { definitionEn: 'The deterministic coordination layer: grants budget, forces stops, logs — never decides.' },
      { definitionEn: 'Detecting N iterations without progress → cut early instead of draining the budget.' },
    ],
    projectConnectionEn: 'The Agent Loop in the Project Workspace is exactly this code: observe-decide-act, 4 stop conditions, verify before trusting final_answer. You will implement it in milestone ms5.',
  },

  'm5-l3': {
    titleEn: 'Task Analysis & Planning',
    objectivesEn: [
      'Decompose a vague task into verifiable subtasks',
      'Represent a plan as data (not free text)',
      'Recognize planning failures: too vague, wrong order, unverifiable',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `"Fix the bug" is not a task — it's a vague request. A good agent isn't the "smartest" one, it's the one that turns a vague request into **a sequence of specific, ordered, verifiable subtasks**.

A plan = a map. No plan = the agent gropes step by step, gets lost, doesn't know when it's done. A bad plan = a wrong map — worse, because it gives a false sense of progress.`,
      },
      {
        headingEn: 'WHAT',
        bodyEn: `- **Task understanding**: extract from input — goal, constraints, available data, the "done" criteria.
- **Decomposition**: split the task into subtasks small enough for one tool_call each.
- **Structured plan**: the plan is DATA — a list of steps {id, action, done, result} — not a paragraph.
- **Ordering**: subtasks have dependencies — "read the file" before "edit the file".
- **Replanning**: when reality breaks the plan (file doesn't exist) → fix the plan, don't kill the run.`,
      },
      { headingEn: 'HOW — a plan is data, not prose', bodyEn: 'Plan-as-data enables: marking done, tracking progress, putting it in state, letting the verifier read it. The last step should always be VERIFY — "run tests to prove the fix works".' },
      {
        headingEn: 'Planning failure modes',
        tableEn: {
          headerEn: ['Failure', 'Sign', 'Fix'],
          rowsEn: [
            ['Plan too vague', '"understand the code then fix" — cannot map to a tool_call', 'Each step must bind to 1 tool + concrete args'],
            ['Wrong order/dependencies', 'editing the file before reading it', 'Order by dependency: read→understand→edit→test'],
            ['No verification', 'no "run tests/check result" step', 'The last step is always objective verification'],
            ['Rigid plan, no replanning', 'step 1 fails → the whole run dies', 'Replan when reality differs from assumptions'],
          ],
        },
      },
      {
        headingEn: 'FAILURE — a pretty plan but a different reality',
        bodyEn: `The plan assumes the file exists; step 1 returns "not found". A rigid agent still does step 2 against a missing file → every later step is garbage.

Fix: each step carries an "expectation" (the file must exist after this step); if the expectation breaks → replan (change the plan), don't march on blind.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab CLI-05: read planner.py in the harness repo — see how a plan is represented and updated in real code.' },
    ],
    quizEn: [
      {
        promptEn: 'Why should a plan be data (a structured list of steps) rather than a paragraph?',
        optionsEn: [
          'It looks nicer',
          'It can be marked done, progress-tracked, stored in state, read by the verifier and the LLM — free text cannot',
          'It is faster',
          'The LLM likes JSON'],
        explanationEn: 'Plan-as-data = the plan is state, manipulable by code. Plan-as-prose = only a human reader understands it.',
      },
      {
        promptEn: 'The last step of a good plan is usually?',
        optionsEn: [
          'Report done',
          'VERIFY — run tests / check objective evidence that the goal was met',
          'Save the file',
          'Call the LLM again'],
        explanationEn: 'A plan without a verification step = "finished but unknown if right" — false success.',
      },
      {
        promptEn: 'Step 1 assumes a file exists but it doesn\'t. The agent should?',
        optionsEn: [
          'Continue the plan',
          'Abort the run',
          'Replan — when reality differs from assumptions, fix the plan (change path, create file, ask back), don\'t march on blind',
          'Skip step 1'],
        explanationEn: 'A plan is a hypothesis — when reality breaks it, adjust. Continuing blindly = working on wrong assumptions.',
      },
      {
        promptEn: 'A good subtask is one that maps 1-1 onto a tool_call.',
        explanationEn: 'If a subtask is too vague to reduce to one concrete action → it needs to be split further.',
      },
    ],
    conceptEn: [
      { definitionEn: 'Splitting a vague task into subtasks small enough to map to tool_calls.' },
      { definitionEn: 'The plan is a data structure in state — not free text.' },
      { definitionEn: 'Fixing the plan when reality differs from assumptions — instead of aborting or marching blind.' },
      { definitionEn: 'The condition each step must satisfy — breaking it signals a replan.' },
    ],
    projectConnectionEn: 'The harness\'s Planner produces plan-as-data at run start, marks done each step, and replans when an observation breaks an expectation — living right inside the Agent Loop.',
  },

  'm5-l4': {
    titleEn: 'Tool Registry & Tool Execution',
    objectivesEn: [
      'Design tool schemas: name, description, params — enough for the LLM to choose correctly',
      'Separate the Registry (lookup) from the Executor (execution + error catching)',
      'Validate a tool_call before running: does the tool exist? are args valid?',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `Tools are how the agent "touches the world". A badly designed tool — vague name, wrong description, unclear args — makes the LLM pick wrong or call wrong args repeatedly. A good tool = the LLM guesses correct usage just from reading the schema.

Two separate responsibilities often get mixed: **Registry** = "which tools exist, with what schemas" (data); **Executor** = "run a tool_call safely" (behavior).`,
      },
      { headingEn: 'WHAT — a tool schema descriptive enough for the LLM to choose', bodyEn: 'A schema has 2 audiences: the LLM (reads the description to pick + fill args) and the executor (reads params to validate). Write descriptions like instructions for a colleague who sees only the description, never the code.' },
      { headingEn: 'HOW — Registry looks up, Executor executes', bodyEn: 'The Registry knows nothing about running tools; the Executor knows nothing about specific tools — it only needs the contract {tool,args}→{ok,result|error}. Separated = test the executor with a fake registry, add tools without touching the executor.' },
      {
        headingEn: 'Validation before execution',
        bodyEn: `Three questions BEFORE running a tool_call:
1. Is the tool in the registry? (LLM hallucinated a name → error observation)
2. Are all required params present? (missing → error naming what's missing)
3. Are args the right types? (path must be a string, not an int)

Only then call fn. Every violation → an error observation with detail — the LLM self-corrects next iteration, no crash.`,
      },
      {
        headingEn: 'FAILURE',
        bodyEn: `- Vague tool descriptions ("handle files") → the LLM confuses read_file with edit_file.
- No args validation → a tool receives path=null → an exception deep in the code, hard to understand.
- The Executor calls functions directly without the registry → can't add tools dynamically, no centralized logging.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab CLI-05: find registry.py and executor.py in the repo, read the contract between them. The m5-l4 Python lab has you code an executor with all 3 validation layers.' },
    ],
    quizEn: [
      {
        promptEn: 'Who does a tool schema serve?',
        optionsEn: [
          'Only people reading code',
          'The LLM (picks the tool + fills args from the description) AND the executor (validates params)',
          'Only the LLM',
          'Only the executor'],
        explanationEn: 'Two audiences: the model reads the description to decide; the executor reads params to check.',
      },
      {
        promptEn: 'Why separate the Registry from the Executor?',
        optionsEn: [
          'More files',
          'Registry = data (which tools/what schemas), Executor = behavior (running safely) — testable apart, adding tools doesn\'t touch the executor',
          'Faster',
          'Mandatory'],
        explanationEn: 'Separation of concerns: lookup vs execution. The executor only needs the contract, not the specific tools.',
      },
      {
        promptEn: 'A tool_call is missing required param "path". Executor?',
        optionsEn: [
          'Run with None',
          'Return an error observation {"error":"missing_arg: path"} before calling fn — fail fast, clearly, the LLM self-corrects',
          'Guess the path',
          'Crash'],
        explanationEn: 'Validate before execute: missing_arg → a specific error → the LLM fills it in next iteration.',
      },
      {
        promptEn: 'Writing tool descriptions like docstrings for human readers is enough.',
        explanationEn: 'A description is a prompt for the MODEL — it must say clearly "when to use this tool, when not to" so the LLM picks correctly.',
      },
    ],
    conceptEn: [
      { definitionEn: 'A tool specification: name/description/params — enough for the LLM to choose and the executor to validate.' },
      { definitionEn: 'Looks up tools by name + holds schemas — data, not behavior.' },
      { definitionEn: 'Executes a tool_call safely: validate → call → wrap the result/error.' },
      { definitionEn: 'Check existence + args sufficiency/type BEFORE running — fail fast and clear.' },
    ],
    projectConnectionEn: 'Registry + Executor are two components in your harness: the Registry holds tool schemas for the LLM, the Executor validates then runs — the contract {tool,args}→observation.',
  },

  'm5-l5': {
    titleEn: 'State, Memory & Context Management',
    objectivesEn: [
      'Distinguish execution state, short-term memory, and long-term memory',
      'Build a context window: choose what goes into the prompt each iteration',
      'Handle context limits: trim, summarize, externalize',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `The LLM has no memory — every call is a fresh "forget everything". The agent's memory lives entirely in what YOU put into the messages each call. This is context management — the most important and least understood piece of engineering.

Too little → the agent "loses memory", repeats itself, re-asks. Too much → context window overflows, tokens burn, and the model "drowns" in noise.`,
      },
      {
        headingEn: 'WHAT — three layers of "memory"',
        tableEn: {
          headerEn: ['Layer', 'What it is', 'Lives how long', 'Example in the harness'],
          rowsEn: [
            ['Execution state', 'Current run data: task, plan, i, observations', 'One run', 'The state dict you\'ve seen'],
            ['Short-term / working memory', 'The context put into the prompt each call — a subset of state', 'One call', 'The N most recent observations'],
            ['Long-term memory', 'Knowledge across runs — notes files, vector stores', 'Many runs', 'A lessons.md the agent writes itself'],
          ],
        },
      },
      { headingEn: 'HOW — building the context window each iteration', bodyEn: 'Three context levers: (1) send the most-recent instead of everything, (2) summarize the old part, (3) compact long observations (log → head+tail). Preserve the budget without losing decision-critical info.' },
      {
        headingEn: 'When context hits the ceiling',
        bodyEn: `Strategies in priority order:
1. **Compact** — compress each observation (head/tail instead of full).
2. **Window** — keep only the K most recent observations + summarize the old.
3. **Externalize** — write long results to a file; keep only path + summary in context. "Content is in out.txt" instead of pasting 10KB.
4. **Selective forgetting** — a failed observation that's been overcome can be dropped entirely.`,
      },
      {
        headingEn: 'FAILURE',
        bodyEn: `- Dumping a 10,000-line log file into the prompt → context overflow, the model loses the system prompt → erratic behavior.
- Summarizing away DECISION-CRITICAL details (which path was edited, which command ran) → the agent repeats old work.
- Empty state between two calls → the agent "forgets" what it was doing → re-asks the task.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Python lab: write build_messages that trims+compacts observations to fit the token budget — real context management skill.' },
    ],
    quizEn: [
      {
        promptEn: 'What is the "memory" of an LLM agent, really?',
        optionsEn: [
          'The LLM remembers between calls',
          'The messages you put into each call — the LLM is stateless; memory is the context you build',
          'The model\'s database',
          'The server\'s RAM'],
        explanationEn: 'Each call is independent — "remembering" = you re-feeding history/observations into the prompt.',
      },
      {
        promptEn: 'A tool returns an 8,000-line log. The right way into context?',
        optionsEn: [
          'Send it all',
          'Compact: head + tail + line count (e.g. first 20 lines, last 20, "…7960 lines…")',
          'Drop it entirely',
          'Upload the file to the LLM'],
        explanationEn: 'Compacting keeps decision-critical info (errors are usually at the log\'s tail) without burning context.',
      },
      {
        promptEn: 'Which strategy is NOT reasonable when context is nearly full?',
        optionsEn: [
          'Keep the K most recent observations',
          'Summarize the older part',
          'Write long results to a file, keep only the path',
          'Send the whole history — the model copes'],
        explanationEn: 'Sending everything = overflowing the window → a failed call or a lost system prompt. You must actively manage the budget.',
      },
      {
        promptEn: 'Summarizing old history is always safe — as long as it\'s shorter.',
        explanationEn: 'Summaries lose decision details (which path was edited, which command ran) → the agent may repeat work. Keep "what was decided".',
      },
    ],
    conceptEn: [
      { definitionEn: 'The token budget of a call — must be built selectively, not dumped wholesale.' },
      { definitionEn: 'The subset of state put into the prompt each call — different from all of state.' },
      { definitionEn: 'Compressing observations/history keeping decision-critical info, dropping noise.' },
      { definitionEn: 'Large results go to a file; context keeps only a pointer (path + summary).' },
    ],
    projectConnectionEn: 'The Context Builder in the harness is this build_messages function — selecting system + task + plan + the K most recent compacted observations. This is where "memory" really lives.',
  },

  'm5-l6': {
    titleEn: 'Verification, Reliability & Recovery',
    objectivesEn: [
      'Distinguish "the agent says it\'s done" from "the work is actually done" — and verify with evidence',
      'Design retry/recovery by error type (transient vs deterministic)',
      'Keep execution bounded: everything has a limit',
    ],
    sectionEn: [
      {
        headingEn: 'WHY — false success is the most dangerous error',
        bodyEn: `When an agent crashes you SEE the error. But an agent answering "Fixed!" when the file never changed — you believe it, deploy, and the bug lives on. False success = the agent "lies" unintentionally while the system doesn't check.

An agent's reliability isn't "how good is the LLM" — it's "does the system catch it when the LLM is wrong". The Verifier is that shield.`,
      },
      { headingEn: 'WHAT — verify with evidence, not faith', bodyEn: 'The verifier asks: "which REAL-WORLD conditions prove the task done?" — does the file exist? do tests pass? does output match? Not "did the agent say it\'s done".' },
      {
        headingEn: 'Recovery by error type',
        tableEn: {
          headerEn: ['Error', 'Type', 'Recovery'],
          rowsEn: [
            ['Tool timeout/network', 'Transient', 'Retry with backoff, max N times'],
            ['Tool reports file_not_found', 'Deterministic', 'No retry — hand the error to the LLM to change approach'],
            ['LLM returns broken JSON', 'Model', 'Retry with a schema-reminding prompt (max 2-3)'],
            ['Verify fails (agent says done but isn\'t)', 'Logic', 'Record a "verify_failed" observation → LLM keeps working'],
            ['Out of budget', 'Resource', 'Stop gracefully, report "did not finish within budget"'],
          ],
        },
      },
      {
        headingEn: 'Bounded execution — everything has a limit',
        bodyEn: `A trustworthy run is "locked" by stacked limits:
- **max_iterations**: loop count.
- **max_seconds**: total wall-clock.
- **per-call timeout**: each tool/LLM call.
- **max_retries**: per error type.
- **token budget**: total tokens burned.

The principle: NO resource is infinite. An unbounded agent is a cost hole.`,
      },
      {
        headingEn: 'FAILURE — the agent "mis-believes"',
        bodyEn: `- The verifier asks the LLM "is it right?" → LLM says "yes" → circular confirmation. Must check objective evidence.
- Blindly retrying a deterministic error (wrong path) → 5 identical failures, tokens burned.
- No limits at all → one hung run burning API overnight.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab CLI-06: read a FAILED agent run\'s trace — find where the verifier caught a false claim, and where recovery was right/wrong.' },
    ],
    quizEn: [
      {
        promptEn: 'Why is false success more dangerous than an obvious crash?',
        optionsEn: [
          'It isn\'t',
          'A crash shows the error; false success slips past unnoticed — the file never changed yet the agent reported "done"',
          'Crashes cost more',
          'False success is easy to fix'],
        explanationEn: 'A silent error (false success) passes every detection → a wrong result gets believed as right.',
      },
      {
        promptEn: 'The correct way to verify an agent\'s result?',
        optionsEn: [
          'Ask the LLM "are you sure?"',
          'Check objective evidence: does the file exist/change, do tests pass — don\'t trust the claim',
          'Trust it if the agent sounds confident',
          'Run it again'],
        explanationEn: 'Evidence independent of the LLM (filesystem, test output) — never use the possibly-wrong source to confirm itself.',
      },
      {
        promptEn: 'A tool returns "file_not_found". Correct recovery?',
        optionsEn: [
          'Retry 5 times',
          'No retry — hand an error observation to the LLM to change approach (deterministic error)',
          'Crash',
          'Create an empty file'],
        explanationEn: 'Deterministic error: retrying identical args gives identical results. The LLM must see the error to change course.',
      },
      {
        promptEn: 'Bounded execution means only limiting the loop count.',
        explanationEn: 'You need stacked limits: iterations + wall-clock + per-call timeout + retries + tokens. Each catches a different stuck mode.',
      },
    ],
    conceptEn: [
      { definitionEn: 'The agent reports done when it isn\'t — the most dangerous silent error.' },
      { termEn: 'Verification (ground truth)', definitionEn: 'Checking objective evidence (file/test/output), not trusting claims.' },
      { definitionEn: 'Temporary errors are retryable; fixed errors require changing approach.' },
      { definitionEn: 'Every resource has a limit: iterations, time, retries, tokens.' },
    ],
    projectConnectionEn: 'The Verifier in the harness is this component: takes a final_answer claim, checks objective evidence, returns pass/fail + evidence. This is what makes the agent "trustworthy".',
  },

  'm5-l7': {
    titleEn: 'Single Agent vs Multi-Agent',
    objectivesEn: [
      'Explain the orchestrator + workers model and when it\'s worth it',
      'Evaluate coordination cost: communication overhead, handoff errors',
      'Recognize when multi-agent is over-engineering',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `"Multiple agents" sounds like "more powerful" — but each added agent is another source of randomness + another communication channel that can break. Two agents talking = two LLM turns + one chance to misunderstand each other.

Multi-agent is only worth it when: the task splits into independent parts, each part needs its own context/tools, and the benefit of parallelism/specialization beats coordination cost.`,
      },
      { headingEn: 'WHAT — orchestrator + workers' },
      {
        headingEn: 'When multi-agent IS vs ISN\'T worth it',
        tableEn: {
          headerEn: ['Situation', 'Verdict', 'Reason'],
          rowsEn: [
            ['Simple task, one chain of steps', 'Single agent', 'Coordination cost > benefit'],
            ['Task splits independently (parallel research)', 'Multi may be worth it', 'Parallelism + separate contexts'],
            ['Parts need very different tools/contexts', 'Multi may be worth it', 'Each worker specialized'],
            ['"Sounds cool" but the task is sequential', 'Single', 'Multi only adds LLM turns + break points'],
          ],
        },
      },
      {
        headingEn: 'Coordination cost — the real numbers',
        bodyEn: `Each handoff between agents: the orchestrator must ENCODE the subtask (losing original info), the worker runs (many LLM calls), returns a result (re-encoded), the orchestrator UNDERSTANDS the result (another call). One subtask can cost 5-10x the tokens of doing it yourself.

And every handoff is an information-loss point: the orchestrator says "fix the bug" — the worker doesn't know which bug, which file, what's been tried.`,
      },
      {
        headingEn: 'FAILURE — multi-agent gone wrong',
        bodyEn: `- The orchestrator hands off a vague subtask → the worker goes the wrong direction, returns garbage.
- Workers depend on each other but run in parallel → one waits for the other, logical deadlock.
- Worker results pass through summary layers → critical details are lost returning to the orchestrator.
- More agents = more nondeterminism sources → debugging multiplies.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Simulation lab: watch an orchestrator distribute subtasks — and count the LLM calls burned vs a single agent.' },
    ],
    quizEn: [
      {
        promptEn: 'When is multi-agent REALLY justified?',
        optionsEn: [
          'Always — more is better',
          'When the task splits into independent parts needing separate contexts/tools, and the benefit beats coordination cost',
          'When the task is hard',
          'When you have many GPUs'],
        explanationEn: 'Multi-agent pays coordination cost — only worth it when parallelism/specialization gives clear benefit.',
      },
      {
        promptEn: 'The biggest cost of a handoff between orchestrator and worker?',
        optionsEn: [
          'CPU',
          'Information loss (subtask gets compressed) + extra LLM calls to encode/decode — potentially 5-10x tokens',
          'Memory',
          'Network'],
        explanationEn: 'Every handoff = context compression + extra calls — both costly and lossy of critical detail.',
      },
      {
        promptEn: 'Multi-agent is always more accurate because multiple "brains" work together.',
        explanationEn: 'More agents = more randomness sources + communication break points. If the task can\'t be split independently, multi only adds risk.',
      },
      {
        promptEn: 'Worker A needs worker B\'s result to proceed. Design?',
        optionsEn: [
          'Run them in parallel',
          'This is a sequential dependency — parallelizing doesn\'t help; one agent doing the chain is simpler',
          'Add worker C',
          'The orchestrator does it itself'],
        explanationEn: 'Inter-worker dependencies break the reason for parallelism — it\'s inherently a chain; a single agent is cleaner.',
      },
    ],
    conceptEn: [
      { definitionEn: 'The coordinating agent: splits subtasks, delegates to workers, aggregates results.' },
      { definitionEn: 'A sub-agent specialized for one job, with its own context/tools.' },
      { definitionEn: 'Handoff cost: encoding subtasks + extra calls + information loss.' },
      { definitionEn: 'Handing work to a worker — only worth it when the work is independent and specialized.' },
    ],
    projectConnectionEn: 'The harness you build is a SINGLE agent — the right choice for most tasks. This lesson teaches you when and why NOT to multiply it.',
  },
};

applyEn(m5Lessons, EN);
