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

// ── English translations ──────────────────────────────────────
import { applyEn, type LessonEn } from './i18n';

const EN: Record<string, LessonEn> = {
  'm8-l1': {
    titleEn: 'Architecture Integration',
    objectivesEn: [
      'Assemble all components into a working system',
      'Check that contracts between components match (data flow)',
      'Boot the harness end-to-end: task → decision → tool → observation → answer',
    ],
    sectionEn: [
      {
        headingEn: 'WHY — integration is where everything "touches"',
        bodyEn: `You've built each piece: the Planner decides, the LLM adapter calls the model, the Executor runs tools, the Verifier checks, State holds memory, the Logger records. Integration is when they CONNECT — and when every mismatched contract surfaces.

90% of integration bugs are contract mismatches: A returns {"result": x} but B reads ["data"]; A calls with 3 args, B accepts 2.`,
      },
      { headingEn: 'The wiring map — who connects to whom' },
      { headingEn: 'HOW — the wiring between components', bodyEn: 'Composition root = ONE place wiring everything (build_harness). Inject dependencies via constructors → test each piece with mocks; changing providers = changing one line.' },
      {
        headingEn: 'Contract checklist before "turning it on"',
        tableEn: {
          headerEn: ['Pair', 'Contract', 'Check'],
          rowsEn: [
            ['Adapter → Loop', 'ask(messages) → {ok, decision|error}', 'Is decision a valid type?'],
            ['Loop → Executor', 'run({tool,args}) → {ok,result|error}', 'Always a dict, never an exception?'],
            ['Executor → Registry', 'get(name) → entry|None', 'Does the tool exist (checked)?'],
            ['Loop → Verifier', 'verify(state,claim) → {pass,checks}', 'Objective checks?'],
            ['Everything → Logger', 'log_event(dict)', 'Has run_id, ts, event?'],
          ],
        },
      },
      {
        headingEn: 'FAILURE — classic integration bugs',
        bodyEn: `- Contract mismatch: the adapter returns "answer" but the loop reads "text" → None.
- Forgetting to init a component → AttributeError mid-run.
- Wrong init order: the logger isn't ready when the loop logs → first events lost.
- Testing only after full assembly → 5 components failing at once, nowhere to look. Test each pair first.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab CLI-10: investigate the complete harness repo — identify which file each component lives in and the contracts between them.' },
    ],
    quizEn: [
      {
        promptEn: 'What is a composition root and why is it needed?',
        optionsEn: [
          'The main file',
          'The SINGLE place wiring all components (build_harness) — injects deps; changing implementations isn\'t scattered',
          'A root class',
          'An entry point'],
        explanationEn: 'Centralizing the wiring → you know how the system assembles, easy to inject mocks for tests.',
      },
      {
        promptEn: 'The most common integration bug?',
        optionsEn: [
          'Wrong algorithms',
          'Contract mismatch: A returns key X, B reads key Y — each component correct alone, wrong together',
          'Not enough RAM',
          'Slow code'],
        explanationEn: 'Each component tests correct alone — but the contract between them is off. This is why integration tests exist.',
      },
      {
        promptEn: 'You should wire all components first, then test the whole bundle.',
        explanationEn: 'Test each pair first (small integration tests) — testing only after full assembly = 5 stacked errors, unlocatable.',
      },
      {
        promptEn: 'Why inject dependencies via constructors instead of creating them inside?',
        optionsEn: [
          'Prettier',
          'Test each component with mocks (fake llm, fake registry); changing providers = one line at the composition root',
          'Faster',
          'Mandatory'],
        explanationEn: 'DI = centralized control of change points — testing and implementation-swapping become easy.',
      },
    ],
    conceptEn: [
      { definitionEn: 'Connecting components into a system — where contract mismatches surface.' },
      { definitionEn: 'The single place wiring/injecting dependencies — build_harness.' },
      { definitionEn: 'Checking that contracts between component pairs match before running.' },
      { definitionEn: 'Passing deps via constructors — easy to test/swap.' },
    ],
    projectConnectionEn: 'This is when the harness "takes shape": every component you built in M2-M7 connects through build_harness. Achieved = the agent runs end-to-end.',
  },

  'm8-l2': {
    titleEn: 'Execution Reliability & Verification',
    objectivesEn: [
      'Handle every run failure mode: timeout, tool error, broken JSON, verify fail',
      'Ensure every run ends with a reason and a trace',
      'Meet the "production-ready" bar: no crashes, no hangs, no silence',
    ],
    sectionEn: [
      {
        headingEn: 'WHY — "works" ≠ "reliable"',
        bodyEn: `A demo working once is easy. Reliable = working correctly UNDER BAD CONDITIONS: the LLM returns garbage, a tool times out, a file is missing, budget runs out. Reliability is what turns a "toy" into a "system".

The bar: every run — success or failure — ends WITH A REASON and WITH A TRACE. No unexplained crash, no infinite hang, no silence.`,
      },
      { headingEn: 'HOW — the fully "armored" loop', bodyEn: 'Every branch has an outcome: llm_error → bounded retry; bad_decision → the LLM self-corrects; verify_failed → keeps working; no_progress/timeout → graceful stop. No path leads to a silent crash.' },
      {
        headingEn: 'The "production-ready" checklist',
        tableEn: {
          headerEn: ['Check', 'Pass criteria'],
          rowsEn: [
            ['No crashes', 'Every exception wrapped into an error observation/result — no raw stack traces to the user'],
            ['No hangs', 'Every call has a timeout; the loop has a budget — no path runs forever'],
            ['No silence', 'Every outcome writes trace + finish reason — debuggable later'],
            ['Has verify', 'final_answer not trusted — evidence checked before DONE'],
            ['Has budget', 'iterations + wall-clock + retries + tokens all bounded'],
          ],
        },
      },
      {
        headingEn: 'FAILURE — "almost reliable"',
        bodyEn: `- LLM down → the loop crashes instead of finish("FAILED") — the trace is lost.
- verify only checks "did the agent say done" → false success slips through.
- One forgotten wrap (e.g. build_messages throws) → a rare crash, hard to reproduce.
- Stopping without recording a reason → a "vanished run" with no explanation.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Labs CLI-08 (container lifecycle) + CLI-10: check that a run has full "armor" — timeout, verify, trace, cleanup.' },
    ],
    quizEn: [
      {
        promptEn: 'How does "reliable" differ from "works"?',
        optionsEn: [
          'Same thing',
          'Reliable = works correctly under BAD conditions (LLM garbage, timeouts, budget exhaustion) — every run ends with reason + trace',
          'Runs faster',
          'More features'],
        explanationEn: 'Demo = the happy path. Production = every bad path has a defined outcome.',
      },
      {
        promptEn: 'The LLM returns broken JSON at iteration 5. A reliable system?',
        optionsEn: [
          'Crashes',
          'Records a bad_decision observation → the LLM sees it next round and self-corrects; too many → finish with reason',
          'Uses it anyway',
          'Ignores it'],
        explanationEn: 'Error as data: broken → observation → self-recovery; fails only past the retry threshold.',
      },
      {
        promptEn: 'The minimum bar for "every run ends properly"?',
        optionsEn: [
          'Always DONE',
          'Ends with a clear status (DONE/FAILED/TIMEOUT/STALLED) + reason + trace — even on failure',
          'Runs fast',
          'No logging'],
        explanationEn: 'A failure with reason + evidence = debuggable. A "run that vanishes without a trace" is unacceptable.',
      },
      {
        promptEn: 'Wrapping try/except around the executor alone is enough safety.',
        explanationEn: 'You need MULTIPLE wrap points: llm.ask, build_messages, verifier — each can blow up, each error its own outcome.',
      },
    ],
    conceptEn: [
      { definitionEn: 'The system handles bad conditions correctly — not just the happy path.' },
      { termEn: 'Graceful degradation', definitionEn: 'Failing gracefully with reason + trace, instead of crash/hang/silence.' },
      { definitionEn: 'Why a run ended: DONE/FAILED/TIMEOUT/STALLED — mandatory.' },
      { definitionEn: 'Multiple stacked protection layers — timeout + retry + verify + budget.' },
    ],
    projectConnectionEn: 'This is the harness\'s final "armor layer": every failure mode has a defined outcome. Achieved = your agent runs on real tasks without hanging or silent-crashing.',
  },

  'm8-l3': {
    titleEn: 'Testing & Benchmarking',
    objectivesEn: [
      'Build a 3-tier test suite for the harness: unit, integration, E2E',
      'Run a quantitative benchmark and read the report',
      'Derive architectural improvements from failure patterns',
    ],
    sectionEn: [
      {
        headingEn: 'WHY — proving the system works',
        bodyEn: `"I think it works" isn't engineering. Engineering = "here's a passing test suite + here's a benchmark report: 78% success, p50 latency 3.2s, 22% fails mostly timeout".

This lesson turns the harness from "code I wrote" into "a system I can PROVE works" — and pinpoints exactly where to improve.`,
      },
      { headingEn: 'HOW — the 3-tier test suite', bodyEn: 'Unit verifies each part\'s logic; integration verifies contracts; E2E verifies the whole system on real tasks. Mock LLM at tiers 1-2, real LLM (or recorded) at tier 3.' },
      {
        headingEn: 'From report → architecture decisions',
        bodyEn: `A benchmark report isn't just numbers — it's a DIAGNOSIS:

- Low success + many "timeout" → raise budget OR slow tools → optimize.
- Many "unknown_tool" → unclear tool schema/descriptions → rewrite.
- Many "verify_fail" → the agent claims done early → emphasize verify in the prompt, or a weak verifier.
- High success but high tokens → redundant looping → no-progress cut earlier.

Each failure type → a different architectural action. This is the loop: build → measure → diagnose → improve.`,
      },
      {
        headingEn: 'FAILURE — testing/eval done wrong',
        bodyEn: `- Testing only the happy path → production meets bad cases for the first time.
- Benchmark tasks overlapping prompt examples → "memorized", fake numbers.
- No baseline measured before optimizing → can't tell if changes helped.
- Report has numbers but no failure classification → know it's "bad" without knowing "what to fix".`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab CLI-10: run eval on the simulated harness + read the report; lab-py-test-tool: write unit tests for the executor.' },
    ],
    quizEn: [
      {
        promptEn: 'Why does the integration tier use a mock LLM (ScriptedLLM)?',
        optionsEn: [
          'Cheaper',
          'Testing the contract between components DETERMINISTICALLY — a real LLM is random and unrepeatable for testing wiring logic',
          'Mocks are more accurate',
          'No reason'],
        explanationEn: 'Integration tests verify the WIRING — they need an LLM returning a fixed script, not a real model.',
      },
      {
        promptEn: 'Benchmark shows 70% of failures are "timeout". The right improvement?',
        optionsEn: [
          'Switch models',
          'A latency/budget problem — optimize slow tools or raise budget; failure type points at the fix',
          'Add tests',
          'Ignore it'],
        explanationEn: 'Failure classification = diagnosis. Timeout → a time problem, not intelligence.',
      },
      {
        promptEn: 'Why do you need a baseline before optimizing?',
        optionsEn: [
          'You don\'t',
          'Without a "before" you can\'t know "after" is better — every improvement must be measured against a reference',
          'Prettier',
          'Mandatory'],
        explanationEn: 'Optimization without baseline = a feeling. Measure → change → re-measure is engineering.',
      },
      {
        promptEn: 'E2E tests should use a mock LLM for speed.',
        explanationEn: 'E2E verifies the REAL system on real tasks — mocking at this tier defeats its purpose (unit/integration tiers mock).',
      },
    ],
    conceptEn: [
      { termEn: '3-tier test suite', definitionEn: 'Unit (mock deps) → integration (contracts) → E2E (real tasks).' },
      { definitionEn: 'Metrics + failure classification → diagnosing where to improve.' },
      { definitionEn: 'The "before" measurement to compare "after" — mandatory for any improvement claim.' },
      { definitionEn: 'A cluster of same-type failures (timeout/wrong_tool/verify_fail) — pointing at the fix.' },
    ],
    projectConnectionEn: 'This is the final proof: test suite + benchmark + report = you ASSERT the harness works, know how well, and know where to fix.',
  },

  'm8-l4': {
    titleEn: 'Engineering Review & Final Assessment',
    objectivesEn: [
      'Present and defend your system\'s architectural decisions',
      'Review system code: dependencies, trade-offs, weak points',
      'Self-assess engineering capability through a finished product',
    ],
    sectionEn: [
      {
        headingEn: 'WHY — engineering doesn\'t stop at "it works"',
        bodyEn: `The final lesson isn't code — it's REVIEW. A real engineer must be able to EXPLAIN the system they built: why components were split this way, which trade-offs were accepted, where it will break at scale, which decisions they'd change if redoing.

If you can't defend your decisions → you got lucky, you didn't necessarily design.`,
      },
      {
        headingEn: 'WHAT — the self-review checklist',
        bodyEn: `**Architecture:**
- One responsibility per component? Clear boundaries?
- Dependencies flow one direction (DAG)? Any cycles?
- Contracts between parts small and stable?

**Reliability:**
- Every failure mode has an outcome? Every limit has a backstop?
- Verify with objective evidence, or trusting claims?

**Quality:**
- Are the 3 test tiers sufficient? What does the benchmark prove?
- Secrets safe? Config separated from code?
- Trace sufficient to debug a failed run?`,
      },
      {
        headingEn: 'Review questions you must be able to answer',
        tableEn: {
          headerEn: ['Question', 'The engineer\'s answer'],
          rowsEn: [
            ['Why separate Executor from Registry?', 'Lookup (data) differs from execution (behavior) — testable apart, adding tools doesn\'t touch the executor'],
            ['Why doesn\'t verify ask the LLM?', 'A possibly-wrong source can\'t confirm itself — needs objective evidence'],
            ['Why containers for tools?', 'Tool_calls are untrusted — isolate + limit + wipe clean'],
            ['Accepted trade-off?', 'E.g.: verify adds a step → slower but prevents false success'],
            ['Where does it break at scale?', 'Many parallel runs: state needs isolation, shared registry is fine'],
          ],
        },
      },
      {
        headingEn: 'HOW — presenting an engineering review',
        bodyEn: `1. **Architecture diagram** — draw components + data flow (like the harness-arch you have).
2. **Design decisions** — each choice + the REASON + alternatives considered.
3. **Failure analysis** — debug one real failure from a trace, present root cause + fix.
4. **Evaluation results** — the benchmark report: success rate, failure patterns, metrics.
5. **Limitations + future directions** — honestly: what's weak, what you'd improve next.`,
      },
      {
        headingEn: 'FAILURE — a superficial review',
        bodyEn: `- "It works" without proof — no tests, no benchmark.
- Can't explain WHY a design was chosen → the code is accumulated luck, not decisions.
- Hiding limitations → nobody believes the "good" part when the bad leaks.
- Not knowing where it breaks at scale → you don't understand your own system.`,
      },
      {
        headingEn: 'FINAL — you built an Agent Harness',
        bodyEn: 'If you made it here: you have a modular agent system — tested, verified, traced, benchmarked — and you can EXPLAIN every decision. That is engineering.',
      },
    ],
    quizEn: [
      {
        promptEn: '"Why does the verifier check evidence instead of asking the LLM if it\'s right?" — the correct answer?',
        optionsEn: [
          'The LLM is slow',
          'A possibly-wrong source cannot confirm itself — verify needs objective evidence independent of the LLM',
          'Prettier',
          'Mandatory'],
        explanationEn: 'Defending a decision = understanding the reason behind it, not just "following along".',
      },
      {
        promptEn: 'The sign of a "lucky" build rather than a "designed" one?',
        optionsEn: [
          'The code runs',
          'Can\'t explain the decisions/trade-offs — it works but you don\'t know why or where it\'ll break',
          'Has comments',
          'Has tests'],
        explanationEn: 'Design = a chain of reasoned decisions. Unexplainable = accumulated luck.',
      },
      {
        promptEn: 'A GOOD answer to "where will the system break at scale"?',
        optionsEn: [
          'It won\'t break',
          'Pointing to specifics: shared state between runs, context limits, API rate limits — knowing weak points = understanding the system',
          'More servers',
          'Switch models'],
        explanationEn: 'An engineer knows where their system breaks — "it won\'t" means you haven\'t thought about it.',
      },
      {
        promptEn: 'A good review should hide limitations to make the product look better.',
        explanationEn: 'Honesty about limitations = credibility. A review hiding the bad → loses trust entirely.',
      },
    ],
    conceptEn: [
      { definitionEn: 'Presenting + defending design decisions with reasons and evidence.' },
      { definitionEn: 'The reason behind each choice — different from "following a tutorial".' },
      { definitionEn: 'Stating clearly what was traded for what — a conscious decision.' },
      { definitionEn: 'Debugging a real failure from a trace → root cause → fix → lesson.' },
    ],
    projectConnectionEn: 'Final milestone ms8: a complete harness + docs + tests + benchmark + you can DEFEND every decision. That is the course\'s graduation product.',
  },
};

applyEn(m8Lessons, EN);
