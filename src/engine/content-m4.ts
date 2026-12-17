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

// ── English translations ──────────────────────────────────────
import { applyEn, type LessonEn } from './i18n';

const EN: Record<string, LessonEn> = {
  'm4-l1': {
    titleEn: 'Internet, HTTP & REST Fundamentals',
    objectivesEn: [
      'Describe the lifecycle of an HTTP request: method → headers → body → status → response',
      'Read status codes by class (2xx/3xx/4xx/5xx) and react correctly to each',
      'Explain REST conventions and why JSON is the default format',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `When your agent calls the LLM, it makes an HTTP POST. When a tool reads an external API, it makes an HTTP GET. HTTP is the "base protocol" — everything else (REST, LLM APIs, webhooks) is just a convention built on top.

Understanding HTTP = understanding 90% of integration errors: 401 is auth, 429 is rate limit, 500 is the server, timeout is network. Without it, every error is a mystery; with it, every error is a diagnosis.`,
      },
      {
        headingEn: 'WHAT — anatomy of a request/response',
        bodyEn: `**Request** = 4 parts:
- **Method**: the verb — GET (read), POST (create/invoke an action), PUT/PATCH (update), DELETE (remove)
- **URL**: the resource address — \`https://api.openai.com/v1/chat/completions\`
- **Headers**: metadata — \`Authorization: Bearer <key>\`, \`Content-Type: application/json\`
- **Body**: the payload — JSON of the task/messages (usually only POST/PUT)

**Response** = status code + headers + body. The status code's CLASS matters more than the exact number.`,
      },
      {
        headingEn: 'Status codes by class — and the right reaction',
        tableEn: {
          headerEn: ['Class', 'Meaning', 'Examples', 'Agent reaction'],
          rowsEn: [
            ['2xx', 'Success', '200 OK, 201 Created', 'Parse body, continue'],
            ['3xx', 'Redirect', '301, 302', 'Follow the redirect or fix the URL'],
            ['4xx', 'YOUR side\'s error', '400 bad request, 401 auth, 403 forbidden, 404, 429 rate limit', 'READ the body — fix the request; for 429, wait + retry'],
            ['5xx', 'SERVER side\'s error', '500, 502, 503', 'Retry with backoff — not the request\'s fault'],
          ],
        },
      },
      { headingEn: 'HOW — a request broken into parts', bodyEn: 'Every LLM API call, every HTTP tool, every curl in the labs follows this pattern: method + URL + headers + body → status + body.' },
      {
        headingEn: 'REST — a convention on top of HTTP',
        bodyEn: `REST is an API design style: **resources are URLs** (\`/users/42\`), **actions are methods** (GET reads, POST creates, DELETE removes), **state travels in the JSON body**.

- GET /tasks — list
- POST /tasks — create
- GET /tasks/7 — read one
- DELETE /tasks/7 — delete

Why is it popular? Stateless (each request is self-contained), standardized (everyone knows GET means read), and it reuses HTTP infrastructure.`,
      },
      {
        headingEn: 'FAILURE — classic integration errors',
        bodyEn: `- Sending a POST body but forgetting \`Content-Type: application/json\` → the server can't parse it.
- Treating 4xx like 5xx and retrying forever — a 401 will be a 401 no matter how many retries.
- Not reading the error response body — APIs usually return the specific reason in JSON (\`{"error":"rate_limit_exceeded","retry_after":20}\`).`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab CLI-09: use curl against mock endpoints — read status, headers, JSON bodies, and recognize 4xx/5xx errors.' },
    ],
    quizEn: [
      {
        promptEn: 'POST /api/tasks with a JSON body creates a task. If the server returns 201, it means?',
        optionsEn: ['Error', 'Created successfully — 2xx = OK, 201 specifically means "resource created"', 'Redirect', 'Auth needed'],
        explanationEn: '2xx = success; 201 Created = a new resource was created.',
      },
      {
        promptEn: 'A request returns 401 Unauthorized. Correct action?',
        optionsEn: [
          'Retry 10 times immediately',
          'Your side\'s error — check the Authorization header/API key; retrying without fixing stays 401',
          'Report a server error',
          'Ignore it'],
        explanationEn: '4xx = client-side error — you must FIX the request. Only 5xx/timeouts deserve blind retries.',
      },
      {
        promptEn: '429 Too Many Requests with header Retry-After: 30. The agent should?',
        optionsEn: [
          'Crash',
          'Retry immediately',
          'Wait ~30s then retry — respect the rate limit; if out of budget, return an error observation',
          'Switch to GET'],
        explanationEn: '429 is a "slow down" signal. Retry-After tells you how long to wait — the server said it explicitly.',
      },
      {
        promptEn: 'REST is a separate protocol, independent of HTTP.',
        explanationEn: 'REST is a design style ON TOP of HTTP: resource = URL, action = method, state via JSON body.',
      },
      {
        promptEn: 'A 200 response whose body is {"error": "invalid_model"}. The design problem?',
        optionsEn: [
          'No problem',
          'The API returns wrong statuses — code must check BOTH the status AND the body content, never trust status alone',
          'A network error',
          'Change the method'],
        explanationEn: 'Some (old/bad) APIs wrap errors inside a 200. Defensive client code: check status, THEN check body.',
      },
    ],
    conceptEn: [
      { definitionEn: 'The action verb: GET reads, POST creates/invokes, PUT/PATCH updates, DELETE removes.' },
      { definitionEn: 'The meaning group of a status code: 2xx ok, 3xx redirect, 4xx client error, 5xx server error.' },
      { definitionEn: 'Request/response metadata — Authorization, Content-Type, Retry-After.' },
      { definitionEn: 'Each request is self-contained — the server does not remember previous requests.' },
    ],
    projectConnectionEn: 'The LLM Client in the harness is an HTTP client: POST a prompt → receive JSON → translate to a decision. This lesson is the foundation for reading every future integration error.',
  },

  'm4-l2': {
    titleEn: 'Authentication & Environment Configuration',
    objectivesEn: [
      'Explain how an API key authenticates a request and why it must stay secret',
      'Separate config from code using environment variables and .env',
      'Apply the rule: never commit secrets',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `An API key leaked to public GitHub gets scanned by bots within MINUTES and used to call APIs on your account — real cases have lost thousands of dollars overnight.

The deeper reason: config (keys, URLs, model names, timeouts) **changes per environment** (dev/staging/prod), while code does not. Mixing the two = editing code to change environments = errors + leaked secrets.`,
      },
      {
        headingEn: 'WHAT',
        bodyEn: `- **API key / token**: a secret string the server issues — attached to requests (header \`Authorization: Bearer ...\`) to prove "who I am".
- **Environment variable (env var)**: a process variable set from outside the code — \`os.environ["LLM_API_KEY"]\`.
- **.env file**: defines env vars for local dev — convenient, but it is a file containing secrets.
- **.env.example**: a template with NO real values, safe to commit — tells others which variables are needed.
- **Secrets management**: how to store/distribute secrets safely — env vars, secret managers (Vault, AWS SM), never hardcoded.`,
      },
      { headingEn: 'HOW — reading config correctly', bodyEn: 'The standard flow: code reads env vars → a .env file loads env vars in dev (via dotenv/shell) → .env.example documents needed vars → .gitignore keeps .env out of git.' },
      {
        headingEn: 'Three layers of secret protection',
        bodyEn: `1. **Don't hardcode** — secrets live in env/config; code only reads.
2. **Don't commit** — .env goes in .gitignore; only .env.example reaches the repo.
3. **If leaked anyway** — revoke/rotate immediately; git history keeps the secret even if you delete it in a later commit (history must be purged).

Also distinguish: secrets (API keys — sensitive values) vs non-sensitive config (model name, timeout — still better via env for easy changes).`,
      },
      {
        headingEn: 'FAILURE — the ways secrets leak',
        bodyEn: `- Committing .env to git then making the repo public (the most common mistake — .env must be in .gitignore FROM THE START).
- Logging the whole config → the key gets printed into logs/traces. Mask it: only log "key present: true", never the value.
- Putting the key in client-side code (browser JS) — any user opens DevTools and sees it.
- Deleting the secret in a later commit — it still lives in history, bots can still read it. You must rotate the key.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab CLI-04: set/read env vars in the terminal, create .env.example, and add .env to .gitignore correctly — no real keys used.' },
    ],
    quizEn: [
      {
        promptEn: 'Why must API keys not be hardcoded in source code?',
        optionsEn: [
          'Hard to read',
          'Code gets committed/shared — a key in code is a public key; env vars separate the secret value from the code',
          'It is slower',
          'Python requires it'],
        explanationEn: 'Code travels everywhere (git, screenshots, copies). A secret in code = losing control over who sees it.',
      },
      {
        promptEn: 'What is the role of .env.example?',
        optionsEn: [
          'It holds the real secrets',
          'A template listing the REQUIRED env vars (without values) — committable, tells others what to set',
          'A backup of .env',
          'A test file'],
        explanationEn: '.env.example = a contract saying "you must set these variables" without exposing any values.',
      },
      {
        promptEn: 'You accidentally committed an API key to git. Is deleting it in the next commit enough?',
        optionsEn: [
          'Yes — it\'s deleted',
          'NO — the key remains in git history; you must revoke/rotate the key and treat it as leaked',
          'Yes if the repo is private',
          'Just force push'],
        explanationEn: 'Git keeps the entire history. Deleting in a new commit doesn\'t erase the past — treat it as leaked, rotate now.',
      },
      {
        promptEn: 'Printing `print(config)` for debugging, where config contains api_key, is fine because "only I see it".',
        explanationEn: 'Logs/traces get saved, shared, and read by others. Rule: log presence ("key set"), never values.',
      },
    ],
    conceptEn: [
      { definitionEn: 'A secret string proving identity to the server — attached to requests, guarded like a password.' },
      { definitionEn: 'A variable loaded from the process environment — separates config from code.' },
      { definitionEn: 'The env file for dev (never commit) vs the template listing variables (committable).' },
      { definitionEn: 'Revoking the old key + issuing a new one on suspected leaks — deleting from code is not enough.' },
    ],
    projectConnectionEn: 'The harness\'s CLI/Config reads LLM_API_KEY from env, fails clearly if missing, and never logs the value — exactly this lesson\'s pattern.',
  },

  'm4-l3': {
    titleEn: 'LLM API Integration',
    objectivesEn: [
      'Structure a chat request: model + messages (system/user/assistant)',
      'Manage context window and token usage consciously',
      'Handle rate limits, timeouts, and API errors systematically',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `The LLM API is the agent's "brain" — but it's not a normal function: it costs money per call, has rate limits, is nondeterministic, and sometimes returns garbage. Treat it as an expensive, untrustworthy external service, not a library.

Your LLM Client design will determine: how much each run costs, how fast or slow it is, and whether the agent recovers when the API falls over.`,
      },
      {
        headingEn: 'WHAT — structure of a chat request',
        bodyEn: `- **model**: the model name — \`"gpt-4o-mini"\`. Changing models = changing an env var, not code.
- **messages**: a list of conversation turns — each has a **role** + **content**:
  - \`system\`: the rules — role, required output format, available tools. Always first.
  - \`user\`: input/task — the agent's task, or an observation fed back.
  - \`assistant\`: the model's previous turns — included in history so it "remembers".
- **temperature**: randomness (0 = as deterministic as possible — use for agents).
- **max_tokens**: output length cap.`,
      },
      { headingEn: 'HOW — the LLMClient adapter', bodyEn: 'The adapter wraps the provider API into an internal interface: classify errors by status (429/5xx retry, 4xx don\'t), exponential backoff, bounded attempts — honoring the "error as data" contract.' },
      {
        headingEn: 'Context window & tokens — finite resources',
        tableEn: {
          headerEn: ['Concept', 'Meaning', 'Consequence for agents'],
          rowsEn: [
            ['Context window', 'Max tokens the model "sees" at once (~128k)', 'Long histories must be trimmed/summarized'],
            ['Input tokens', 'Prompt + messages sent up', 'Longer = pricier — sending entire log files burns money'],
            ['Output tokens', 'What the model generates', 'max_tokens can cut output off — broken JSON'],
            ['Rate limit', 'Requests/tokens per minute', '429 on overflow — must back off'],
            ['Nondeterminism', 'Same input can yield different output', 'Never hardcode exact expected output'],
          ],
        },
      },
      {
        headingEn: 'Building messages for the agent loop',
        bodyEn: `Each iteration, you assemble a new request:

\`\`\`
[system]  "You are an agent. Reply only with JSON: {"type":"tool_call",...} or {"type":"final_answer",...}.
           Tools: read_file(path), write_file(path,content), list_dir(path)"
[user]    "Task: count files in /data"
[assistant] {"type":"tool_call","tool":"list_dir","args":{"path":"/data"}}
[user]    "observation: {"ok":true,"entries":["a.txt","b.txt"]}"
[user]    "Continue. If done, return final_answer."
\`\`\`

Observations go in as user messages — that's how the LLM "sees" tool results and adjusts the next step.`,
      },
      {
        headingEn: 'FAILURE — LLM integration gone wrong',
        bodyEn: `- Not setting temperature=0 → unpredictable output, format jumps around.
- Stuffing whole large files into the prompt → context overflow/token burn — send only the relevant part.
- Trusting the response → the LLM can return broken JSON, invent tools, claim falsehoods — always validate.
- No budget → an infinite loop where every iteration is a call = a big bill.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab CLI-09 calls a mock LLM endpoint; the python lab below has you build a decision-parser — the two halves of the same integration.' },
    ],
    quizEn: [
      {
        promptEn: 'The role of a message with role="system"?',
        optionsEn: [
          'A question from the user',
          'The session\'s rules: role, required format, tool list — placed first',
          'A tool result',
          'An API error'],
        explanationEn: 'The system prompt = the session contract — the model follows it every turn.',
      },
      {
        promptEn: 'Why feed observations in as user messages?',
        optionsEn: [
          'For looks',
          'So the LLM "sees" tool results and decides the next step — this is the agent loop\'s feedback mechanism',
          'Required by the API',
          'For logging'],
        explanationEn: 'Observations in the history = the agent\'s memory. The LLM reads them → picks the next action with evidence.',
      },
      {
        promptEn: 'Why set temperature=0 for agents?',
        optionsEn: [
          'It is faster',
          'Less randomness → more consistent/predictable output format for a system that must parse it exactly',
          'It is cheaper',
          'More factually accurate'],
        explanationEn: 'Agents need predictable output (schema-valid JSON) — high temperature = format jumping around.',
      },
      {
        promptEn: 'Conversation history exceeds the context window. Correct strategy?',
        optionsEn: [
          'Give up',
          'Send it all — the model copes',
          'Trim/summarize old history, keep system + task + the most recent turns',
          'Shut the agent down'],
        explanationEn: 'Context is a budget: keep the important parts (system, task, recent), compress the old (summarize).',
      },
      {
        promptEn: 'Because the LLM is "smart AI", its output needs no validation.',
        explanationEn: 'The LLM is an untrustworthy source: it can return broken JSON, invent tools, state falsehoods. All output goes through parse+validate.',
      },
    ],
    conceptEn: [
      { termEn: 'Messages (system/user/assistant)', definitionEn: 'The conversation-turn structure — system sets the rules, user/assistant carry the flow.' },
      { definitionEn: 'The token budget the model can see — history must fit, else summarize.' },
      { termEn: 'Rate limit / 429', definitionEn: 'An API speed limit — you must back off, not blindly retry.' },
      { definitionEn: 'Output randomness — 0 for agents needing stable formats.' },
    ],
    projectConnectionEn: 'The harness\'s LLM Client is exactly this adapter: build messages from state, POST, classify errors, return a decision dict. Milestone ms4 codes it.',
  },

  'm4-l4': {
    titleEn: 'Structured Output & Function Calling',
    objectivesEn: [
      'Define a schema for model output and validate it',
      'Understand function/tool calling: the model EMITS a tool_call, your code EXECUTES it',
      'Handle invalid responses: broken JSON, wrong schema, nonexistent tools',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `An agent needs machine-readable output, not prose. "I will read config.json" can't be executed; \`{"type":"tool_call","tool":"read_file","args":{"path":"config.json"}}\` can be parsed and run by the executor.

Structured output is the BRIDGE between the LLM (text, random, sometimes wrong) and the system (needing schema-correct dicts). It turns "AI answering" into "AI issuing structured commands".`,
      },
      {
        headingEn: 'WHAT',
        bodyEn: `- **Structured output**: forcing the model to return JSON matching a predefined schema — via the prompt or the API's response_format.
- **Schema**: a shape specification — which fields, what types, required or not. E.g. \`{type: "tool_call"|"final_answer", tool?: str, args?: dict, text?: str}\`.
- **Function/tool calling**: the model doesn't RUN tools — it EMITS a tool_call (name + args). Your code executes it and feeds the result back.
- **Validation**: checking output matches schema + is meaningful (does the tool exist? are args complete?) before use.
- **Tool call protocol**: a two-way contract — the model emits well-formed calls, the system returns well-formed observations.`,
      },
      { headingEn: 'HOW — parse + validate a decision from the LLM', bodyEn: 'Three validation layers: (1) does the JSON parse — even when the LLM wraps it in extra text; (2) does it match the schema; (3) is it meaningful (tool exists, args correct type). Each layer returns a different error — the LLM sees the specific failure next turn and self-corrects.' },
      { headingEn: 'The tool-calling loop' },
      {
        headingEn: 'FAILURE — LLM output is untrustworthy',
        bodyEn: `The LLM will: wrap JSON in \`\`\`json ... \`\`\` fences, add chatter before/after, invent tool names that don't exist, return args of wrong types, sometimes return completely broken JSON.

Never \`json.loads(response)\` and use it directly. Always: extract → parse → validate schema → validate semantics. Every error becomes an error observation with detail — the LLM self-corrects next turn.`,
      },
      {
        headingEn: 'PRACTICE — the full tool_call protocol',
        bodyEn: `The two-way contract you will implement:

- **Emit** (model → system): {"type":"tool_call","tool":"read_file","args":{"path":"a.txt"}}
- **Execute** (system): registry lookup → run → wrap the result
- **Return** (system → model): {"ok":true,"result":"contents"} or {"ok":false,"error":"..."}

The Python lab below has you code parse_decision running on real (simulated) LLM output. Milestone ms4: combine adapter + parser into a complete LLM Client.`,
      },
    ],
    quizEn: [
      {
        promptEn: 'In function calling, who actually runs the tool?',
        optionsEn: [
          'The LLM itself',
          'The LLM only EMITS a tool_call (name + args); system code executes it and feeds the result back',
          'The user',
          'The API runs it automatically'],
        explanationEn: 'The LLM is a text generator — it describes what to do; your executor does it.',
      },
      {
        promptEn: 'The LLM returns: "Sure! Here is the result: {"type":"tool_call","tool":"read_file","args":{"path":"a.txt"}}". How to handle?',
        optionsEn: [
          'Report an error',
          'Extract the JSON part (find { → rfind }), parse, validate — LLMs often wrap JSON in text',
          'json.loads the whole string',
          'Ignore it'],
        explanationEn: 'Robust extraction: slice from first { to last } then parse — don\'t expect perfectly clean JSON from an LLM.',
      },
      {
        promptEn: 'The LLM emits a tool_call for "delete_everything", not in the registry. Action?',
        optionsEn: [
          'Run it anyway',
          'Return an error observation {unknown_tool, valid:[...]} — the LLM sees it next turn and picks a real tool',
          'Crash',
          'Create that tool'],
        explanationEn: 'Semantic validation: the tool name must exist in the registry. An error carrying the valid list helps the LLM self-correct.',
      },
      {
        promptEn: 'Validating LLM output only requires checking the JSON parses.',
        explanationEn: 'Parsing ≠ valid. You also need schema (right type? required fields?) and semantics (tool exists? args correct types?).',
      },
      {
        promptEn: 'Why describe the output format in the system prompt instead of expecting the LLM to "just know"?',
        optionsEn: [
          'Looks nicer',
          'The LLM cannot read your code — it only sees the prompt; the schema and tools must be spelled out in the system/user messages',
          'Required by the API',
          'No reason'],
        explanationEn: 'The prompt is the only contract between you and the model — format, tools, constraints must all be written there.',
      },
    ],
    conceptEn: [
      { definitionEn: 'Forcing the model to reply in a predefined JSON schema — machine-readable.' },
      { definitionEn: 'The contract: model emits {tool,args} → system executes → observation flows back.' },
      { definitionEn: 'Checking output matches shape + meaning before use — 3 layers: parse/schema/semantics.' },
      { definitionEn: 'The LLM inventing a nonexistent tool name — caught by semantic validation.' },
    ],
    projectConnectionEn: 'This is the other half of the LLM Client: the adapter calls the API (previous lesson) + the parser validates decisions (this lesson) = one component that takes a prompt and returns a safe decision.',
  },
};

applyEn(m4Lessons, EN);
