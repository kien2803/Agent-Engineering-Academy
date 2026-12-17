import type { Lesson } from './types';

// Module 8 — Final Engineering Project: AI Agent Harness (authored, Vietnamese).

export const m8Lessons: Lesson[] = [
  {
    id: 'm8-l1', moduleId: 'm8', index: 1, minutes: 45, hasContent: true,
    title: 'Architecture Integration',
    objectives: [
      'Lắp ghép toàn bộ component thành một hệ thống chạy được',
      'Kiểm tra hợp đồng giữa các component khớp nhau (data flow)',
      'Khởi động harness end-to-end: task → decision → tool → observation → answer',
    ],
    sections: [
      { type: 'text', heading: 'WHY — tích hợp là lúc mọi thứ "chạm nhau"',
        body: `Bạn đã build từng mảnh: Planner quyết định, LLM adapter gọi model, Executor chạy tool, Verifier kiểm chứng, State giữ trí nhớ, Logger ghi vết. Integration là lúc chúng NỐI vào nhau — và là lúc mọi hợp đồng lệch nhau lộ ra.

90% bug integration là mismatch contract: A trả {"result": x} nhưng B đọc ["data"], A gọi với 3 args B nhận 2.` },
      { type: 'mermaid', heading: 'Bản đồ ghép nối — ai nối vào ai',
        mermaid: `flowchart LR
    CLI[Input: task] --> ORCH[Orchestrator]
    ORCH -->|prompt| ADP[LLM Adapter]
    ADP -->|decision| ORCH
    ORCH -->|tool_call| EX[Executor]
    EX -->|fn call| REG[Registry/Tools]
    EX -->|observation| ORCH
    ORCH -->|final_answer| VER[Verifier]
    VER -->|verdict| ORCH
    ORCH --> STATE[(State)]
    ORCH --> LOG[/Logger → trace.jsonl/]
    ORCH --> ANS[Answer]` },
      { type: 'code', heading: 'HOW — dây nối giữa các component',
        code: { lang: 'python', source: `def build_harness(cfg: dict) -> "Harness":
    """Ghép các component — dependency injection từ trên xuống."""
    registry = Registry()
    register_default_tools(registry)              # nạp tools vào registry
    executor = Executor(registry)                 # executor inject registry
    llm = make_llm_adapter(cfg)                   # adapter: mock hay provider thật
    verifier = Verifier(cfg.get("verify", {}))
    logger = Logger(cfg.get("trace", "trace.jsonl"))
    return Harness(llm=llm, executor=executor,
                   verifier=verifier, logger=logger,
                   budget=cfg.get("max_iterations", 10))

def run(task: str, cfg: dict) -> dict:
    h = build_harness(cfg)          # ghép ở một chỗ — composition root
    h.state = init_state(task)      # state cho run này
    try:
        return h.run()              # loop chính
    finally:
        h.logger.flush()            # lifecycle: dọn dẹp dù ok hay fail` },
        body: 'Composition root = MỘT chỗ ghép tất cả (build_harness). Inject dependencies qua constructor → test từng phần bằng mock, đổi provider = đổi một dòng.' },
      { type: 'table', heading: 'Checklist hợp đồng trước khi "bật"',
        table: { header: ['Cặp', 'Hợp đồng', 'Check'],
          rows: [
            ['Adapter → Loop', 'ask(messages) → {ok, decision|error}', 'decision có type hợp lệ?'],
            ['Loop → Executor', 'run({tool,args}) → {ok,result|error}', 'luôn dict, không exception?'],
            ['Executor → Registry', 'get(name) → entry|None', 'tool tồn tại check?'],
            ['Loop → Verifier', 'verify(state,claim) → {pass,checks}', 'check khách quan?'],
            ['Mọi thứ → Logger', 'log_event(dict)', 'có run_id, ts, event?'],
          ] } },
      { type: 'callout', calloutKind: 'err', heading: 'FAILURE — integration bug kinh điển',
        body: `- Contract lệch: adapter trả "answer" nhưng loop đọc "text" → None.
- Quên init một component → AttributeError giữa run.
- Thứ tự khởi tạo sai: logger chưa sẵn sàng mà loop đã log → mất event đầu.
- Ghép xong mới test → 5 component cùng lỗi, không biết chỗ nào. Test từng cặp trước.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-10: điều tra repo harness hoàn chỉnh — xác định mỗi component ở file nào và contract giữa chúng.' },
    ],
    quiz: [
      { id: 'm8l1-q1', kind: 'mcq', level: 2,
        prompt: 'Composition root là gì và vì sao cần?',
        options: [
          'File main',
          'Một chỗ DUY NHẤT ghép các component (build_harness) — inject deps, đổi implementation không rải rác',
          'Root class',
          'Entry point'],
        answer: 1,
        explanation: 'Tập trung chỗ nối dây → biết hệ thống lắp thế nào, dễ inject mock cho test.' },
      { id: 'm8l1-q2', kind: 'mcq', level: 2,
        prompt: 'Bug integration phổ biến nhất là gì?',
        options: [
          'Thuật toán sai',
          'Contract mismatch: A trả key X, B đọc key Y — component riêng đúng, ghép lại sai',
          'Thiếu RAM',
          'Code chậm'],
        answer: 1,
        explanation: 'Từng component test riêng đúng — nhưng hợp đồng giữa chúng lệch. Đây là lý do cần integration test.' },
      { id: 'm8l1-q3', kind: 'truefalse', level: 2,
        prompt: 'Nên ghép hết các component rồi mới test cả cụm.',
        answer: false,
        explanation: 'Test từng cặp trước (integration test nhỏ) — ghép hết mới test = 5 lỗi chồng nhau không định vị được.' },
      { id: 'm8l1-q4', kind: 'mcq', level: 3,
        prompt: 'Vì sao inject dependencies qua constructor thay vì tự tạo bên trong?',
        options: [
          'Đẹp hơn',
          'Test mỗi component với mock (llm giả, registry giả); đổi provider = đổi một chỗ ở composition root',
          'Nhanh hơn',
          'Bắt buộc'],
        answer: 1,
        explanation: 'DI = kiểm soát điểm thay-đổi tập trung — test và swap implementation dễ.' },
    ],
    labIds: ['lab-cli-10'],
    concepts: [
      { term: 'Integration', definition: 'Nối các component thành hệ thống — lúc contract lệch lộ ra.' },
      { term: 'Composition root', definition: 'Một chỗ duy nhất ghép/inject dependencies — build_harness.' },
      { term: 'Contract check', definition: 'Kiểm tra hợp đồng giữa cặp component khớp trước khi chạy.' },
      { term: 'Dependency injection', definition: 'Truyền deps qua constructor — test/swap dễ.' },
    ],
    projectComponentId: 'loop',
    projectConnection: 'Đây là lúc harness "thành hình": tất cả component bạn build ở M2-M7 nối vào nhau qua build_harness. Đạt được = agent chạy end-to-end.',
  },

  {
    id: 'm8-l2', moduleId: 'm8', index: 2, minutes: 45, hasContent: true,
    title: 'Execution Reliability & Verification',
    objectives: [
      'Chống mọi failure mode của run: timeout, lỗi tool, JSON hỏng, verify fail',
      'Đảm bảo mọi run kết thúc có lý do và có trace',
      'Đạt tiêu chí "production-ready": không crash, không treo, không im lặng',
    ],
    sections: [
      { type: 'text', heading: 'WHY — "chạy được" ≠ "đáng tin"',
        body: `Demo chạy được một lần là dễ. Đáng tin = chạy đúng TRONG ĐIỀU KIỆN XẤU: LLM trả rác, tool timeout, file không tồn tại, hết budget. Reliability là thứ biến "đồ chơi" thành "hệ thống".

Tiêu chí: mọi run — dù thành công hay thất bại — kết thúc CÓ LÝ DO và CÓ TRACE. Không crash không lý do, không treo vô hạn, không im lặng.` },
      { type: 'code', heading: 'HOW — vòng loop "bọc giáp" đầy đủ',
        code: { lang: 'python', source: `def run(self) -> dict:
    while self.under_budget():                    # iterations + wall-clock
        self.i += 1
        try:
            decision = self.llm.ask(self.build_messages())
        except LLMError as e:                     # API fail
            self.record({"type": "llm_error", "err": str(e)})
            if self.llm_fails() >= 3: return self.finish("FAILED", "llm down")
            continue
        if not decision["ok"]:                    # JSON hỏng/schema sai
            self.record({"type": "bad_decision", "raw": decision.get("raw")})
            continue                            # LLM vòng sau tự sửa
        if decision["type"] == "final_answer":
            v = self.verifier.check(self.state, decision["text"])
            if v["pass"]: return self.finish("DONE", decision["text"])
            self.record({"type": "verify_failed", "why": v["why"]})
            continue                            # chưa xong thật
        obs = self.executor.run(decision)         # executor đã bọc lỗi
        self.record({"type": "observation", **obs})
        if self.no_progress(3):                   # kẹt không tiến triển
            return self.finish("STALLED", "no progress")
    return self.finish("TIMEOUT", "hết ngân sách")` },
        body: 'Mọi nhánh có outcome: llm_error → retry giới hạn; bad_decision → LLM tự sửa; verify_failed → làm tiếp; no_progress/timeout → dừng êm. Không đường nào dẫn đến crash-im-lặng.' },
      { type: 'table', heading: 'Checklist "production-ready"',
        table: { header: ['Kiểm', 'Tiêu chí pass'],
          rows: [
            ['Không crash', 'Mọi exception bọc thành error observation/result — không stack trace thô ra user'],
            ['Không treo', 'Mọi call có timeout; loop có budget — không đường nào chạy mãi'],
            ['Không im lặng', 'Mọi outcome ghi trace + finish reason — debug được sau'],
            ['Có verify', 'Không tin final_answer — check bằng chứng trước khi DONE'],
            ['Có budget', 'iterations + wall-clock + retries + tokens đều giới hạn'],
          ] } },
      { type: 'callout', calloutKind: 'err', heading: 'FAILURE — "gần như đáng tin"',
        body: `- LLM down → loop crash thay vì finish("FAILED") — mất trace.
- verify chỉ check "agent nói xong" → false success trôi qua.
- Một đường quên bọc (ví dụ build_messages throw) → crash hiếm gặp, khó tái hiện.
- Dừng nhưng không ghi reason → "run biến mất" không giải thích được.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-08 (container lifecycle) + CLI-10: kiểm tra một run có đủ "giáp" — timeout, verify, trace, dọn dẹp.' },
    ],
    quiz: [
      { id: 'm8l2-q1', kind: 'mcq', level: 2,
        prompt: '"Đáng tin" (reliable) khác "chạy được" ở điểm nào?',
        options: [
          'Giống nhau',
          'Đáng tin = chạy đúng trong điều kiện XẤU (LLM rác, timeout, hết budget) — mọi run kết thúc có lý do + trace',
          'Chạy nhanh hơn',
          'Nhiều tính năng'],
        answer: 1,
        explanation: 'Demo = đường hạnh phúc. Production = mọi đường xấu đều có outcome định nghĩa.' },
      { id: 'm8l2-q2', kind: 'mcq', level: 2,
        prompt: 'LLM trả JSON hỏng ở iteration 5. Hệ thống đáng tin xử lý?',
        options: [
          'Crash',
          'Ghi bad_decision observation → LLM vòng sau thấy và tự sửa; quá nhiều lần → finish có lý do',
          'Dùng luôn',
          'Bỏ qua'],
        answer: 1,
        explanation: 'Error as data: hỏng → observation → tự phục hồi; chỉ fail khi vượt ngưỡng retry.' },
      { id: 'm8l2-q3', kind: 'mcq', level: 3,
        prompt: 'Tiêu chí tối thiểu "mọi run kết thúc đàng hoàng"?',
        options: [
          'Luôn DONE',
          'Kết thúc với status rõ (DONE/FAILED/TIMEOUT/STALLED) + reason + trace — dù thất bại',
          'Chạy nhanh',
          'Không log'],
        answer: 1,
        explanation: 'Failure có lý do + bằng chứng = debug được. "Run biến mất không dấu vết" là không chấp nhận được.' },
      { id: 'm8l2-q4', kind: 'truefalse', level: 3,
        prompt: 'Chỉ cần bọc try/except quanh executor là đủ an toàn.',
        answer: false,
        explanation: 'Cần bọc NHIỀU điểm: llm.ask, build_messages, verifier — mỗi điểm có thể nổ, mỗi lỗi một outcome riêng.' },
    ],
    labIds: ['lab-cli-10', 'lab-cli-08'],
    concepts: [
      { term: 'Reliability', definition: 'Hệ thống xử lý đúng trong điều kiện xấu — không chỉ đường hạnh phúc.' },
      { term: 'Graceful degradation', definition: 'Fail êm có lý do + trace, thay vì crash/treo/im lặng.' },
      { term: 'Finish reason', definition: 'Lý do run kết thúc: DONE/FAILED/TIMEOUT/STALLED — bắt buộc có.' },
      { term: 'Defense in depth', definition: 'Nhiều lớp bảo vệ chồng nhau — timeout + retry + verify + budget.' },
    ],
    projectComponentId: 'ver',
    projectConnection: 'Đây là "lớp giáp" cuối cùng của harness: mọi failure mode có outcome định nghĩa. Đạt được = agent bạn chạy được trên task thật mà không treo/crash-im-lặng.',
  },

  {
    id: 'm8-l3', moduleId: 'm8', index: 3, minutes: 45, hasContent: true,
    title: 'Testing & Benchmarking',
    objectives: [
      'Xây test suite 3 tầng cho harness: unit, integration, E2E',
      'Chạy benchmark định lượng và đọc report',
      'Từ failure patterns rút ra cải tiến kiến trúc',
    ],
    sections: [
      { type: 'text', heading: 'WHY — chứng minh hệ thống hoạt động',
        body: `"Tôi nghĩ nó chạy" không phải engineering. Engineering = "đây là test suite pass + đây là benchmark report: success 78%, p50 latency 3.2s, 22% fail chủ yếu vì timeout".

Bài này biến harness từ "code tôi viết" thành "hệ thống tôi CHỨNG MINH được hoạt động" — và chỉ ra chính xác chỗ cần cải tiến.` },
      { type: 'code', heading: 'HOW — test suite 3 tầng',
        code: { lang: 'python', source: `# TẦNG 1 — UNIT: từng component riêng (mock deps)
def test_parser_rejects_bad_json():
    assert parse_decision("not json", [])["ok"] == False

def test_executor_unknown_tool():
    ex = Executor(Registry())
    assert ex.run({"tool": "nope", "args": {}})["error"] == "unknown_tool"

# TẦNG 2 — INTEGRATION: loop + executor + registry GIẢ + llm MOCK
def test_loop_completes_task():
    fake_llm = ScriptedLLM([                      # mock trả theo kịch bản
        {"type": "tool_call", "tool": "read", "args": {"path": "a"}},
        {"type": "final_answer", "text": "xong"}])
    h = build_harness({**cfg, "llm": fake_llm})
    out = h.run("task")
    assert out["status"] == "DONE"

# TẦNG 3 — E2E: chạy benchmark thật trên task mẫu
def test_e2e_sample_task():
    report = evaluate(harness, benchmark=MINI_BENCH, trials=3)
    assert report["success_rate"] >= 0.6          # ngưỡng chấp nhận` },
        body: 'Unit kiểm chừng logic từng phần; integration kiểm chừng contract; E2E kiểm chừng cả hệ thống trên task thật. Mock LLM ở tầng 1-2, LLM thật (hoặc recorded) ở tầng 3.' },
      { type: 'text', heading: 'Từ report → quyết định kiến trúc',
        body: `Benchmark report không chỉ là con số — nó là CHẨN ĐOÁN:

- success thấp + nhiều "timeout" → tăng budget HOẶC tool chậm → optimize.
- Nhiều "unknown_tool" → schema/description tool chưa rõ → viết lại.
- Nhiều "verify_fail" → agent tuyên bố sớm → prompt nhấn verify hoặc verifier yếu.
- Success cao nhưng tokens cao → loop lặp thừa → no-progress cắt sớm hơn.

Mỗi loại failure → một hành động kiến trúc khác nhau. Đây là vòng: build → measure → diagnose → improve.` },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE — test/eval sai cách',
        body: `- Chỉ test đường-hạnh-phúc → production gặp lỗi xấu lần đầu.
- Benchmark task trùng với ví dụ trong prompt → "học thuộc", số ảo.
- Không đo baseline trước khi tối ưu → không biết thay đổi có giúp gì.
- Report có số nhưng không phân loại failure → biết "xấu" mà không biết "sửa gì".` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-10: chạy eval trên harness mô phỏng + đọc report; lab-py-test-tool: viết unit test cho executor.' },
    ],
    quiz: [
      { id: 'm8l3-q1', kind: 'mcq', level: 2,
        prompt: 'Vì sao test tầng integration dùng LLM mock (ScriptedLLM)?',
        options: [
          'Rẻ hơn',
          'Test contract giữa components DETERMINISTIC — LLM thật ngẫu nhiên không lặp lại được để test logic ghép',
          'Mock chính xác hơn',
          'Không lý do'],
        answer: 1,
        explanation: 'Integration test kiểm chừng NỐI DÂY — cần LLM trả theo kịch bản cố định, không phải model thật.' },
      { id: 'm8l3-q2', kind: 'mcq', level: 2,
        prompt: 'Benchmark 70% fail vì "timeout". Cải tiến đúng?',
        options: [
          'Đổi model',
          'Vấn đề latency/budget — tối ưu tool chậm hoặc tăng budget; failure type chỉ hướng sửa',
          'Thêm test',
          'Bỏ qua'],
        answer: 1,
        explanation: 'Report phân loại failure = chẩn đoán. Timeout → vấn đề thời gian, không phải trí tuệ.' },
      { id: 'm8l3-q3', kind: 'mcq', level: 3,
        prompt: 'Vì sao cần baseline trước khi tối ưu?',
        options: [
          'Không cần',
          'Không có "trước" thì không biết "sau" có tốt hơn — mọi cải tiến phải đo được so với mốc',
          'Đẹp hơn',
          'Bắt buộc'],
        answer: 1,
        explanation: 'Optimization không baseline = cảm giác. Measure → change → re-measure mới là engineering.' },
      { id: 'm8l3-q4', kind: 'truefalse', level: 2,
        prompt: 'Test E2E nên dùng LLM mock để nhanh.',
        answer: false,
        explanation: 'E2E kiểm chừng hệ thống THẬT trên task thật — mock ở tầng này đánh mất mục đích (unit/integration mới mock).' },
    ],
    labIds: ['lab-cli-10', 'lab-py-test-tool'],
    concepts: [
      { term: 'Test suite 3 tầng', definition: 'Unit (mock deps) → integration (contract) → E2E (task thật).' },
      { term: 'Benchmark report', definition: 'Metrics + phân loại failure → chẩn đoán chỗ cải tiến.' },
      { term: 'Baseline', definition: 'Số đo "trước" để so "sau" — bắt buộc cho mọi claim cải tiến.' },
      { term: 'Failure pattern', definition: 'Nhóm lỗi cùng loại (timeout/wrong_tool/verify_fail) — chỉ hướng sửa.' },
    ],
    projectComponentId: 'ver',
    projectConnection: 'Đây là chứng minh cuối: test suite + benchmark + report = bạn KHẲNG ĐỊNH harness hoạt động, biết nó tốt cỡ nào, và biết sửa chỗ nào.',
  },

  {
    id: 'm8-l4', moduleId: 'm8', index: 4, minutes: 40, hasContent: true,
    title: 'Engineering Review & Final Assessment',
    objectives: [
      'Trình bày và bảo vệ quyết định kiến trúc của hệ thống',
      'Review code hệ thống: dependency, trade-off, điểm yếu',
      'Tự đánh giá năng lực engineering qua sản phẩm hoàn chỉnh',
    ],
    sections: [
      { type: 'text', heading: 'WHY — engineering không dừng ở "chạy được"',
        body: `Bài cuối không phải code — là REVIEW. Kỹ sư thật phải giải thích ĐƯỢC hệ thống mình build: vì sao chia component thế này, trade-off nào đã chấp nhận, chỗ nào sẽ gãy khi scale, quyết định nào sẽ đổi nếu làm lại.

Nếu bạn không bảo vệ được quyết định của mình → bạn đã may mắn, chưa hẳn đã thiết kế.` },
      { type: 'text', heading: 'WHAT — checklist tự review',
        body: `**Kiến trúc:**
- Mỗi component một trách nhiệm? Ranh giới rõ?
- Dependency đi một chiều (DAG)? Có vòng nào?
- Contract giữa các phần nhỏ và ổn định?

**Độ tin cậy:**
- Mọi failure mode có outcome? Mọi giới hạn có chốt chặn?
- Verify bằng chứng khách quan hay tin claim?

**Chất lượng:**
- Test 3 tầng có đủ? Benchmark chứng minh được gì?
- Secret an toàn? Config tách code?
- Trace đủ để debug một run fail?` },
      { type: 'table', heading: 'Câu hỏi review bạn phải trả lời được',
        table: { header: ['Câu hỏi', 'Câu trả lời kỹ sư'],
          rows: [
            ['Vì sao tách Executor khỏi Registry?', 'Tra-cứu (data) khác thực-thi (hành vi) — test riêng, thêm tool không sửa executor'],
            ['Vì sao verify không hỏi LLM?', 'Nguồn có thể sai không tự xác nhận được — cần bằng chứng khách quan'],
            ['Vì sao container cho tool?', 'Tool_call không tin được — cách ly + giới hạn + xóa sạch'],
            ['Trade-off chấp nhận?', 'Ví dụ: verify thêm 1 step → chậm hơn nhưng chống false success'],
            ['Sẽ gãy ở đâu khi scale?', 'Nhiều run song song: state cần isolation, registry shared ok'],
          ] } },
      { type: 'text', heading: 'HOW — trình bày một engineering review',
        body: `1. **Architecture diagram** — vẽ component + data flow (như harness-arch bạn có).
2. **Design decisions** — mỗi lựa chọn + LÝ DO + alternative đã cân nhắc.
3. **Failure analysis** — debug một failure thật từ trace, trình bày root cause + fix.
4. **Evaluation results** — benchmark report: success rate, failure pattern, metrics.
5. **Hạn chế + hướng mở** — thành thật: chỗ nào yếu, sẽ cải tiến gì tiếp.` },
      { type: 'callout', calloutKind: 'err', heading: 'FAILURE — review hời hợt',
        body: `- "Nó chạy được" mà không chứng minh — không test, không benchmark.
- Không giải thích được VÌ SAO chọn thiết kế → code là tích lũy may mắn, không phải quyết định.
- Giấu hạn chế → không ai tin phần "tốt" khi phần xấu bị lộ.
- Không biết chỗ sẽ gãy khi scale → chưa hiểu hệ thống mình build.` },
      { type: 'callout', calloutKind: 'ok', heading: 'FINAL — bạn đã build một Agent Harness',
        body: 'Nếu đến được đây: bạn có một hệ thống agent modular, tested, có verify, có trace, có benchmark — và bạn GIẢI THÍCH được từng quyết định. Đó là engineering.' },
    ],
    quiz: [
      { id: 'm8l4-q1', kind: 'mcq', level: 2,
        prompt: '"Vì sao verifier check bằng chứng thay vì hỏi LLM có đúng không?" — câu trả lời đúng?',
        options: [
          'LLM chậm',
          'Nguồn có thể sai không tự xác nhận được — verify cần bằng chứng KHÁCH QUAN độc lập với LLM',
          'Đẹp hơn',
          'Bắt buộc'],
        answer: 1,
        explanation: 'Bảo vệ được quyết định = hiểu lý do đằng sau, không chỉ "làm theo".' },
      { id: 'm8l4-q2', kind: 'mcq', level: 2,
        prompt: 'Dấu hiệu một bản "may mắn" chứ không phải "thiết kế"?',
        options: [
          'Code chạy',
          'Không giải thích được quyết định/trade-off — chạy được nhưng không biết vì sao hay chỗ nào sẽ gãy',
          'Có comment',
          'Có test'],
        answer: 1,
        explanation: 'Thiết kế = chuỗi quyết định có lý do. Không giải thích được = tích lũy may rủi.' },
      { id: 'm8l4-q3', kind: 'mcq', level: 3,
        prompt: 'Câu trả lời TỐT cho "hệ thống sẽ gãy ở đâu khi scale"?',
        options: [
          'Không gãy',
          'Chỉ ra điểm cụ thể: state chia sẻ giữa runs, context limit, rate limit API — biết chỗ yếu = hiểu hệ thống',
          'Thêm server',
          'Đổi model'],
        answer: 1,
        explanation: 'Kỹ sư biết hệ thống mình gãy ở đâu — "không gãy" là chưa nghĩ đến.' },
      { id: 'm8l4-q4', kind: 'truefalse', level: 2,
        prompt: 'Một review tốt nên giấu hạn chế để sản phẩm trông tốt hơn.',
        answer: false,
        explanation: 'Thành thật về hạn chế = tín nhiệm. Review giấu phần xấu → mất uy tín toàn bộ.' },
    ],
    labIds: ['lab-cli-10', 'lab-cli-06'],
    concepts: [
      { term: 'Engineering review', definition: 'Trình bày + bảo vệ quyết định thiết kế bằng lý do và bằng chứng.' },
      { term: 'Design rationale', definition: 'Lý do đằng sau mỗi lựa chọn — khác với "làm theo tutorial".' },
      { term: 'Trade-off analysis', definition: 'Nêu rõ đã đổi cái gì lấy cái gì — quyết định có ý thức.' },
      { term: 'Failure analysis', definition: 'Debug một failure thật từ trace → root cause → fix → bài học.' },
    ],
    projectConnection: 'Final milestone ms8: harness hoàn chỉnh + tài liệu + test + benchmark + bạn BẢO VỆ được từng quyết định. Đó là sản phẩm tốt nghiệp của khóa học.',
  },
];
