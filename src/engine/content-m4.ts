import type { Lesson } from './types';

// Module 4 — API, HTTP & LLM Integration (authored, Vietnamese).

export const m4Lessons: Lesson[] = [
  {
    id: 'm4-l1', moduleId: 'm4', index: 1, minutes: 35, hasContent: true,
    title: 'Internet, HTTP & REST Fundamentals',
    objectives: [
      'Mô tả vòng đời một HTTP request: method → headers → body → status → response',
      'Đọc status code theo nhóm (2xx/3xx/4xx/5xx) và phản ứng đúng với từng loại',
      'Giải thích REST conventions và vì sao JSON là định dạng mặc định',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Khi agent của bạn gọi LLM, nó làm một HTTP POST. Khi tool đọc một API bên ngoài, nó làm HTTP GET. HTTP là "giao thức nền" — mọi thứ khác (REST, LLM API, webhook) chỉ là quy ước xây trên nó.

Hiểu HTTP = hiểu được 90% lỗi integration: 401 là auth, 429 là rate limit, 500 là server, timeout là network. Không hiểu, mỗi lỗi là một bí ẩn; hiểu, mỗi lỗi là một chẩn đoán.` },
      { type: 'text', heading: 'WHAT — giải phẫu một request/response',
        body: `**Request** = 4 phần:
- **Method**: động từ — GET (đọc), POST (tạo/gọi hành động), PUT/PATCH (sửa), DELETE (xóa)
- **URL**: địa chỉ tài nguyên — \`https://api.openai.com/v1/chat/completions\`
- **Headers**: metadata — \`Authorization: Bearer <key>\`, \`Content-Type: application/json\`
- **Body**: payload — JSON của task/messages (thường chỉ POST/PUT có)

**Response** = status code + headers + body. Status code theo NHÓM quan trọng hơn số cụ thể.` },
      { type: 'table', heading: 'Status code theo nhóm — và phản ứng đúng',
        table: { header: ['Nhóm', 'Nghĩa', 'Ví dụ', 'Phản ứng của agent'],
          rows: [
            ['2xx', 'Thành công', '200 OK, 201 Created', 'Parse body, đi tiếp'],
            ['3xx', 'Redirect', '301, 302', 'Theo redirect hoặc sửa URL'],
            ['4xx', 'Lỗi PHÍA MÌNH', '400 bad request, 401 auth, 403 forbidden, 404, 429 rate limit', 'ĐỌC body — sửa request; 429 thì chờ+retry'],
            ['5xx', 'Lỗi PHÍA SERVER', '500, 502, 503', 'Retry có backoff — không phải lỗi request'],
          ] } },
      { type: 'code', heading: 'HOW — một request thành phần',
        code: { lang: 'text', source: `POST /v1/chat/completions HTTP/1.1        <- method + path
Host: api.openai.com
Authorization: Bearer sk-...               <- header: ai bạn là
Content-Type: application/json             <- header: body là gì

{"model":"gpt-4","messages":[{"role":"user","content":"hi"}]}
                                           <- body: payload JSON

--- response ---
HTTP/1.1 200 OK                            <- status: thành công
Content-Type: application/json

{"choices":[{"message":{"content":"Hello!"}}]}` },
        body: 'Mọi LLM API call, mọi tool HTTP, mọi curl trong lab đều là mẫu này: method + URL + headers + body → status + body.' },
      { type: 'text', heading: 'REST — quy ước trên HTTP',
        body: `REST là phong cách thiết kế API: **tài nguyên là URL** (\`/users/42\`), **hành động là method** (GET đọc, POST tạo, DELETE xóa), **state qua body JSON**.

- GET /tasks — liệt kê
- POST /tasks — tạo
- GET /tasks/7 — đọc một
- DELETE /tasks/7 — xóa

Vì sao phổ biến? Stateless (mỗi request tự đủ thông tin), chuẩn hóa (ai cũng hiểu GET là đọc), và dùng sẵn hạ tầng HTTP.` },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE — những lỗi integration kinh điển',
        body: `- Ném POST body mà quên \`Content-Type: application/json\` → server không parse được.
- Coi 4xx như 5xx rồi retry mãi — 401 sẽ 401 mãi dù retry 100 lần.
- Không đọc body của error response — API thường trả lý do cụ thể trong JSON (\`{"error":"rate_limit_exceeded","retry_after":20}\`).` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-09: dùng curl gọi các mock endpoint — đọc status, headers, body JSON, và nhận diện lỗi 4xx/5xx.' },
    ],
    quiz: [
      { id: 'm4l1-q1', kind: 'mcq', level: 1,
        prompt: 'POST /api/tasks với body JSON tạo một task. Nếu server trả 201, nghĩa là?',
        options: ['Lỗi', 'Tạo thành công — 2xx = OK, 201 cụ thể là "đã tạo tài nguyên"', 'Redirect', 'Cần auth'],
        answer: 1,
        explanation: '2xx = thành công; 201 Created = tài nguyên mới được tạo.' },
      { id: 'm4l1-q2', kind: 'mcq', level: 2,
        prompt: 'Request trả 401 Unauthorized. Hành động đúng?',
        options: [
          'Retry ngay 10 lần',
          'Lỗi phía mình — kiểm tra Authorization header/API key; retry mà không sửa sẽ vẫn 401',
          'Báo lỗi server',
          'Bỏ qua'],
        answer: 1,
        explanation: '4xx = lỗi phía client — phải SỬA request. Chỉ 5xx/timeout mới đáng retry mù.' },
      { id: 'm4l1-q3', kind: 'mcq', level: 2,
        prompt: '429 Too Many Requests với header Retry-After: 30. Agent nên?',
        options: [
          'Crash',
          'Retry ngay',
          'Chờ ~30s rồi retry — tôn trọng rate limit; nếu hết budget thì trả error observation',
          'Đổi sang GET'],
        answer: 2,
        explanation: '429 là tín hiệu "chậm lại". Retry-After cho biết chờ bao lâu — server nói rõ.' },
      { id: 'm4l1-q4', kind: 'truefalse', level: 1,
        prompt: 'REST là một giao thức riêng, độc lập với HTTP.',
        answer: false,
        explanation: 'REST là phong cách thiết kế TRÊN HTTP: tài nguyên = URL, hành động = method, state qua JSON body.' },
      { id: 'm4l1-q5', kind: 'mcq', level: 3,
        prompt: 'Response 200 nhưng body là {"error": "invalid_model"}. Vấn đề thiết kế?',
        options: [
          'Không vấn đề',
          'API trả status sai — code phải check CẢ status LẪN content body, không tin một mình status',
          'Lỗi network',
          'Cần đổi method'],
        answer: 1,
        explanation: 'Một số API (cũ/xấu) gói lỗi trong 200. Code client defensive: check status, RỒI check body.' },
    ],
    labIds: ['lab-cli-09'],
    concepts: [
      { term: 'HTTP method', definition: 'Động từ hành động: GET đọc, POST tạo/gọi, PUT/PATCH sửa, DELETE xóa.' },
      { term: 'Status class', definition: 'Nhóm nghĩa của status code: 2xx ok, 3xx redirect, 4xx lỗi client, 5xx lỗi server.' },
      { term: 'Header', definition: 'Metadata của request/response — Authorization, Content-Type, Retry-After.' },
      { term: 'Stateless', definition: 'Mỗi request tự chứa đủ thông tin — server không nhớ request trước.' },
    ],
    projectComponentId: 'llm',
    projectConnection: 'LLM Client trong harness là một HTTP client: POST prompt → nhận JSON → dịch sang decision. Bài này là nền tảng để bạn đọc được mọi lỗi integration sau này.',
  },

  {
    id: 'm4-l2', moduleId: 'm4', index: 2, minutes: 30, hasContent: true,
    title: 'Authentication & Environment Configuration',
    objectives: [
      'Giải thích cách API key xác thực một request và vì sao nó phải bí mật',
      'Tách config khỏi code bằng environment variables và .env',
      'Áp dụng nguyên tắc: không bao giờ commit secret',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Một API key bị lộ vào GitHub public sẽ bị bot quét trong VÀI PHÚT và bị dùng để gọi API trên tài khoản bạn — có case thật mất hàng nghìn đô trong một đêm.

Lý do sâu hơn: config (key, URL, model name, timeout) là thứ **đổi theo môi trường** (dev/staging/prod), còn code thì không. Trộn hai thứ = phải sửa code để đổi môi trường = lỗi + lộ secret.` },
      { type: 'text', heading: 'WHAT',
        body: `- **API key / token**: chuỗi bí mật server cấp — gắn vào request (header \`Authorization: Bearer ...\`) để chứng minh "tôi là ai".
- **Environment variable (env var)**: biến của process, set từ bên ngoài code — \`os.environ["LLM_API_KEY"]\`.
- **.env file**: file định nghĩa env vars cho local dev — tiện, nhưng là file chứa secret.
- **.env.example**: bản mẫu KHÔNG giá trị thật, commit được — nói cho người khác cần những biến nào.
- **Secrets management**: cách lưu/phân phối secret an toàn — env var, secret manager (Vault, AWS SM), không bao giờ hardcode.` },
      { type: 'code', heading: 'HOW — đọc config đúng cách',
        code: { lang: 'python', source: `import os

# XẤU: hardcode secret trong code — commit là lộ
API_KEY = "sk-live-abc123..."            # ĐỪNG BAO GIỜ

# TỐT: đọc từ env var — code không chứa giá trị
def load_config() -> dict:
    key = os.environ.get("LLM_API_KEY")
    if not key:
        raise RuntimeError("LLM_API_KEY chưa set — xem .env.example")
    return {
        "api_key": key,                                    # từ env — secret
        "model": os.environ.get("LLM_MODEL", "gpt-4o-mini"),# default hợp lý
        "timeout": int(os.environ.get("TIMEOUT", "30")),   # đổi không cần sửa code
    }

# .env (KHÔNG commit):
#   LLM_API_KEY=sk-...
#   LLM_MODEL=gpt-4o-mini
#
# .env.example (COMMIT — chỉ tên biến, không giá trị):
#   LLM_API_KEY=
#   LLM_MODEL=` },
        body: 'Luồng chuẩn: code đọc env var → file .env nạp env var lúc dev (qua dotenv/shell) → .env.example mô tả biến cần → .gitignore chặn .env lọt vào git.' },
      { type: 'text', heading: 'Ba lớp bảo vệ secret',
        body: `1. **Không hardcode** — secret sống trong env/config, code chỉ đọc.
2. **Không commit** — .env trong .gitignore; chỉ .env.example lên repo.
3. **Nếu lỡ lộ** — revoke/rotate ngay; git history vẫn giữ secret dù bạn xóa ở commit sau (cần purge history).

Phân biệt thêm: secret (API key — giá trị nhạy cảm) vs config không-nhạy-cảm (model name, timeout — vẫn nên qua env để đổi dễ).` },
      { type: 'callout', calloutKind: 'err', heading: 'FAILURE — các cách lộ secret',
        body: `- Commit .env vào git rồi public repo (lỗi phổ biến nhất — .env phải trong .gitignore TỪ ĐẦU).
- Log toàn bộ config → key in ra log/trace. Che: chỉ log "key present: true", không log giá trị.
- Đưa key vào code client-side (JS chạy trên browser) — user mở DevTools là thấy.
- Xóa secret ở commit sau — vẫn nằm trong history, bot vẫn đọc được. Phải rotate key.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-04: set/đọc env var trong terminal, tạo .env.example, và thêm .env vào .gitignore đúng cách — không dùng key thật.' },
    ],
    quiz: [
      { id: 'm4l2-q1', kind: 'mcq', level: 1,
        prompt: 'Vì sao API key không được hardcode trong source code?',
        options: [
          'Khó đọc',
          'Code được commit/chia sẻ — key trong code = key public; env var tách giá trị bí mật khỏi code',
          'Chậm hơn',
          'Python bắt buộc'],
        answer: 1,
        explanation: 'Code đi khắp nơi (git, screenshot, copy). Secret trong code = mất kiểm soát ai thấy nó.' },
      { id: 'm4l2-q2', kind: 'mcq', level: 2,
        prompt: 'Vai trò của .env.example?',
        options: [
          'Chứa secret thật',
          'Mẫu liệt kê các env var CẦN (không giá trị) — commit được, người khác biết phải set gì',
          'Backup .env',
          'File test'],
        answer: 1,
        explanation: '.env.example = contract "bạn cần set những biến này" mà không lộ giá trị nào.' },
      { id: 'm4l2-q3', kind: 'mcq', level: 3,
        prompt: 'Bạn lỡ commit API key vào git. Xóa nó ở commit tiếp theo có đủ không?',
        options: [
          'Đủ — đã xóa',
          'KHÔNG — key vẫn trong git history; phải revoke/rotate key và coi như đã lộ',
          'Đủ nếu repo private',
          'Chỉ cần force push'],
        answer: 1,
        explanation: 'Git giữ toàn bộ history. Xóa ở commit mới không xóa quá khứ — coi như đã lộ, rotate ngay.' },
      { id: 'm4l2-q4', kind: 'truefalse', level: 2,
        prompt: 'In ra `print(config)` để debug, trong đó config chứa api_key, là ổn vì "chỉ mình tôi xem".',
        answer: false,
        explanation: 'Log/trace được lưu, share, đọc bởi người khác. Nguyên tắc: log sự-hiện-diện ("key set"), không log giá trị.' },
    ],
    labIds: ['lab-cli-04'],
    concepts: [
      { term: 'API key', definition: 'Chuỗi bí mật chứng minh danh tính với server — gắn request, giữ kín như mật khẩu.' },
      { term: 'Environment variable', definition: 'Biến nạp từ môi trường process — tách config khỏi code.' },
      { term: '.env / .env.example', definition: 'File env cho dev (không commit) vs mẫu liệt kê biến (commit).' },
      { term: 'Secret rotation', definition: 'Thu hồi key cũ + cấp key mới khi có nghi lộ — xóa khỏi code không đủ.' },
    ],
    projectComponentId: 'cli',
    projectConnection: 'CLI/Config của harness đọc LLM_API_KEY từ env, fail rõ ràng nếu thiếu, và không bao giờ log giá trị — đúng pattern bài này.',
  },

  {
    id: 'm4-l3', moduleId: 'm4', index: 3, minutes: 40, hasContent: true,
    title: 'LLM API Integration',
    objectives: [
      'Cấu tạo một chat request: model + messages (system/user/assistant)',
      'Quản lý context window và token usage có ý thức',
      'Xử lý rate limit, timeout và API error một cách có hệ thống',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `LLM API là "bộ não" của agent — nhưng nó không phải function thường: nó tốn tiền mỗi call, có giới hạn tốc độ, ngẫu nhiên, và đôi khi trả rác. Xem nó như một dịch vụ bên ngoài đắt đỏ và không tin được, không phải một thư viện.

Thiết kế LLM Client của bạn sẽ quyết định: bao nhiêu tiền mỗi run, nhanh hay chậm, và agent có phục hồi được khi API sập không.` },
      { type: 'text', heading: 'WHAT — cấu trúc một chat request',
        body: `- **model**: tên model — \`"gpt-4o-mini"\`. Đổi model = đổi env var, không đổi code.
- **messages**: list turn hội thoại — mỗi turn có **role** + **content**:
  - \`system\`: luật chơi — vai trò, format output bắt buộc, tools có sẵn. Luôn đầu tiên.
  - \`user\`: input/task — task của agent, hoặc observation đưa lại.
  - \`assistant\`: lượt trước của model — đưa vào history để nó "nhớ".
- **temperature**: độ ngẫu nhiên (0 = deterministic nhất có thể — dùng cho agent).
- **max_tokens**: giới hạn độ dài output.` },
      { type: 'code', heading: 'HOW — LLMClient adapter',
        code: { lang: 'python', source: `def ask_llm(messages: list, cfg: dict) -> dict:
    """Interface NỘI BỘ: messages -> raw response dict.
    Chi tiết provider (openai/anthropic) bị che bên trong."""
    for attempt in range(3):                    # retry có giới hạn
        try:
            r = http_post(
                cfg["url"],
                headers={"Authorization": f"Bearer {cfg['api_key']}"},
                json={"model": cfg["model"], "messages": messages,
                      "temperature": 0},
                timeout=cfg["timeout"])
            if r.status == 429:                 # rate limit
                sleep(int(r.headers.get("Retry-After", 2 ** attempt)))
                continue                        # retry
            if r.status >= 500:                 # server error — retry được
                sleep(2 ** attempt); continue
            if r.status >= 400:                 # lỗi mình — đừng retry
                return {"ok": False, "status": r.status, "error": r.json()}
            return {"ok": True, "data": r.json(),
                    "usage": r.json().get("usage")}
        except TimeoutError:
            continue                            # timeout — retry
    return {"ok": False, "error": "exhausted_retries"}` },
        body: 'Adapter bọc API provider thành interface nội bộ: phân loại lỗi theo status (429/5xx retry, 4xx không), backoff theo lũy thừa, giới hạn số lần — đúng contract "error as data".' },
      { type: 'table', heading: 'Context window & token — nguồn lực hữu hạn',
        table: { header: ['Khái niệm', 'Nghĩa', 'Hệ quả cho agent'],
          rows: [
            ['Context window', 'Số token tối đa model "nhìn" một lúc (~128k)', 'History dài vượt → phải cắt/tóm tắt'],
            ['Input tokens', 'Prompt + messages gửi lên', 'Càng dài càng tốn — gửi cả file log là đốt tiền'],
            ['Output tokens', 'Phần model sinh ra', 'max_tokens cắt đứt output — JSON hỏng'],
            ['Rate limit', 'Số request/token mỗi phút', '429 nếu vượt — phải backoff'],
            ['Nondeterminism', 'Cùng input có thể ra output khác', 'Không hardcode kỳ vọng exact output'],
          ] } },
      { type: 'text', heading: 'Xây messages cho agent loop',
        body: `Mỗi iteration, bạn ghéPL một request mới:

\`\`\`
[system]  "Bạn là agent. Chỉ trả JSON: {"type":"tool_call",...} hoặc {"type":"final_answer",...}.
           Tools: read_file(path), write_file(path,content), list_dir(path)"
[user]    "Task: đếm số file trong /data"
[assistant] {"type":"tool_call","tool":"list_dir","args":{"path":"/data"}}
[user]    "observation: {"ok":true,"entries":["a.txt","b.txt"]}"
[user]    "Tiếp tục. Nếu xong trả final_answer."
\`\`\`

Observations đi vào như user messages — đó là cách LLM "thấy" kết quả tool và điều chỉnh bước kế.` },
      { type: 'callout', calloutKind: 'err', heading: 'FAILURE — LLM integration đi sai',
        body: `- Không đặt temperature=0 → output không đoán được, format nhảy lung tung.
- Gửi cả file lớn vào prompt → vượt context/tốn token — đưa phần liên quan thôi.
- Coi response là đúng → LLM có thể trả JSON hỏng, bịa tool, tuyên bố sai — luôn validate.
- Không budget → một run vòng lặp vô hạn mỗi vòng một call = bill lớn.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-09 gọi mock LLM endpoint; lab-python dưới đây cho bạn xây decision-parser — hai nửa của cùng integration.' },
    ],
    quiz: [
      { id: 'm4l3-q1', kind: 'mcq', level: 1,
        prompt: 'Vai trò của message có role="system"?',
        options: [
          'Câu hỏi của user',
          'Luật chơi cho cả phiên: vai trò, format bắt buộc, danh sách tool — đặt đầu tiên',
          'Kết quả tool',
          'Lỗi API'],
        answer: 1,
        explanation: 'System prompt = contract của phiên — model tuân theo nó trong mọi turn.' },
      { id: 'm4l3-q2', kind: 'mcq', level: 2,
        prompt: 'Vì sao đưa observation vào như một user message?',
        options: [
          'Cho đẹp',
          'Để LLM "thấy" kết quả tool và quyết định bước kế — đây là cơ chế feedback của agent loop',
          'Bắt buộc bởi API',
          'Để lưu log'],
        answer: 1,
        explanation: 'Observations trong history = trí nhớ của agent. LLM đọc nó → chọn action tiếp theo có căn cứ.' },
      { id: 'm4l3-q3', kind: 'mcq', level: 2,
        prompt: 'Vì sao nên đặt temperature=0 cho agent?',
        options: [
          'Nhanh hơn',
          'Giảm ngẫu nhiên → output nhất quán/format dễ đoán hơn cho hệ thống cần parse chính xác',
          'Rẻ hơn',
          'Chính xác hơn về mặt sự thật'],
        answer: 1,
        explanation: 'Agent cần output đoán được (JSON đúng schema) — temperature cao = format nhảy lung tung.' },
      { id: 'm4l3-q4', kind: 'mcq', level: 3,
        prompt: 'History hội thoại vượt context window. Chiến lược đúng?',
        options: [
          'Bỏ cuộc',
          'Gửi hết — model tự xử',
          'Cắt/tóm tắt history cũ, giữ system + task + các turn gần nhất',
          'Tắt agent'],
        answer: 2,
        explanation: 'Context là ngân sách: giữ phần quan trọng (system, task, recent), nén phần cũ (summarize).' },
      { id: 'm4l3-q5', kind: 'truefalse', level: 3,
        prompt: 'Vì LLM là "AI thông minh", output của nó không cần validate.',
        answer: false,
        explanation: 'LLM là nguồn không-tin-được: có thể trả JSON hỏng, bịa tool, sai sự thật. Mọi output phải qua parse+validate.' },
    ],
    labIds: ['lab-cli-09', 'lab-py-llm-decision'],
    concepts: [
      { term: 'Messages (system/user/assistant)', definition: 'Cấu trúc turn hội thoại — system đặt luật, user/assistant là dòng chảy.' },
      { term: 'Context window', definition: 'Ngân sách token model nhìn được — history phải vừa, quá thì tóm tắt.' },
      { term: 'Rate limit / 429', definition: 'Giới hạn tốc độ API — phải backoff chứ không retry mù.' },
      { term: 'Temperature', definition: 'Độ ngẫu nhiên output — 0 cho agent cần format ổn định.' },
    ],
    projectComponentId: 'llm',
    projectConnection: 'LLM Client trong harness chính là adapter này: build messages từ state, POST, phân loại lỗi, trả decision dict. Milestone ms4 sẽ code nó.',
  },

  {
    id: 'm4-l4', moduleId: 'm4', index: 4, minutes: 40, hasContent: true,
    title: 'Structured Output & Function Calling',
    objectives: [
      'Định nghĩa schema cho output model và validate nó',
      'Hiểu function/tool calling: model SINH tool_call, code của bạn THỰC THI',
      'Xử lý response không hợp lệ: JSON hỏng, schema sai, tool không tồn tại',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Agent cần machine-readable output, không phải văn xuôi. "Tôi sẽ đọc file config.json" thì không chạy được; \`{"type":"tool_call","tool":"read_file","args":{"path":"config.json"}}\` thì executor parse và chạy được.

Structured output là CẦU NỐI giữa LLM (văn bản, ngẫu nhiên, đôi khi sai) và hệ thống (cần dict đúng schema). Nó biến "AI trả lời" thành "AI ra lệnh có cấu trúc".` },
      { type: 'text', heading: 'WHAT',
        body: `- **Structured output**: bắt model trả JSON theo schema định trước — qua prompt hoặc qua response_format của API.
- **Schema**: đặc tả hình dạng — field nào, kiểu gì, bắt buộc không. Ví dụ: \`{type: "tool_call"|"final_answer", tool?: str, args?: dict, text?: str}\`.
- **Function/tool calling**: model không CHẠY tool — nó SINH một tool_call (tên + args). Code của bạn thực thi, đưa kết quả lại cho model.
- **Validation**: kiểm tra output có đúng schema + hợp lệ (tool tồn tại? args đủ?) trước khi dùng.
- **Tool call protocol**: hợp đồng hai chiều — model sinh call đúng dạng, hệ thống trả observation đúng dạng.` },
      { type: 'code', heading: 'HOW — parse + validate decision từ LLM',
        code: { lang: 'python', source: `import json

DECISION_SCHEMA = {
    "type": ["tool_call", "final_answer"],     # một trong hai
}

def parse_decision(raw: str, valid_tools: list) -> dict:
    """LLM output (string) -> decision đã validate, hoặc error dict."""
    # 1) Parse JSON — LLM hay quấn text thừa quanh JSON
    try:
        start = raw.find("{"); end = raw.rfind("}") + 1
        d = json.loads(raw[start:end])
    except (ValueError, json.JSONDecodeError):
        return {"ok": False, "error": "invalid_json", "raw": raw[:200]}

    # 2) Validate schema
    t = d.get("type")
    if t not in DECISION_SCHEMA["type"]:
        return {"ok": False, "error": "bad_type", "got": t}

    # 3) Validate semantics — tool_call phải có tool tồn tại + args dict
    if t == "tool_call":
        if d.get("tool") not in valid_tools:
            return {"ok": False, "error": "unknown_tool",
                    "got": d.get("tool"), "valid": valid_tools}
        if not isinstance(d.get("args"), dict):
            return {"ok": False, "error": "bad_args"}
    elif t == "final_answer" and not isinstance(d.get("text"), str):
        return {"ok": False, "error": "bad_answer"}

    return {"ok": True, "decision": d}` },
        body: 'Ba tầng validate: (1) JSON parse được không — kể cả khi LLM quấn text thừa; (2) đúng schema không; (3) có nghĩa không (tool tồn tại, args đúng kiểu). Mỗi tầng trả error khác nhau — LLM vòng sau thấy lỗi cụ thể và tự sửa.' },
      { type: 'mermaid', heading: 'Vòng tool calling',
        mermaid: `flowchart LR
    A[Prompt + tools] --> B[LLM]
    B -->|sinh tool_call JSON| C[parse + validate]
    C -->|hợp lệ| D[Executor chạy tool THẬT]
    C -->|invalid| E[error observation]
    D -->|result| F[observation -> messages]
    E --> F
    F --> B` },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE — output LLM không tin được',
        body: `LLM sẽ: quấn JSON trong \`\`\`json ... \`\`\`, thêm lời thoại trước/sau, bịa tên tool không có, trả args sai kiểu, đôi khi trả JSON hỏng hẳn.

Không bao giờ \`json.loads(response)\` rồi dùng thẳng. Luôn: extract → parse → validate schema → validate semantics. Mỗi lỗi là error observation có detail — LLM tự sửa vòng sau.` },
      { type: 'text', heading: 'PRACTICE — tool_call protocol đầy đủ',
        body: `Hợp đồng hai chiều bạn sẽ implement:

- **Sinh** (model → system): {"type":"tool_call","tool":"read_file","args":{"path":"a.txt"}}
- **Thực thi** (system): tra registry → chạy → gói kết quả
- **Trả** (system → model): {"ok":true,"result":"nội dung"} hoặc {"ok":false,"error":"..."}

Lab Python bên dưới cho bạn code hàm parse_decision chạy trên output LLM thật (giả lập). Milestone ms4: ghép adapter + parser thành LLM Client hoàn chỉnh.` },
    ],
    quiz: [
      { id: 'm4l4-q1', kind: 'mcq', level: 1,
        prompt: 'Trong function calling, ai thực sự chạy tool?',
        options: [
          'LLM tự chạy',
          'LLM chỉ SINH tool_call (tên + args); code hệ thống thực thi và trả kết quả lại',
          'Người dùng',
          'API tự chạy'],
        answer: 1,
        explanation: 'LLM là text generator — nó mô tả việc cần làm; executor của bạn làm việc đó.' },
      { id: 'm4l4-q2', kind: 'mcq', level: 2,
        prompt: 'LLM trả: "Chắc chắn rồi! Đây là kết quả: {"type":"tool_call","tool":"read_file","args":{"path":"a.txt"}}". Cách xử lý?',
        options: [
          'Báo lỗi',
          'Trích phần JSON (find { → rfind }), parse, validate — LLM thường quấn text quanh JSON',
          'json.loads nguyên chuỗi',
          'Bỏ qua'],
        answer: 1,
        explanation: 'Robust extraction: cắt từ { đầu đến } cuối rồi parse — đừng kỳ vọng LLM trả JSON sạch tuyệt đối.' },
      { id: 'm4l4-q3', kind: 'mcq', level: 2,
        prompt: 'LLM sinh tool_call cho tool "delete_everything" không có trong registry. Hành động?',
        options: [
          'Chạy luôn',
          'Trả error observation {unknown_tool, valid:[...]} — LLM vòng sau thấy và dùng tool đúng',
          'Crash',
          'Tự tạo tool đó'],
        answer: 1,
        explanation: 'Validation semantics: tên tool phải tồn tại trong registry. Error kèm danh sách hợp lệ giúp LLM tự sửa.' },
      { id: 'm4l4-q4', kind: 'truefalse', level: 2,
        prompt: 'Validate output LLM chỉ cần check JSON parse được.',
        answer: false,
        explanation: 'Parse được ≠ hợp lệ. Cần thêm schema (type đúng? field đủ?) và semantics (tool tồn tại? args kiểu đúng?).' },
      { id: 'm4l4-q5', kind: 'mcq', level: 3,
        prompt: 'Vì sao mô tả format output trong system prompt thay vì kỳ vọng LLM "tự biết"?',
        options: [
          'Đẹp hơn',
          'LLM không đọc code của bạn — nó chỉ thấy prompt; schema + tools phải được nói rõ trong system/user message',
          'Bắt buộc bởi API',
          'Không có lý do'],
        answer: 1,
        explanation: 'Prompt là contract duy nhất giữa bạn và model — format, tools, ràng buộc đều phải viết trong đó.' },
    ],
    labIds: ['lab-py-llm-decision'],
    concepts: [
      { term: 'Structured output', definition: 'Bắt model trả theo schema JSON định trước — machine-readable.' },
      { term: 'Tool call protocol', definition: 'Hợp đồng: model sinh {tool,args} → system thực thi → observation quay lại.' },
      { term: 'Schema validation', definition: 'Check output đúng hình dạng + nghĩa trước khi dùng — 3 tầng: parse/schema/semantics.' },
      { term: 'Hallucinated tool', definition: 'LLM bịa tên tool không có — validate semantics bắt được.' },
    ],
    projectComponentId: 'llm',
    projectConnection: 'Đây là nửa còn lại của LLM Client: adapter gọi API (bài trước) + parser validate decision (bài này) = một component nhận prompt trả decision-an-toàn.',
  },
];
