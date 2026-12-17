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
