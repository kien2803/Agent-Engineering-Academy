import type { Lesson } from './types';

// Module 7 — Testing, Debugging & Evaluation (authored, Vietnamese).

export const m7Lessons: Lesson[] = [
  {
    id: 'm7-l1', moduleId: 'm7', index: 1, minutes: 35, hasContent: true,
    title: 'Software Testing Fundamentals',
    objectives: [
      'Phân biệt unit / integration / end-to-end test và khi nào dùng cái nào',
      'Viết test case có assertion rõ ràng: arrange → act → assert',
      'Dùng mock để test phần có side effect mà không gọi thật',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Test không phải "việc phụ viết sau" — test là cách bạn BIẾT code đúng. Không test, mỗi lần sửa là một canh bạc: "chắc vẫn chạy". Có test, refactor là an toàn: đổi xong, chạy test, xanh = tự tin.

Với agent: bạn KHÔNG test LLM (nó ngẫu nhiên) — bạn test phần code quanh nó: parse_decision, execute_tool, verify. Mock LLM để test loop deterministic.` },
      { type: 'table', heading: 'WHAT — ba tầng test (test pyramid)',
        table: { header: ['Tầng', 'Test gì', 'Đặc điểm', 'Ví dụ harness'],
          rows: [
            ['Unit', 'Một function/class riêng lẻ', 'Nhanh, nhiều, ở đáy', 'parse_decision trả đúng decision'],
            ['Integration', 'Vài component ghép lại', 'Vừa', 'loop + executor + registry giả'],
            ['End-to-end', 'Cả hệ thống, use-case thật', 'Chậm, ít, ở đỉnh', 'chạy một task hoàn chỉnh'],
          ] } },
      { type: 'code', heading: 'HOW — arrange / act / assert',
        code: { lang: 'python', source: `def test_execute_unknown_tool():
    # ARRANGE: chuẩn bị
    reg = Registry()                          # registry rỗng
    ex = Executor(reg)
    call = {"tool": "fly_to_moon", "args": {}}

    # ACT: chạy cái cần test
    result = ex.run(call)

    # ASSERT: kỳ vọng rõ ràng — không phải "không crash"
    assert result["ok"] == False
    assert result["error"] == "unknown_tool"
    assert "fly_to_moon" in str(result.get("got", ""))

# Mock — thay LLM thật bằng bản giả deterministic:
def test_loop_uses_final_answer():
    fake_llm = lambda state: {"type": "final_answer", "text": "done"}  # mock
    out = run_agent("t", llm=fake_llm)
    assert out == "done"                     # test loop KHÔNG cần gọi API` },
        body: 'Test tốt: độc lập (không phụ thuộc test khác), deterministic (chạy 100 lần cùng kết quả), và có ASSERT cụ thể — không chỉ "chạy xong". Mock LLM biến loop-test từ "đắt + không đoán được" thành "nhanh + deterministic".' },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE — test tệ tệ hơn không test',
        body: `- Test không assert gì → "pass" vô nghĩa, cho cảm giác an toàn giả.
- Test phụ thuộc thứ tự chạy → test B fail vì test A để lại state.
- Test gọi API thật → chậm, tốn tiền, fail khi mạng chập — đây là chỗ mock tồn tại.
- Test implementation (đụng biến trong) thay vì behavior → refactor vỡ test dù code đúng.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab Python: viết unit test cho một tool executor — arrange registry giả, act tool_call, assert observation đúng.' },
    ],
    quiz: [
      { id: 'm7l1-q1', kind: 'mcq', level: 1,
        prompt: 'Unit test khác end-to-end test ở đâu?',
        options: [
          'Không khác',
          'Unit = test một function riêng lẻ (nhanh, nhiều); E2E = test cả hệ thống use-case thật (chậm, ít)',
          'Unit cho backend',
          'E2E nhanh hơn'],
        answer: 1,
        explanation: 'Pyramid: nhiều unit nhanh ở đáy, ít E2E chậm ở đỉnh.' },
      { id: 'm7l1-q2', kind: 'mcq', level: 2,
        prompt: 'Vì sao mock LLM khi test agent loop?',
        options: [
          'Để test model',
          'LLM thật đắt + ngẫu nhiên; mock deterministic cho phép test LOGIC loop (điều kiện dừng, ghi observation) nhanh và lặp lại được',
          'Mock chính xác hơn LLM',
          'Không cần mock'],
        answer: 1,
        explanation: 'Bạn test PHẦN CODE (loop, executor) không phải model. Mock thay LLM = test deterministic.' },
      { id: 'm7l1-q3', kind: 'mcq', level: 2,
        prompt: 'Cấu trúc arrange-act-assert là gì?',
        options: [
          'Ba loại test',
          'Chuẩn bị dữ liệu → chạy hành vi → kiểm tra kết quả kỳ vọng — khung của mọi test case',
          'Ba file',
          'Chỉ cho unit test'],
        answer: 1,
        explanation: 'AAA = pattern viết test: setup riêng, hành động riêng, kiểm chứng riêng — dễ đọc, dễ debug.' },
      { id: 'm7l1-q4', kind: 'truefalse', level: 2,
        prompt: 'Test không có assert nhưng không crash vẫn là test tốt.',
        answer: false,
        explanation: 'Không assert = chỉ kiểm tra "không nổ" — không kiểm chứng đúng-sai. Test phải kỳ vọng cụ thể.' },
    ],
    labIds: ['lab-py-test-tool'],
    concepts: [
      { term: 'Test pyramid', definition: 'Nhiều unit (nhanh) → ít integration → rất ít E2E (chậm) ở đỉnh.' },
      { term: 'Arrange-Act-Assert', definition: 'Khung test: setup → hành động → kiểm chứng.' },
      { term: 'Mock', definition: 'Bản giả deterministic của dependency đắt/ngẫu nhiên (LLM, API, time).' },
      { term: 'Assertion', definition: 'Kỳ vọng cụ thể về kết quả — lõi của một test case.' },
    ],
    projectComponentId: 'ver',
    projectConnection: 'Test suite của harness: unit cho parser/executor/verifier, integration cho loop với LLM mock, E2E cho một task mẫu — milestone ms7.',
  },

  {
    id: 'm7-l2', moduleId: 'm7', index: 2, minutes: 40, hasContent: true,
    title: 'Debugging & Root Cause Analysis',
    objectives: [
      'Áp dụng quy trình debug: reproduce → isolate → hypothesize → verify → fix',
      'Đọc stack trace: tìm chỗ NỔ vs chỗ SINH lỗi',
      'Phân biệt fix triệu chứng vs fix root cause',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Debug là kỹ năng tách kỹ sư khỏi người-vá-víu. Người mới debug bằng cách "đổi thử đổi thử" — kỹ sư debug bằng quy trình: tái hiện, thu hẹp, đặt giả thuyết, kiểm chứng, sửa, xác nhận.

Với agent hệ thống có LLM (ngẫu nhiên) + tools (side effect) + state — debug càng phải có phương pháp, không thể "đoán mò".` },
      { type: 'text', heading: 'WHAT — quy trình 6 bước',
        body: `1. **Reproduce** — làm lỗi xảy ra lại, lặp lại được. Không reproduce được = chưa hiểu điều kiện gây.
2. **Read evidence** — stack trace, log, error message. Đọc TỪ DƯỚI LÊN (chỗ nổ → chỗ sinh).
3. **Isolate** — thu hẹp: bỏ bớt thành phần đến khi còn đoạn nhỏ nhất gây lỗi.
4. **Hypothesize** — "nếu X thì Y" — giả thuyết có thể KIỂM CHỨNG, không phải "chắc là bug".
5. **Verify** — thí nghiệm xác nhận/phủ định giả thuyết.
6. **Fix + confirm** — sửa, chạy lại reproduce case, thêm test chống tái phát.` },
      { type: 'code', heading: 'HOW — đọc stack trace',
        code: { lang: 'text', source: `Traceback (most recent call last):
  File "loop.py", line 45, in run_agent          <- nơi bạn GỌI (context)
    obs = executor.run(decision["tool"], args)
  File "executor.py", line 12, in run            <- tầng giữa
    return {"ok": True, "result": entry["fn"](**args)}
  File "tools/fs.py", line 8, in read_file       <- nơi SINH lỗi
    with open(path) as f:
FileNotFoundError: [Errno 2] No such file: 'a.txt'  <- NỔ ở đây

# Đọc TỪ DƯỚI LÊN: lỗi nổ ở open() — nhưng ROOT CAUSE có thể ở
# chỗ khác: ai truyền path='a.txt' sai? → đi ngược lên trace.` },
        body: 'Chỗ NỔ (dòng cuối) ≠ chỗ SINH lỗi. File không tồn tại có thể do: path truyền sai ở LLM, path join sai ở executor, hay file thật sự không có. Trace chỉ cho bạn ĐIỂM BẮT ĐẦU điều tra.' },
      { type: 'text', heading: 'Root cause vs triệu chứng',
        body: `Triệu chứng: "agent trả rỗng". Root cause: "LLM trả JSON hỏng → parser trả error → loop coi là done".

Vá triệu chứng: "nếu output rỗng thì trả 'lỗi'" — giấu vấn đề. Chữa gốc: "parser phải distinguish JSON hỏng vs final_answer" — hệ thống khỏe hơn.

Quy tắc "5 Whys": hỏi "tại sao" liên tục đến khi ra nguyên nhân có thể hành động — dừng ở triệu chứng = sẽ tái phát.` },
      { type: 'callout', calloutKind: 'err', heading: 'FAILURE — anti-patterns debug',
        body: `- "Đổi lung tung đến khi chạy" — không hiểu gì, lỗi sẽ quay lại.
- Nhìn stack trace chỉ đọc dòng cuối → fix chỗ nổ thay vì chỗ sinh.
- Debug bằng print rải rác không xóa → log rác.
- "Chạy lại xem có hết không" — lỗi ngẫu nhiên không tự biến.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Hai lab: CLI-06 đọc trace + config để tìm root cause path sai; debug lab "wrong file" tập kỹ năng isolate.' },
    ],
    quiz: [
      { id: 'm7l2-q1', kind: 'mcq', level: 1,
        prompt: 'Bước đầu tiên khi debug một lỗi?',
        options: [
          'Sửa ngay',
          'Reproduce — làm lỗi xảy ra lại được, để biết điều kiện gây và để verify fix sau',
          'Xóa code',
          'Hỏi người khác'],
        answer: 1,
        explanation: 'Không reproduce = không biết điều kiện gây lỗi và không cách nào biết fix đã đúng.' },
      { id: 'm7l2-q2', kind: 'mcq', level: 2,
        prompt: 'Stack trace nên đọc như thế nào?',
        options: [
          'Từ trên xuống',
          'Từ dưới lên — chỗ NỔ ở cuối, đi ngược lên để tìm chỗ SINH (ai truyền input sai)',
          'Chỉ dòng cuối',
          'Ngẫu nhiên'],
        answer: 1,
        explanation: 'Dòng cuối = nơi nổ; nguyên nhân thường ở tầng trên (input sai từ caller).' },
      { id: 'm7l2-q3', kind: 'mcq', level: 2,
        prompt: 'Khác biệt fix triệu chứng vs root cause?',
        options: [
          'Giống nhau',
          'Triệu chứng: che biểu hiện (rỗng→trả "lỗi"). Root cause: sửa nguồn (parser phân biệt sai) — triệu chứng sẽ tái phát',
          'Root cause chậm hơn',
          'Không khác'],
        answer: 1,
        explanation: '"5 Whys" — đào đến nguyên nhân hành-động-được. Vá triệu chứng = lỗi quay lại dưới dạng khác.' },
      { id: 'm7l2-q4', kind: 'mcq', level: 3,
        prompt: 'Agent fail ngẫu nhiên, không tái hiện được. Chiến lược?',
        options: [
          'Bỏ cuộc',
          'Thêm logging/tracing ở các điểm chuyển + chạy nhiều lần thu thập pattern — biến "ngẫu nhiên" thành "có điều kiện"',
          'Sửa đại',
          'Đổi model'],
        answer: 1,
        explanation: 'Lỗi ngẫu nhiên = chưa đủ observability. Thu thập evidence ở nhiều run → tìm điều kiện chung.' },
    ],
    labIds: ['lab-cli-06', 'lab-debug-wrong-file'],
    concepts: [
      { term: 'Reproduce', definition: 'Làm lỗi lặp lại được — điều kiện tiên quyết để hiểu và verify fix.' },
      { term: 'Root cause vs symptom', definition: 'Nguồn gốc có thể hành động vs biểu hiện bề ngoài — 5 Whys.' },
      { term: 'Stack trace', definition: 'Chuỗi call tại lúc nổ — đọc từ dưới lên: nổ → sinh.' },
      { term: 'Regression test', definition: 'Test viết sau khi fix — chống lỗi tái phát.' },
    ],
    projectComponentId: 'ver',
    projectConnection: 'Khi harness fail, bạn debug theo quy trình này: reproduce task, đọc trace.jsonl (evidence), isolate mắt xích sai, fix, thêm test. Module 7 là "kỹ năng cứu hệ thống".',
  },

  {
    id: 'm7-l3', moduleId: 'm7', index: 3, minutes: 35, hasContent: true,
    title: 'Logging, Tracing & Observability',
    objectives: [
      'Viết structured log (event dict) thay vì print rời rạc',
      'Dùng correlation ID để nối các event của cùng một run',
      'Giải thích trace của một tool call từ decision → observation',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Khi agent fail lúc 3 giờ sáng, bạn không có debugger — bạn có LOG. Observability = khả năng trả lời "hệ thống đang làm gì/vì sao sai" TỪ BÊN NGOÀI, không cần attach vào trong.

Print("đang chạy...") không phải observability. Structured log có timestamp + level + run_id + event type là.` },
      { type: 'code', heading: 'WHAT — structured log vs print',
        code: { lang: 'python', source: `# XẤU: print rời rạc — không lọc được, không parse được
print("tool chạy xong")

# TỐT: structured event — mỗi sự kiện một dict/JSON
log_event({
  "ts": "2024-01-05T10:00:01Z",       # khi nào
  "run_id": "run-42",                  # correlation: thuộc run nào
  "iter": 3,                           # vòng nào
  "event": "tool_call",                # loại sự kiện
  "tool": "read_file",
  "ok": True,
  "ms": 45,                            # mất bao lâu
})

# => trace.jsonl: mỗi dòng một event — grep/lọc/replay được` },
        body: 'Structured log = data, không phải text. Bạn có thể grep "tool_call" cho run-42, tính tổng ms, replay vòng đời — print không làm được.' },
      { type: 'text', heading: 'HOW — correlation ID nối một run',
        body: `Một run sinh hàng chục event: task_start → 3×(decision, tool_call, observation) → verify → done. Không có run_id, 3 run song song trộn lẫn log vào nhau.

**Correlation ID** = một ID duy nhất gắn vào MỌI event của cùng run. Lọc log theo run_id = xem lại toàn bộ hành trình một run — đây là cách bạn "replay" một agent run từ log.` },
      { type: 'mermaid', heading: 'Trace của một tool call',
        mermaid: `sequenceDiagram
    participant L as Loop
    participant E as Executor
    participant T as Tool
    participant TR as trace.jsonl
    L->>TR: event: decision (iter=3, tool=read_file)
    L->>E: execute(call)
    E->>TR: event: tool_start (ms=0)
    E->>T: fn(**args)
    T-->>E: result
    E->>TR: event: tool_end (ok=true, ms=45)
    E-->>L: observation
    L->>TR: event: observation (iter=3)` },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE',
        body: `- Log secret (API key, token) → rò bảo mật qua log file.
- Không correlation ID → không nối được event của cùng run khi nhiều run.
- Log quá ít (chỉ "done") hoặc quá nhiều (log từng byte) → debug không đủ hoặc đuối.
- Không timestamp → không biết thứ tự/thời gian mỗi bước.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-06: đọc trace.jsonl của run fail — dùng correlation để lần theo đúng hành trình và tìm bước gãy.' },
    ],
    quiz: [
      { id: 'm7l3-q1', kind: 'mcq', level: 1,
        prompt: 'Structured log khác print ở điểm nào?',
        options: [
          'Giống nhau',
          'Structured log là data (dict/JSON có ts, level, run_id, event) — lọc/parse/replay được; print là text trôi',
          'Print nhanh hơn',
          'Structured log dài hơn'],
        answer: 1,
        explanation: 'Log làm data = query được ("tất cả tool_call của run-42"). Print chỉ là chữ.' },
      { id: 'm7l3-q2', kind: 'mcq', level: 2,
        prompt: 'Correlation ID (run_id) giải quyết vấn đề gì?',
        options: [
          'Tăng tốc',
          'Nối mọi event của cùng một run khi nhiều run xen nhau — lọc theo run_id = replay một hành trình',
          'Bảo mật',
          'Giảm log'],
        answer: 1,
        explanation: 'Không run_id, event của 3 run song song trộn lẫn — không tách được ai làm gì.' },
      { id: 'm7l3-q3', kind: 'mcq', level: 2,
        prompt: 'Một trace tốt của tool_call nên ghi tối thiểu gì?',
        options: [
          'Chỉ "done"',
          'ts, run_id, iter, event type, tool name, ok, ms — đủ để replay và đo thời gian',
          'Toàn bộ memory',
          'Chỉ lỗi'],
        answer: 1,
        explanation: 'Đủ trường để: lọc theo run, xem thứ tự, đo latency, biết thành công — mà không đốt đĩa.' },
      { id: 'm7l3-q4', kind: 'truefalse', level: 3,
        prompt: 'Log toàn bộ config (gồm api_key) giúp debug dễ hơn.',
        answer: false,
        explanation: 'Không bao giờ log secret — log "key_present: true" chứ không giá trị. Log là attack surface.' },
    ],
    labIds: ['lab-cli-06'],
    concepts: [
      { term: 'Structured log', definition: 'Log dạng data (dict/JSON) có trường chuẩn — query/replay được.' },
      { term: 'Correlation ID', definition: 'ID duy nhất gắn mọi event của cùng run — tách hành trình khỏi nhiễu.' },
      { term: 'Trace', definition: 'Chuỗi event của một execution — cho thấy "chuyện gì đã xảy ra, theo thứ tự nào".' },
      { term: 'Observability', definition: 'Khả năng hiểu bên trong hệ thống từ output bên ngoài (log/trace/metrics).' },
    ],
    projectComponentId: 'log',
    projectConnection: 'Logger/Tracer trong harness ghi mỗi sự kiện với run_id + iter + ms ra trace.jsonl — bạn sẽ dùng nó để debug mọi run ở Module 7-8.',
  },

  {
    id: 'm7-l4', moduleId: 'm7', index: 4, minutes: 40, hasContent: true,
    title: 'Benchmarking & Agent Evaluation',
    objectives: [
      'Định nghĩa metrics đo agent: success rate, latency, token, stability',
      'Thiết kế benchmark lặp lại được: bộ task cố định + tiêu chí pass khách quan',
      'Đọc evaluation report và rút ra quyết định cải tiến',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `"Agent của tôi chạy tốt" — tốt CỠ NÀO? Trên task nào? Đo như thế nào? Không có benchmark, "cải tiến" là cảm giác — bạn đổi prompt và hy vọng tốt hơn. Có benchmark, cải tiến là số liệu: success rate 60% → 78%.

Evaluation biến "AI vibes" thành engineering: đo lường, so sánh, quyết định.` },
      { type: 'table', heading: 'WHAT — metrics của agent',
        table: { header: ['Metric', 'Đo gì', 'Công thức'],
          rows: [
            ['Task success rate', 'Bao nhiêu task pass verify', 'passed / total'],
            ['Accuracy', 'Kết quả có ĐÚNG không (không chỉ xong)', 'correct / total'],
            ['Reliability / stability', 'Cùng task chạy N lần có nhất quán không', 'phương sai kết quả'],
            ['Latency', 'Thời gian mỗi task', 'p50/p95 của duration'],
            ['Token efficiency', 'Token đốt cho mỗi task pass', 'tokens / pass'],
            ['Boundedness', 'Bao nhiêu run dừng êm vs treo', 'graceful / total'],
          ] } },
      { type: 'code', heading: 'HOW — một benchmark mini',
        code: { lang: 'python', source: `BENCHMARK = [                         # bộ task CỐ ĐỊNH — lặp lại được
    {"id": "t1", "task": "đếm từ notes.txt", "expect": {"words": 42}},
    {"id": "t2", "task": "tạo file out.txt nội dung 'done'",
     "expect": {"file": "out.txt", "contains": "done"}},
    # ... 20-50 task trải đều độ khó
]

def evaluate(agent, benchmark=BENCHMARK, trials=3):
    results = []
    for task in benchmark:
        for t in range(trials):              # N lần → đo STABILITY
            run = agent.run(task["task"])
            ok = verify(task["expect"], run) # verify KHÁCH QUAN — không tin claim
            results.append({"task": task["id"], "trial": t, "pass": ok,
                            "ms": run.ms, "tokens": run.tokens})
    return summarize(results)
    # => {"success_rate": .78, "p50_ms": 3200, "avg_tokens": 12000,
    #     "unstable": ["t7"], "failures": [{"id":"t3","why":"timeout"}]}` },
        body: 'Ba trụ cột của benchmark đáng tin: (1) task cố định — lặp lại được; (2) verify khách quan — không tin lời agent; (3) nhiều trial — đo cả độ ổn định, không chỉ may-mắn một lần.' },
      { type: 'text', heading: 'Đọc evaluation report → quyết định',
        body: `Report trả: success_rate 78%, nhưng phân tích failures cho thấy:

- 60% failure là **timeout** → vấn đề latency/tool chậm, không phải trí tuệ.
- 30% là **wrong_tool** → description tool chưa rõ, sửa schema.
- 10% là **verify_fail** → agent tuyên bố xong sớm.

→ Hành động khác nhau cho từng loại: timeout → tăng limit/tối ưu; wrong_tool → viết lại description; verify_fail → prompt nhấn verify. **Report không chỉ chấm điểm — nó CHỈ hướng sửa.**` },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE — benchmark gian lận vô tình',
        body: `- Task benchmark lọt vào training/prompt → agent "học thuộc" — giữ benchmark tách.
- Chỉ đo 1 trial → may rủi; agent nondeterministic cần nhiều lần chạy.
- Verify = hỏi LLM "đúng không" → agent dễ qua; phải check bằng chứng.
- Đổi code + benchmark cùng lúc → không biết cái nào gây khác biệt.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-10: chạy eval command trong mô phỏng và đọc evaluation report của một agent run.' },
    ],
    quiz: [
      { id: 'm7l4-q1', kind: 'mcq', level: 1,
        prompt: 'Success rate của agent được đo thế nào đúng?',
        options: [
          'Agent tự báo',
          'passed/total với "pass" = verify bằng chứng khách quan (file/test/output), không tin claim',
          'Số lượt chạy',
          'Token dùng'],
        answer: 1,
        explanation: 'Pass = điều kiện thực tế đạt (file tồn tại, test xanh) — không phải agent nói xong.' },
      { id: 'm7l4-q2', kind: 'mcq', level: 2,
        prompt: 'Vì sao chạy mỗi task nhiều trial trong benchmark?',
        options: [
          'Cho chắc',
          'Agent nondeterministic — 1 lần pass có thể là may; nhiều trial đo STABILITY (nhất quán không)',
          'Tăng điểm',
          'Bắt buộc'],
        answer: 1,
        explanation: 'Một lần chạy = một mẫu; nhiều trial → biết agent ổn định hay may-mắn.' },
      { id: 'm7l4-q3', kind: 'mcq', level: 3,
        prompt: 'Report: 70% failure là "timeout". Hành động hợp lý?',
        options: [
          'Đổi model thông minh hơn',
          'Vấn đề latency/budget — tăng timeout, tối ưu tool chậm, giảm vòng lặp thừa; KHÔNG phải vấn đề "trí tuệ"',
          'Thêm task',
          'Bỏ qua'],
        answer: 1,
        explanation: 'Report phân loại failure → chỉ hướng sửa. Timeout = vấn đề thời gian, không phải trí tuệ.' },
      { id: 'm7l4-q4', kind: 'truefalse', level: 3,
        prompt: 'Dùng chính LLM để chấm "kết quả đúng không" là verify khách quan tốt.',
        answer: false,
        explanation: 'LLM chấm LLM = vòng xác nhận — agent dễ "qua" bằng cách nói nghe hợp lý. Verify phải bằng chứng khách quan.' },
    ],
    labIds: ['lab-cli-10'],
    concepts: [
      { term: 'Benchmark', definition: 'Bộ task cố định + tiêu chí pass khách quan — đo agent lặp lại được.' },
      { term: 'Success rate / Accuracy', definition: 'Tỷ lệ pass / tỷ lệ đúng — hai metric khác nhau.' },
      { term: 'Stability', definition: 'Nhất quán kết quả qua nhiều trial — agent nondeterministic cần đo.' },
      { term: 'Evaluation report', definition: 'Tổng hợp metric + phân loại failure → chỉ hướng cải tiến.' },
    ],
    projectComponentId: 'ver',
    projectConnection: 'Evaluation component của harness chạy benchmark cố định → report {success_rate, failures-by-type, latency, tokens} — đây là cách bạn CHỨNG MINH agent hoạt động ở Module 8.',
  },
];

// ── English translations ──────────────────────────────────────
import { applyEn, type LessonEn } from './i18n';

const EN: Record<string, LessonEn> = {
  'm7-l1': {
    titleEn: 'Software Testing Fundamentals',
    objectivesEn: [
      'Distinguish unit / integration / end-to-end tests and when to use each',
      'Write test cases with clear assertions: arrange → act → assert',
      'Use mocks to test side-effecting code without real calls',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `Tests aren't "extra work written later" — they're how you KNOW code is right. Without tests, every change is a gamble: "probably still works". With tests, refactoring is safe: change, run, green = confidence.

For agents: you do NOT test the LLM (it's random) — you test the code around it: parse_decision, execute_tool, verify. Mock the LLM to test the loop deterministically.`,
      },
      {
        headingEn: 'WHAT — the three test tiers (test pyramid)',
        tableEn: {
          headerEn: ['Tier', 'What it tests', 'Characteristics', 'Harness example'],
          rowsEn: [
            ['Unit', 'A single function/class', 'Fast, many, at the base', 'parse_decision returns the right decision'],
            ['Integration', 'A few components wired together', 'Medium', 'loop + executor + fake registry'],
            ['End-to-end', 'The whole system, a real use case', 'Slow, few, at the top', 'running a complete task'],
          ],
        },
      },
      { headingEn: 'HOW — arrange / act / assert', bodyEn: 'A good test: independent (doesn\'t depend on other tests), deterministic (same result 100 runs), and has SPECIFIC asserts — not just "ran to completion". Mocking the LLM turns loop-testing from "expensive + unpredictable" into "fast + deterministic".' },
      {
        headingEn: 'FAILURE — bad tests are worse than no tests',
        bodyEn: `- A test asserting nothing → a meaningless "pass", false sense of safety.
- Tests depending on run order → test B fails because test A left state.
- Tests calling the real API → slow, costly, fails on network hiccups — this is why mocks exist.
- Testing implementation (touching internals) instead of behavior → refactoring breaks tests though code is right.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Python lab: write a unit test for a tool executor — arrange a fake registry, act a tool_call, assert the right observation.' },
    ],
    quizEn: [
      {
        promptEn: 'How do unit tests differ from end-to-end tests?',
        optionsEn: [
          'They don\'t',
          'Unit = testing one function in isolation (fast, many); E2E = testing the whole system on a real use case (slow, few)',
          'Unit is for backend',
          'E2E is faster'],
        explanationEn: 'The pyramid: many fast unit tests at the base, few slow E2E tests at the top.',
      },
      {
        promptEn: 'Why mock the LLM when testing the agent loop?',
        optionsEn: [
          'To test the model',
          'A real LLM is expensive + random; a deterministic mock lets you test loop LOGIC (stop conditions, observation recording) quickly and repeatably',
          'Mocks are more accurate than LLMs',
          'No mock needed'],
        explanationEn: 'You test the CODE (loop, executor), not the model. Swapping the LLM for a mock = deterministic tests.',
      },
      {
        promptEn: 'What is the arrange-act-assert structure?',
        optionsEn: [
          'Three test types',
          'Prepare data → run the behavior → check the expected result — the skeleton of every test case',
          'Three files',
          'Only for unit tests'],
        explanationEn: 'AAA = the test-writing pattern: separate setup, action, verification — readable, debuggable.',
      },
      {
        promptEn: 'A test with no asserts that doesn\'t crash is still a good test.',
        explanationEn: 'No assert = only checking "it didn\'t explode" — no correctness verification. A test must have specific expectations.',
      },
    ],
    conceptEn: [
      { definitionEn: 'Many unit tests (fast) → fewer integration → very few E2E (slow) at the top.' },
      { definitionEn: 'The test skeleton: setup → action → verification.' },
      { definitionEn: 'A deterministic stand-in for an expensive/random dependency (LLM, API, time).' },
      { definitionEn: 'A specific expectation about the result — the core of a test case.' },
    ],
    projectConnectionEn: 'The harness test suite: unit for parser/executor/verifier, integration for the loop with a mock LLM, E2E for a sample task — milestone ms7.',
  },

  'm7-l2': {
    titleEn: 'Debugging & Root Cause Analysis',
    objectivesEn: [
      'Apply the debugging process: reproduce → isolate → hypothesize → verify → fix',
      'Read a stack trace: find where it EXPLODED vs where the error ORIGINATED',
      'Distinguish fixing symptoms vs fixing root cause',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `Debugging is the skill separating engineers from patch-workers. Beginners debug by "try changing things"; engineers debug by process: reproduce, narrow down, hypothesize, verify, fix, confirm.

In an agent system with an LLM (random) + tools (side effects) + state — methodical debugging is mandatory; you cannot "guess" your way through.`,
      },
      {
        headingEn: 'WHAT — the 6-step process',
        bodyEn: `1. **Reproduce** — make the error happen again, repeatably. Can't reproduce = don't yet understand the trigger conditions.
2. **Read evidence** — stack trace, logs, error messages. Read BOTTOM-UP (where it blew up → where it originated).
3. **Isolate** — narrow down: remove components until only the smallest error-causing piece remains.
4. **Hypothesize** — "if X then Y" — a TESTABLE hypothesis, not "probably a bug".
5. **Verify** — an experiment confirming/refuting the hypothesis.
6. **Fix + confirm** — fix, re-run the reproduce case, add a regression test.`,
      },
      { headingEn: 'HOW — reading a stack trace', bodyEn: 'Where it EXPLODED (last line) ≠ where the error ORIGINATED. A missing file could come from: a wrong path the LLM passed, a bad path join in the executor, or a genuinely absent file. The trace only gives you the STARTING POINT of the investigation.' },
      {
        headingEn: 'Root cause vs symptom',
        bodyEn: `Symptom: "the agent returns empty". Root cause: "the LLM returned broken JSON → the parser returns an error → the loop treats it as done".

Patching the symptom: "if output is empty, return 'error'" — hides the problem. Fixing the root: "the parser must distinguish broken JSON from final_answer" — the system gets healthier.

The "5 Whys" rule: keep asking "why" until you reach an actionable cause — stopping at the symptom means it will recur.`,
      },
      {
        headingEn: 'FAILURE — debugging anti-patterns',
        bodyEn: `- "Randomly change things until it works" — you learn nothing, the bug returns.
- Reading only the last line of a stack trace → fixing the explosion site instead of the origin.
- Scattering debug prints and never removing them → log garbage.
- "Re-run and see if it went away" — a random error doesn't fix itself.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Two labs: CLI-06 — read a trace + config to find the wrong-path root cause; the "wrong file" debug lab — practicing isolation.' },
    ],
    quizEn: [
      {
        promptEn: 'The first step when debugging an error?',
        optionsEn: [
          'Fix immediately',
          'Reproduce — make the error happen again, to learn the trigger conditions and verify the fix later',
          'Delete code',
          'Ask someone'],
        explanationEn: 'No reproduction = unknown trigger conditions and no way to know the fix worked.',
      },
      {
        promptEn: 'How should you read a stack trace?',
        optionsEn: [
          'Top down',
          'Bottom up — the explosion is at the bottom; work upward to find the origin (who passed bad input)',
          'Only the last line',
          'Randomly'],
        explanationEn: 'The last line = where it exploded; the cause usually sits a layer above (bad input from a caller).',
      },
      {
        promptEn: 'Fixing symptom vs root cause?',
        optionsEn: [
          'Same thing',
          'Symptom: masking the sign (empty→return "error"). Root cause: fixing the source (the parser mis-distinguishes) — symptoms recur',
          'Root cause is slower',
          'No difference'],
        explanationEn: '"5 Whys" — dig to an actionable cause. Patching a symptom = the bug returns in another form.',
      },
      {
        promptEn: 'The agent fails randomly, unreproducibly. Strategy?',
        optionsEn: [
          'Give up',
          'Add logging/tracing at transition points + run many times to collect patterns — turn "random" into "conditional"',
          'Fix something',
          'Switch models'],
        explanationEn: 'A "random" error = insufficient observability. Collect evidence across runs → find the common condition.',
      },
    ],
    conceptEn: [
      { definitionEn: 'Making an error repeatable — the prerequisite for understanding it and verifying a fix.' },
      { termEn: 'Root cause vs symptom', definitionEn: 'The actionable origin vs the surface manifestation — 5 Whys.' },
      { definitionEn: 'The call chain at explosion time — read bottom-up: exploded → originated.' },
      { definitionEn: 'A test written after a fix — guarding against recurrence.' },
    ],
    projectConnectionEn: 'When the harness fails, you debug by this process: reproduce the task, read trace.jsonl (evidence), isolate the broken link, fix, add a test. Module 7 is the "system-rescue skill".',
  },

  'm7-l3': {
    titleEn: 'Logging, Tracing & Observability',
    objectivesEn: [
      'Write structured logs (event dicts) instead of scattered prints',
      'Use a correlation ID to link events of the same run',
      'Explain a tool call\'s trace from decision → observation',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `When the agent fails at 3 AM, you don't have a debugger — you have LOGS. Observability = the ability to answer "what is the system doing / why is it wrong" FROM THE OUTSIDE, without attaching inside.

print("running...") is not observability. A structured log with timestamp + level + run_id + event type is.`,
      },
      { headingEn: 'WHAT — structured log vs print', bodyEn: 'A structured log is data, not text. You can grep "tool_call" for run-42, sum ms, replay the lifecycle — print can\'t do that.' },
      {
        headingEn: 'HOW — the correlation ID linking one run',
        bodyEn: `One run produces dozens of events: task_start → 3×(decision, tool_call, observation) → verify → done. Without run_id, three parallel runs interleave their logs.

A **correlation ID** = a single ID attached to EVERY event of the same run. Filtering logs by run_id = replaying a run's entire journey — this is how you "replay" an agent run from logs.`,
      },
      { headingEn: 'The trace of a tool call' },
      {
        headingEn: 'FAILURE',
        bodyEn: `- Logging secrets (API keys, tokens) → security leaks through log files.
- No correlation ID → can't link events of the same run when many run concurrently.
- Logging too little (just "done") or too much (every byte) → can't debug or drowning.
- No timestamps → no ordering/timing of steps.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab CLI-06: read a failed run\'s trace.jsonl — use correlation to follow its exact journey and find the broken step.' },
    ],
    quizEn: [
      {
        promptEn: 'How does a structured log differ from print?',
        optionsEn: [
          'They don\'t',
          'A structured log is data (a dict/JSON with ts, level, run_id, event) — filterable/parseable/replayable; print is drifting text',
          'Print is faster',
          'Structured logs are longer'],
        explanationEn: 'Log-as-data = queryable ("all tool_calls of run-42"). Print is just text.',
      },
      {
        promptEn: 'What problem does a correlation ID (run_id) solve?',
        optionsEn: [
          'Speed',
          'Links every event of one run when many runs interleave — filtering by run_id = replaying a journey',
          'Security',
          'Less logging'],
        explanationEn: 'Without run_id, events of 3 parallel runs interleave — you can\'t tell who did what.',
      },
      {
        promptEn: 'A good tool_call trace should record at minimum?',
        optionsEn: [
          'Just "done"',
          'ts, run_id, iter, event type, tool name, ok, ms — enough to replay and measure timing',
          'All of memory',
          'Only errors'],
        explanationEn: 'Enough fields to: filter by run, see ordering, measure latency, know success — without burning disk.',
      },
      {
        promptEn: 'Logging the full config (including api_key) makes debugging easier.',
        explanationEn: 'Never log secrets — log "key_present: true", not the value. Logs are an attack surface.',
      },
    ],
    conceptEn: [
      { definitionEn: 'Log-as-data (dict/JSON) with standard fields — queryable/replayable.' },
      { definitionEn: 'A unique ID on every event of one run — separating its journey from noise.' },
      { definitionEn: 'The event sequence of one execution — shows "what happened, in what order".' },
      { definitionEn: 'The ability to understand a system\'s internals from external outputs (logs/traces/metrics).' },
    ],
    projectConnectionEn: 'The Logger/Tracer in the harness writes every event with run_id + iter + ms to trace.jsonl — you\'ll use it to debug every run in Modules 7-8.',
  },

  'm7-l4': {
    titleEn: 'Benchmarking & Agent Evaluation',
    objectivesEn: [
      'Define agent metrics: success rate, latency, tokens, stability',
      'Design a repeatable benchmark: a fixed task set + objective pass criteria',
      'Read an evaluation report and derive improvement decisions',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `"My agent works well" — well HOW MUCH? On which tasks? Measured how? Without a benchmark, "improvement" is a feeling — you change the prompt and hope for better. With a benchmark, improvement is numbers: success rate 60% → 78%.

Evaluation turns "AI vibes" into engineering: measure, compare, decide.`,
      },
      {
        headingEn: 'WHAT — agent metrics',
        tableEn: {
          headerEn: ['Metric', 'Measures', 'Formula'],
          rowsEn: [
            ['Task success rate', 'How many tasks pass verify', 'passed / total'],
            ['Accuracy', 'Is the result CORRECT (not just done)', 'correct / total'],
            ['Reliability / stability', 'Same task run N times — consistent?', 'result variance'],
            ['Latency', 'Time per task', 'p50/p95 of duration'],
            ['Token efficiency', 'Tokens burned per passing task', 'tokens / pass'],
            ['Boundedness', 'How many runs stop gracefully vs hang', 'graceful / total'],
          ],
        },
      },
      { headingEn: 'HOW — a mini benchmark', bodyEn: 'Three pillars of a trustworthy benchmark: (1) fixed tasks — repeatable; (2) objective verify — never trusting the agent\'s word; (3) multiple trials — measuring stability, not one lucky run.' },
      {
        headingEn: 'Reading an evaluation report → decisions',
        bodyEn: `The report returns: success_rate 78%, but failure analysis shows:

- 60% of failures are **timeout** → a latency/slow-tool problem, not intelligence.
- 30% are **wrong_tool** → unclear tool descriptions, fix the schema.
- 10% are **verify_fail** → the agent declares done too early.

→ Different action per failure type: timeout → raise limits/optimize; wrong_tool → rewrite descriptions; verify_fail → emphasize verify in the prompt. **The report doesn't just grade — it POINTS at the fix.**`,
      },
      {
        headingEn: 'FAILURE — accidentally cheating the benchmark',
        bodyEn: `- Benchmark tasks leaking into training/prompts → the agent "memorizes" — keep the benchmark separate.
- Measuring only 1 trial → luck; a nondeterministic agent needs many runs.
- Verify = asking the LLM "is it right?" → the agent passes easily; must check evidence.
- Changing code + benchmark together → can't tell which caused the difference.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab CLI-10: run the eval command in simulation and read an agent run\'s evaluation report.' },
    ],
    quizEn: [
      {
        promptEn: 'How is an agent\'s success rate correctly measured?',
        optionsEn: [
          'The agent reports it',
          'passed/total where "pass" = verified by objective evidence (file/test/output), not trusting claims',
          'Number of runs',
          'Tokens used'],
        explanationEn: 'Pass = real conditions met (file exists, tests green) — not the agent saying done.',
      },
      {
        promptEn: 'Why run each task multiple trials in a benchmark?',
        optionsEn: [
          'Just in case',
          'Agents are nondeterministic — one pass might be luck; many trials measure STABILITY (is it consistent)',
          'Higher score',
          'Mandatory'],
        explanationEn: 'One run = one sample; many trials → know whether the agent is stable or lucky.',
      },
      {
        promptEn: 'Report: 70% of failures are "timeout". Reasonable action?',
        optionsEn: [
          'Switch to a smarter model',
          'A latency/budget problem — raise timeout, optimize slow tools, trim redundant iterations; NOT an "intelligence" problem',
          'Add tasks',
          'Ignore it'],
        explanationEn: 'Failure classification → points at the fix. Timeout = a time problem, not intelligence.',
      },
      {
        promptEn: 'Using the LLM itself to grade "is the result right" is good objective verification.',
        explanationEn: 'LLM grading LLM = circular confirmation — the agent passes by sounding plausible. Verify must use objective evidence.',
      },
    ],
    conceptEn: [
      { definitionEn: 'A fixed task set + objective pass criteria — measuring the agent repeatably.' },
      { termEn: 'Success rate / Accuracy', definitionEn: 'Pass ratio / correctness ratio — two different metrics.' },
      { definitionEn: 'Result consistency across trials — a nondeterministic agent must be measured.' },
      { definitionEn: 'Aggregated metrics + failure classification → pointing the way to improve.' },
    ],
    projectConnectionEn: 'The harness\'s Evaluation component runs a fixed benchmark → report {success_rate, failures-by-type, latency, tokens} — this is how you PROVE the agent works in Module 8.',
  },
};

applyEn(m7Lessons, EN);
