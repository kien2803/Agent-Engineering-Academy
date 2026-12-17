import type { Lesson } from './types';

// Module 6 — Operating Systems, Linux & Docker (authored, Vietnamese).

export const m6Lessons: Lesson[] = [
  {
    id: 'm6-l1', moduleId: 'm6', index: 1, minutes: 35, hasContent: true,
    title: 'Operating Systems, Processes & Runtime',
    objectives: [
      'Giải thích OS làm gì: quản lý tài nguyên, process, file, quyền',
      'Phân biệt process vs thread và vì sao agent chạy như một process',
      'Đọc exit code, stdout, stderr — ba kênh giao tiếp của chương trình',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Khi harness chạy một tool "đọc file", có một chuỗi sự kiện hệ điều hành bên dưới: process được tạo, xin quyền đọc file, OS kiểm tra, trả dữ liệu. Khi tool "chạy script", một process CON được spawn.

Hiểu OS giúp bạn trả lời: vì sao container cách ly được? vì sao process kill được? vì sao file không đọc được (permission)? — toàn bộ Module 6 dựng trên nền này.` },
      { type: 'text', heading: 'WHAT',
        body: `- **Operating System**: phần mềm quản lý phần cứng + cung cấp dịch vụ cho chương trình — CPU, memory, file, network, quyền.
- **Process**: một chương trình ĐANG CHẠY — có bộ nhớ riêng, PID riêng, quyền riêng. Agent của bạn = một process; mỗi tool chạy subprocess = process con.
- **Thread**: luồng thực thi TRONG process — chia sẻ bộ nhớ với nhau (khác process: cách ly).
- **Process lifecycle**: created → running → (blocked chờ I/O) → terminated. Kết thúc trả **exit code**.
- **Exit code**: 0 = thành công; ≠0 = lỗi. Cách chương trình "báo kết quả" cho cha.
- **stdin/stdout/stderr**: ba kênh — input vào, output chuẩn, output lỗi RIÊNG.` },
      { type: 'code', heading: 'HOW — exit code và 3 kênh',
        code: { lang: 'text', source: `$ python3 script.py
Hello!                          <- stdout (kênh 1)
Error: missing arg              <- stderr (kênh 2) — RIÊNG với stdout
$ echo $?                       <- exit code của lệnh vừa chạy
1                               <- !=0 nghĩa là lỗi

$ python3 script.py > out.txt 2> err.txt
                                <- stdout vào out.txt, stderr vào err.txt` },
        body: 'stdout vs stderr tách biệt để bạn redirect output ra file mà vẫn thấy lỗi. Exit code là "kết quả" process trả lại — agent kiểm tra nó để biết tool call thành công không.' },
      { type: 'table', heading: 'Vì sao process quan trọng cho agent',
        table: { header: ['Khái niệm', 'Ý nghĩa cho harness'],
          rows: [
            ['Process isolation', 'Process con crash không kéo agent chính chết — chạy tool an toàn'],
            ['Exit code', 'Tool call thành công? = exit code + output, không phải "không lỗi in ra"'],
            ['stdout/stderr tách', 'Tool output (stdout) khác với lỗi (stderr) — observation nên giữ riêng'],
            ['Kill/timeout', 'Process treo → kill nó — timeout của agent là kill process'],
            ['Environment', 'Env vars truyền config/secret cho process — cách agent nhận API key'],
          ] } },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE',
        body: `- Tool process treo mà không timeout → agent chờ mãi (cần kill sau timeout).
- Trộn stderr vào stdout → observation lẫn lỗi vào output làm LLM khó parse.
- Không check exit code → process "fail êm" (in ra lỗi nhưng exit 0? hoặc lỗi mà coi như ok).` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-07: dùng ps/kill trên process mô phỏng, đọc exit status và hiểu process lifecycle trong terminal.' },
    ],
    quiz: [
      { id: 'm6l1-q1', kind: 'mcq', level: 1,
        prompt: 'Process là gì?',
        options: [
          'Một file code',
          'Một chương trình ĐANG CHẠY — có bộ nhớ, PID, quyền riêng, cách ly với process khác',
          'Một luồng trong app',
          'Một function'],
        answer: 1,
        explanation: 'Program = file; process = program đang chạy. Thread khác: chia sẻ bộ nhớ trong cùng process.' },
      { id: 'm6l1-q2', kind: 'mcq', level: 1,
        prompt: 'Exit code 0 nghĩa là gì?',
        options: ['Lỗi', 'Thành công — ≠0 mới là lỗi; process "báo" kết quả qua exit code', 'Timeout', 'Không có gì'],
        answer: 1,
        explanation: 'Convention Unix: 0 = ok, khác 0 = các loại lỗi. Agent check nó sau mỗi tool call.' },
      { id: 'm6l1-q3', kind: 'mcq', level: 2,
        prompt: 'Vì sao stderr tách khỏi stdout?',
        options: [
          'Đẹp hơn',
          'Để redirect output ra file mà lỗi vẫn hiện — và agent tách "kết quả" khỏi "lỗi" trong observation',
          'Nhanh hơn',
          'Không có lý do'],
        answer: 1,
        explanation: 'Hai kênh riêng = output và lỗi không trộn — quan trọng khi parse output tool.' },
      { id: 'm6l1-q4', kind: 'mcq', level: 2,
        prompt: 'Agent spawn một tool process và nó treo (vòng lặp vô hạn bên trong). Xử lý?',
        options: [
          'Chờ mãi',
          'Timeout → kill process con — process cha (agent) vẫn sống và ghi timeout observation',
          'Khởi động lại máy',
          'Bỏ qua'],
        answer: 1,
        explanation: 'Process isolation: con treo → kill con, cha sống. Timeout-per-call là bounded execution.' },
    ],
    labIds: ['lab-cli-07'],
    concepts: [
      { term: 'Process', definition: 'Chương trình đang chạy — bộ nhớ/PID/quyền riêng, cách ly với process khác.' },
      { term: 'Exit code', definition: 'Số process trả khi kết thúc: 0=ok, ≠0=lỗi — cách "báo kết quả".' },
      { term: 'stdin/stdout/stderr', definition: 'Ba kênh I/O chuẩn — input, output, và kênh lỗi RIÊNG.' },
      { term: 'Process isolation', definition: 'Process con crash/treo không kéo cha chết — kill được độc lập.' },
    ],
    projectConnection: 'Mỗi tool call trong harness tương đương spawn process con: nó có env riêng, trả exit code, stdout/stderr riêng, và bị kill nếu quá timeout — mô hình vận hành thật của executor.',
  },

  {
    id: 'm6-l2', moduleId: 'm6', index: 2, minutes: 35, hasContent: true,
    title: 'Terminal & Command Line Fundamentals',
    objectives: [
      'Phân biệt terminal, shell, và OS — ba thứ hay bị nhầm',
      'Đọc một dòng lệnh: command + options + arguments',
      'Dùng pipes và redirection để nối lệnh vào nhau',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Terminal là cách kỹ sư "nói chuyện" với máy không qua GUI — và là cách agent của bạn thực thi tool (mỗi tool_call có thể là một lệnh shell). Không thành thạo CLI = không đọc được log, không debug được, không kiểm soát được môi trường chạy.` },
      { type: 'table', heading: 'WHAT — phân biệt ba khái niệm hay nhầm',
        table: { header: ['Khái niệm', 'Là gì', 'Ví dụ'],
          rows: [
            ['Terminal', 'Cửa sổ hiển thị text I/O — cái bạn NHÌN', 'Windows Terminal, iTerm, Virtual CLI trong app'],
            ['Shell', 'Chương trình ĐỌC lệnh và chạy — cái bạn GÕ vào', 'bash, zsh, powershell'],
            ['OS/Kernel', 'Phần thực sự quản lý tài nguyên bên dưới', 'Linux kernel'],
          ] } },
      { type: 'code', heading: 'HOW — giải phẫu một dòng lệnh',
        code: { lang: 'text', source: `$ grep -r "error" logs/ --include="*.log"
   │     │    │      │         │
   │     │    │      │         └─ option dài có giá trị
   │     │    │      └─ argument: đường dẫn
   │     │    └─ argument: chuỗi tìm
   │     └─ option ngắn (recursive)
   └─ command (chương trình)

# working directory: mọi lệnh chạy TỪ một thư mục hiện tại (cwd)
learner@aea:~/project$           <- prompt: user@host: cwd` },
        body: 'Mọi lệnh = command + options (flags đổi hành vi) + arguments (cái nó tác động lên). Prompt hiển thị cwd — bạn luôn biết "đang đứng ở đâu".' },
      { type: 'text', heading: 'Paths — relative vs absolute',
        body: `- **Absolute**: \`/home/learner/project/src/main.py\` — bắt đầu từ root \`/\`, đầy đủ.
- **Relative**: \`src/main.py\`, \`../tests/\`, \`./run.sh\` — tính từ cwd hiện tại.
- **~** = home directory (\`/home/learner\`). **.** = đây. **..** = thư mục cha.

Sai path = "file not found" dù file tồn tại — lỗi phổ biến nhất của người mới.` },
      { type: 'code', heading: 'Pipes & redirection — nối lệnh',
        code: { lang: 'text', source: `cmd1 | cmd2          # stdout của cmd1 -> stdin của cmd2
cat log.txt | grep error | wc -l   # đếm số dòng chứa "error"

cmd > file           # ghi stdout vào file (GHI ĐÈ)
cmd >> file          # NỐI THÊM vào cuối file
cmd 2> err.txt       # stderr vào file
cmd < in.txt         # đọc stdin từ file` },
        body: 'Pipes là "Unix philosophy": mỗi lệnh làm một việc, nối chúng lại thành pipeline. Đây là cách bạn build "tool" phức tạp từ lệnh đơn giản.' },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE',
        body: `- Nhầm relative/absolute path → "no such file" dù file tồn tại.
- \`>\` khi muốn \`>>\` → ghi đè mất nội dung cũ.
- Quên rằng lệnh chạy ở cwd hiện tại → file tạo ra ở thư mục không mong muốn.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-01 + CLI-07: điều hướng và thao tác trong terminal mô phỏng — dùng đúng pipes/redirection.' },
    ],
    quiz: [
      { id: 'm6l2-q1', kind: 'mcq', level: 1,
        prompt: 'Phân biệt terminal và shell?',
        options: [
          'Giống nhau',
          'Terminal = cửa sổ hiển thị I/O; shell = chương trình đọc+chạy lệnh bên trong nó',
          'Terminal chạy code',
          'Shell là màn hình'],
        answer: 1,
        explanation: 'Terminal là "mặt" (UI text), shell là "não" (interpreter). Bash là shell; Windows Terminal là terminal.' },
      { id: 'm6l2-q2', kind: 'mcq', level: 1,
        prompt: 'Trong `ls -la /home`, các phần là gì?',
        options: [
          '3 arguments',
          'ls=command, -la=options (flags), /home=argument',
          'ls=option',
          'Không có option'],
        answer: 1,
        explanation: 'command + options (bắt đầu - hoặc --) + arguments (mục tiêu).' },
      { id: 'm6l2-q3', kind: 'mcq', level: 2,
        prompt: '`cat errors.log | grep "timeout" | wc -l` làm gì?',
        options: [
          'Đếm file',
          'Đọc file → lọc dòng chứa "timeout" → đếm số dòng — pipeline 3 lệnh nối nhau',
          'Xóa dòng timeout',
          'In file'],
        answer: 1,
        explanation: 'Pipe | nối stdout lệnh này vào stdin lệnh kế — phép toán tổ hợp của CLI.' },
      { id: 'm6l2-q4', kind: 'truefalse', level: 2,
        prompt: '`echo x > file.txt` nối thêm "x" vào file.txt.',
        answer: false,
        explanation: '`>` GHI ĐÈ toàn bộ file. Nối thêm = `>>`.' },
    ],
    labIds: ['lab-cli-01', 'lab-cli-07'],
    concepts: [
      { term: 'Shell vs Terminal vs OS', definition: 'Shell đọc lệnh; terminal hiển thị; OS thực thi bên dưới.' },
      { term: 'cwd (working directory)', definition: 'Thư mục lệnh đang chạy từ — relative path tính từ đây.' },
      { term: 'Pipe |', definition: 'Nối stdout lệnh trước vào stdin lệnh sau — tổ hợp lệnh.' },
      { term: 'Redirection > >> <', definition: 'Ghi đè / nối thêm / đọc từ file — điều hướng I/O.' },
    ],
    projectConnection: 'Mỗi tool_call trong harness tương đương agent gõ một lệnh shell: command + args từ cwd workspace, output trả về là observation. CLI là "giao diện thật" của tool executor.',
  },

  {
    id: 'm6-l3', moduleId: 'm6', index: 3, minutes: 35, hasContent: true,
    title: 'Linux Filesystem & Permissions',
    objectives: [
      'Đọc cây thư mục Linux: root, home, các thư mục chuẩn',
      'Giải thích permission bits rwx và owner/group/other',
      'Đọc/chỉnh quyền file bằng chmod và hiểu ownership',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Mọi thứ trong Linux là file: config là file, log là file, device là file, process info ở /proc là file. Hiểu filesystem = hiểu Linux.

Và "Permission denied" là lỗi phổ biến nhất khi chạy tool trong agent — file không đọc được, script không chạy được, không phải vì nó hỏng mà vì QUYỀN không đủ.` },
      { type: 'text', heading: 'WHAT — cây thư mục chuẩn',
        body: `\`\`\`
/                    <- root — gốc của mọi thứ
├── home/learner/    <- home của user — workspace của bạn
│   └── project/
├── etc/             <- config hệ thống
├── var/log/         <- log
├── tmp/             <- tạm (xóa khi reboot)
├── usr/bin/         <- chương trình cài sẵn
└── proc/            <- process info (ảo — không phải file thật)
\`\`\`

Khác Windows: một cây duy nhất bắt đầu từ \`/\` — không có C:\\, D:\\. Mọi path tuyệt đối đều từ \`/\`.` },
      { type: 'code', heading: 'HOW — đọc permission bits',
        code: { lang: 'text', source: `$ ls -l script.sh
-rwxr-xr-- 1 learner users 1024 Jan 5 10:00 script.sh
 │└┬┘└┬┘└┬┘
 │ │  │  └─ other: r--  (chỉ đọc)
 │ │  └──── group: r-x  (đọc + chạy)
 │ └─────── owner: rwx  (đọc + ghi + chạy)
 └─ loại: - = file, d = directory

r=4 w=2 x=1  ->  chmod 755 = rwx r-x r-x  (owner full, còn lại đọc+chạy)
               chmod 600 = rw- --- ---  (chỉ owner đọc+ghi — cho file secret)` },
        body: 'Ba quyền × ba đối tượng: read(4) write(2) execute(1) cho owner/group/other. Script cần +x để chạy được; file secret cần 600 để chỉ owner đọc.' },
      { type: 'table', heading: 'Các lệnh filesystem quan trọng',
        table: { header: ['Lệnh', 'Việc', 'Ví dụ'],
          rows: [
            ['ls -l', 'Liệt kê + quyền + owner', 'ls -l src/'],
            ['chmod', 'Đổi quyền', 'chmod +x run.sh / chmod 600 .env'],
            ['find', 'Tìm file theo điều kiện', 'find . -name "*.py"'],
            ['du/df', 'Dung lượng', 'du -sh project/'],
            ['.env → 600', 'File secret chỉ owner đọc', 'chmod 600 .env'],
          ] } },
      { type: 'callout', calloutKind: 'err', heading: 'FAILURE — permission khiến agent fail',
        body: `- Script tool \`run.sh\` không có +x → "Permission denied" khi exec — phải chmod +x trước.
- .env để 644 → mọi user trên máy đọc được secret — phải 600.
- Agent chạy tool ghi vào thư mục không có quyền write → lỗi tưởng là code sai, thực ra là permission.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-07: ls -l để đọc permission, chmod để sửa một script không chạy được — pattern debug "permission denied" thật.' },
    ],
    quiz: [
      { id: 'm6l3-q1', kind: 'mcq', level: 1,
        prompt: 'Quyền `-rwxr-xr--` nghĩa là gì?',
        options: [
          'Ai cũng làm gì cũng được',
          'owner: đọc+ghi+chạy; group: đọc+chạy; other: chỉ đọc',
          'Chỉ owner đọc',
          'File hỏng'],
        answer: 1,
        explanation: 'rwx(owner) r-x(group) r--(other) = 754. Đọc từng bộ ba ký tự.' },
      { id: 'm6l3-q2', kind: 'mcq', level: 2,
        prompt: 'Script `run.sh` báo "Permission denied" khi chạy. Nguyên nhân khả dĩ?',
        options: [
          'File hỏng',
          'Thiếu quyền execute — cần `chmod +x run.sh` (script phải có x mới chạy được)',
          'Sai path',
          'Cần sudo luôn'],
        answer: 1,
        explanation: 'Đọc được ≠ chạy được. Execute bit (+x) riêng — lỗi kinh điển khi clone script mới.' },
      { id: 'm6l3-q3', kind: 'mcq', level: 2,
        prompt: 'File .env chứa API key nên có quyền nào?',
        options: ['777 — mọi người đủ quyền', '600 — chỉ owner đọc+ghi; che secret khỏi user khác', '644 — mặc định', '755'],
        answer: 1,
        explanation: 'Secret = chỉ owner đọc (600). 644 để lộ cho mọi user trên máy.' },
      { id: 'm6l3-q4', kind: 'truefalse', level: 1,
        prompt: 'Trong Linux, mỗi ổ đĩa có một cây thư mục riêng như C:\\ D:\\.',
        answer: false,
        explanation: 'Linux có MỘT cây từ root / — mọi thứ mount vào đâu đó dưới nó, không có drive letter.' },
    ],
    labIds: ['lab-cli-07'],
    concepts: [
      { term: 'rwx permission', definition: 'read/write/execute cho owner/group/other — mã 421 mỗi nhóm.' },
      { term: 'chmod', definition: 'Đổi permission — +x cho script, 600 cho secret.' },
      { term: 'Owner/Group/Other', definition: 'Ba đối tượng phân quyền — chủ file, nhóm của nó, mọi người khác.' },
      { term: 'Execute bit', definition: 'Quyền x — file phải có nó mới chạy như chương trình.' },
    ],
    projectConnection: 'Khi agent chạy tool trong workspace, "Permission denied" thường là vấn đề quyền — không phải code sai. Executor cần phân biệt lỗi permission (không retry) khỏi lỗi khác.',
  },

  {
    id: 'm6-l4', moduleId: 'm6', index: 4, minutes: 35, hasContent: true,
    title: 'Processes, Environment & Execution',
    objectives: [
      'Dùng ps để xem process đang chạy và kill để dừng chúng',
      'Giải thích env vars truyền config vào process lúc khởi động',
      'Hiểu background process và timeout như cơ chế điều khiển execution',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Agent của bạn = một process gọi process con (tool). Kiểm soát execution = kiểm soát process: xem nó chạy không (ps), dừng nó khi treo (kill), cấp config cho nó (env), giới hạn thời gian nó (timeout).

Đây là cầu nối giữa "agent loop trừu tượng" và "thứ thực sự chạy trên máy".` },
      { type: 'code', heading: 'WHAT — kiểm soát process',
        code: { lang: 'text', source: `$ ps aux                 # liệt kê mọi process: PID, owner, CPU%, lệnh
  learner  4521  python3 agent.py
  learner  4522  node server.js

$ kill 4522              # gửi SIGTERM — "xin hãy dừng" (dọn dẹp được)
$ kill -9 4522           # SIGKILL — giết ngay (KHÔNG dọn dẹp — phương án cuối)

$ ./run.sh &             # & = chạy NGẦM (background) — shell trả lại ngay
$ jobs                   # các job background của shell này` },
        body: 'kill mặc định gửi SIGTERM (tử tế — process dọn được). -9 là SIGKILL giết cứng — chỉ khi SIGTERM không hiệu quả. & chạy ngầm để shell không bị khóa.' },
      { type: 'code', heading: 'HOW — env vars vào process',
        code: { lang: 'text', source: `# env var là cách truyền config/secret vào process — không qua file/code
$ LLM_API_KEY=sk-xxx TIMEOUT=30 python3 agent.py
                              # process con đọc os.environ["LLM_API_KEY"]

$ export MODE=debug          # export = biến này truyền cho process con
$ env | grep MODE            # xem env hiện tại
MODE=debug` },
        body: 'Env vars là "arguments của môi trường": code không đổi, giá trị đổi theo môi trường. Agent nhận API key qua env — không hardcode.' },
      { type: 'text', heading: 'Timeout = kill sau N giây',
        body: `Timeout thực chất là: spawn process → chờ tối đa T → nếu chưa xong thì kill. Agent executor làm y hệt cho mỗi tool_call:

\`\`\`
process = spawn(tool_call)
result = wait(process, timeout=30s)
if not result.done:
    kill(process)              # quá timeout → giết
    return {"ok": False, "error": "timeout"}
\`\`\`

Đây là bounded execution ở tầng process — chốt chặn cho tool treo.` },
      { type: 'callout', calloutKind: 'err', heading: 'FAILURE',
        body: `- kill -9 luôn → process không dọn (file đang ghi dở, socket mở) — dùng SIGTERM trước.
- Quên export → process con không thấy biến (chỉ export mới truyền xuống con).
- Process ngầm (\`&\`) rồi quên → chạy nền đốt tài nguyên, không ai giám sát.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-07: ps/kill trên process mô phỏng + đọc env — kiểm soát execution trong terminal.' },
    ],
    quiz: [
      { id: 'm6l4-q1', kind: 'mcq', level: 1,
        prompt: '`kill 1234` (không -9) gửi gì?',
        options: [
          'Giết ngay',
          'SIGTERM — yêu cầu dừng tử tế, process được cơ hội dọn dẹp (đóng file, flush)',
          'Pause',
          'Restart'],
        answer: 1,
        explanation: 'SIGTERM = "hãy kết thúc đàng hoàng". SIGKILL (-9) = giết cứng không cho dọn — phương án cuối.' },
      { id: 'm6l4-q2', kind: 'mcq', level: 2,
        prompt: 'Vì sao phải `export` một biến để process con thấy nó?',
        options: [
          'export làm nhanh hơn',
          'Chỉ biến được export mới truyền xuống môi trường của process con — biến thường ở trong shell hiện tại',
          'export = global',
          'Không cần export'],
        answer: 1,
        explanation: 'Env var là cơ chế "config từ cha sang con" — export đánh dấu biến nào được kế thừa.' },
      { id: 'm6l4-q3', kind: 'mcq', level: 2,
        prompt: 'Timeout một tool call thực chất là gì?',
        options: [
          'Chờ lâu hơn',
          'Spawn process → chờ tối đa T → kill nếu chưa xong — bounded execution ở tầng process',
          'Ghi log',
          'Retry'],
        answer: 1,
        explanation: 'Timeout = "kill sau N giây nếu chưa xong" — biến treo-vô-hạn thành lỗi hữu-hạn.' },
      { id: 'm6l4-q4', kind: 'truefalse', level: 2,
        prompt: 'Chạy lệnh với `&` ở cuối đưa nó sang background — shell không bị khóa.',
        answer: true,
        explanation: 'cmd & = process chạy ngầm, shell trả prompt ngay — đúng cho server/daemon. Nhớ quản lý (jobs/kill).' },
    ],
    labIds: ['lab-cli-07', 'lab-cli-04'],
    concepts: [
      { term: 'SIGTERM vs SIGKILL', definition: 'Yêu-cầu-dừng (dọn được) vs giết-ngay (không dọn) — thử TERM trước.' },
      { term: 'export', definition: 'Đánh dấu env var truyền xuống process con — cơ chế truyền config.' },
      { term: 'Background (&)', definition: 'Chạy ngầm, shell trả prompt — cho server/daemon.' },
      { term: 'Timeout→kill', definition: 'Chờ T giây rồi kill nếu chưa xong — biến treo thành lỗi.' },
    ],
    projectConnection: 'Executor của harness quản lý process con đúng cách này: spawn với env, chờ có timeout, kill khi treo, đọc exit code — toàn bộ là process management.',
  },

  {
    id: 'm6-l5', moduleId: 'm6', index: 5, minutes: 40, hasContent: true,
    title: 'Docker Architecture',
    objectives: [
      'Phân biệt image vs container — "bản thiết kế" vs "thể đang chạy"',
      'Đọc một Dockerfile: base image, copy, install, cmd',
      'Giải thích ports, volumes, env vars — ba cách container giao tiếp thế giới ngoài',
    ],
    sections: [
      { type: 'text', heading: 'WHY',
        body: `Vấn đề Docker giải: "chạy được trên máy tôi" ≠ chạy được trên máy khác — khác OS, khác version Python, thiếu dependency. Docker đóng gói app + TOÀN BỘ môi trường vào một đơn vị di động.

Với agent: bạn muốn tool call chạy trong môi trường CÁCH LY — không cho nó đụng filesystem thật, giới hạn tài nguyên, xóa sạch sau khi xong. Đó chính xác là thứ container cung cấp.` },
      { type: 'text', heading: 'WHAT — image vs container',
        body: `- **Image**: bản thiết kế BẤT BIẾN — OS mini + code + dependencies, đóng băng. Như file .iso / class.
- **Container**: một THỂ ĐANG CHẠY của image — có process, filesystem riêng, tài nguyên riêng. Như object/instance.
- **Dockerfile**: công thức build image — từng dòng là một layer.
- **Layer**: mỗi lệnh Dockerfile tạo một layer cache được — đổi code không rebuild lại dependencies.
- **Registry**: kho image — Docker Hub. Build local hoặc pull.` },
      { type: 'code', heading: 'HOW — giải phẫu Dockerfile',
        code: { lang: 'dockerfile', source: `FROM python:3.11-slim          # base image: OS mini + Python sẵn
WORKDIR /app                     # cwd bên trong container
COPY requirements.txt .          # copy deps TRƯỚC (layer cache)
RUN pip install -r requirements.txt   # build-time: cài deps
COPY . .                         # copy code SAU (đổi code không cài lại deps)
ENV PYTHONUNBUFFERED=1           # env var trong container
EXPOSE 8000                      # cổng container lắng nghe
CMD ["python", "main.py"]        # lệnh khi container khởi động` },
        body: 'Thứ tự quan trọng: deps trước, code sau — vì code đổi thường xuyên còn deps ít đổi, Docker cache layer deps → build lại nhanh. Đảo ngược = mỗi lần sửa code cài lại hết deps.' },
      { type: 'code', heading: 'Container giao tiếp ngoài qua 3 kênh',
        code: { lang: 'bash', source: `# PORTS: container trong "hộp" riêng — phải map cổng ra ngoài
docker run -p 8080:8000 img        # host:8080 -> container:8000

# VOLUMES: mount thư mục/file host vào container — data sống qua container chết
docker run -v /host/data:/app/data img

# ENV: truyền config/secret vào container
docker run -e API_KEY=xxx img

# Lệnh vận hành cơ bản:
docker build -t myimg .            # build image từ Dockerfile
docker images                      # liệt kê image
docker ps                          # container ĐANG chạy
docker logs <c>                    # stdout của container
docker stop <c> / docker rm <c>` },
        body: 'Container cách ly theo mặc định — mọi giao tiếp với ngoài phải được CHO PHÉP rõ: -p cho network, -v cho filesystem, -e cho env.' },
      { type: 'callout', calloutKind: 'warn', heading: 'FAILURE — hiểu sai container',
        body: `- Container KHÔNG phải VM nhẹ — nó chia sẻ kernel host, chỉ cách ly bằng namespace/cgroup → nhẹ hơn VM nhiều.
- Ghi data vào container rồi rm → mất hết — data cần giữ phải qua volume.
- Quên -p → service trong container không thể truy cập từ ngoài.
- Image "latest" không cố định → build hôm nay khác ngày mai — pin version.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-08: build/run/logs/stop một container MÔ PHỎNG — thấy đủ workflow docker mà không cần Docker thật.' },
    ],
    quiz: [
      { id: 'm6l5-q1', kind: 'mcq', level: 1,
        prompt: 'Image vs container khác nhau thế nào?',
        options: [
          'Giống nhau',
          'Image = bản thiết kế bất biến (class); container = thể đang chạy của nó (instance)',
          'Container nhẹ hơn image',
          'Image chạy được'],
        answer: 1,
        explanation: 'Image:file::Container:process — một image có thể sinh nhiều container.' },
      { id: 'm6l5-q2', kind: 'mcq', level: 2,
        prompt: 'Vì sao COPY requirements.txt + RUN pip install đặt TRƯỚC COPY code?',
        options: [
          'Quy ước',
          'Docker cache theo layer: deps ít đổi nên cache được; đổi code chỉ rebuild layer cuối — đảo thứ tự = cài lại deps mỗi lần sửa',
          'Nhanh hơn lúc run',
          'Không quan trọng'],
        answer: 1,
        explanation: 'Layer caching là tối ưu build chính — đặt phần ít-đổi trước, phần hay-đổi sau.' },
      { id: 'm6l5-q3', kind: 'mcq', level: 2,
        prompt: 'Muốn data sống sót sau khi container bị xóa. Cách?',
        options: [
          'Ghi vào filesystem container',
          'Mount volume (-v /host:/container) — data trên host, container chết không mất',
          'docker commit',
          'Không được'],
        answer: 1,
        explanation: 'Filesystem trong container là ephemeral — xóa container = mất. Volume trỏ ra host = bền.' },
      { id: 'm6l5-q4', kind: 'truefalse', level: 3,
        prompt: 'Container là một máy ảo nhỏ.',
        answer: false,
        explanation: 'Container chia sẻ kernel host + cách ly bằng namespace/cgroup — nhẹ và khởi động nhanh hơn VM nhiều, không phải VM.' },
    ],
    labIds: ['lab-cli-08'],
    concepts: [
      { term: 'Image / Container', definition: 'Bản thiết kế bất biến / thể đang chạy — như class/instance.' },
      { term: 'Dockerfile layer', definition: 'Mỗi lệnh một layer cache — thứ tự quyết định hiệu quả rebuild.' },
      { term: 'Port mapping (-p)', definition: 'Cho phép traffic host:port → container:port — container cách ly mặc định.' },
      { term: 'Volume (-v)', definition: 'Mount filesystem host vào container — data bền qua vòng đời container.' },
    ],
    projectConnection: 'Harness production sẽ chạy tool trong container cách ly: workspace mount qua -v, config qua -e, giới hạn tài nguyên, xóa sau run — đúng mô hình bài này.',
  },

  {
    id: 'm6-l6', moduleId: 'm6', index: 6, minutes: 35, hasContent: true,
    title: 'Docker for Agent Execution',
    objectives: [
      'Thiết kế sandbox cho tool execution: cách ly, giới hạn, dọn dẹp',
      'Áp dụng resource limits và timeout cho container agent',
      'Vòng đời một "agent container": tạo → chạy → thu hoạch → hủy',
    ],
    sections: [
      { type: 'text', heading: 'WHY — vì sao tool call cần sandbox?',
        body: `Khi LLM sinh tool_call "chạy lệnh X", bạn đang chạy code không hoàn toàn kiểm soát được. Cho nó chạy trực tiếp trên máy = rủi ro: xóa file hệ thống, đọc secret, cài malware, fork bomb.

Container là "phòng thí nghiệm" cho tool call: filesystem riêng (chỉ thấy workspace mount vào), network có thể tắt, tài nguyên giới hạn, và xóa sạch sau khi xong — dấu vết không đọng.` },
      { type: 'code', heading: 'WHAT — vòng đời một execution container',
        code: { lang: 'bash', source: `# 1. TẠO với giới hạn — cách ly + bounded từ đầu
docker run -d --name agent-task-42 \\
    -v /host/workspace/task42:/workspace \\   # chỉ thấy workspace này
    -e TASK_ID=42 \\                          # config qua env
    --memory=512m --cpus=1 \\                 # giới hạn tài nguyên
    --network=none \\                         # không ra internet
    --read-only \\                            # filesystem chỉ-đọc (workspace là exception)
    harness-agent:latest

# 2. CHẠY + theo dõi
docker logs agent-task-42          # stdout của tool execution
docker wait agent-task-42          # chờ kết thúc (hoặc timeout + stop)

# 3. THU HOẠCH — đọc output từ workspace
# (container ghi result vào /workspace/out/)

# 4. HỦY — dọn sạch, không đọng dấu
docker stop agent-task-42 && docker rm agent-task-42` },
        body: 'Mỗi run = một container tạo-xong-hủy. Cách ly bằng --network=none + --read-only + -v chỉ workspace; bounded bằng --memory/--cpus + timeout ở docker wait.' },
      { type: 'table', heading: 'Các chốt chặn an toàn cho agent container',
        table: { header: ['Chốt chặn', 'Lệnh', 'Chặn gì'],
          rows: [
            ['Filesystem', '-v chỉ workspace + --read-only', 'Không đọc/ghi lung tung trên host'],
            ['Network', '--network=none', 'Không gọi ra ngoài (trừ khi tool cần — thì whitelist)'],
            ['Tài nguyên', '--memory, --cpus', 'Fork bomb / vòng lặp đốt CPU'],
            ['Thời gian', 'timeout + docker stop', 'Treo vô hạn'],
            ['Dọn dẹp', 'docker rm sau run', 'Rác tích lũy, dấu vết run trước'],
          ] } },
      { type: 'text', heading: 'HOW — executor + container trong harness',
        body: `Khi executor nhận tool_call "chạy code", nó không chạy trên host mà:

1. Sinh workspace dir cho run (mount vào container).
2. Spawn container với đủ chốt chặn trên.
3. Đợi kết quả (timeout → stop → error observation "timeout").
4. Đọc output từ workspace → observation.
5. rm container — môi trường sạch cho run sau.

Đây là cách các hệ thống agent thật (code interpreter, sandbox) vận hành — cách ly từng thực thi.` },
      { type: 'callout', calloutKind: 'err', heading: 'FAILURE — sandbox hở',
        body: `- Mount cả / vào container → "sandbox" chỉ là danh nghĩa.
- Không giới hạn memory → một tool fork bomb làm chết host.
- Quên docker rm → hàng trăm container rác, đĩa đầy.
- Cho network mở khi tool không cần → agent có thể gọi lung tung.` },
      { type: 'callout', calloutKind: 'info', heading: 'PRACTICE',
        body: 'Lab CLI-08 + CLI-10: thực hành đầy đủ vòng đời container trong mô phỏng — build, run có env, đọc logs, stop, rm.' },
    ],
    quiz: [
      { id: 'm6l6-q1', kind: 'mcq', level: 2,
        prompt: 'Vì sao tool execution nên chạy trong container thay vì trực tiếp trên host?',
        options: [
          'Nhanh hơn',
          'Cách ly: tool (có thể do LLM sinh) chỉ thấy workspace mount, không đụng filesystem/secret host, xóa sạch sau',
          'Đẹp hơn',
          'Bắt buộc'],
        answer: 1,
        explanation: 'Tool_call là code không kiểm soát hoàn toàn — sandbox biến "rủi ro hệ thống" thành "rủi ro trong một hộp".' },
      { id: 'm6l6-q2', kind: 'mcq', level: 2,
        prompt: '--network=none trong container tool làm gì?',
        options: [
          'Tăng tốc',
          'Ngắt internet — tool không gọi ra ngoài, chống exfiltrate data hoặc gọi lung tung',
          'Tiết kiệm RAM',
          'Không tác dụng'],
        answer: 1,
        explanation: 'Principle of least privilege: tool không cần network → không cho. Chỉ mở khi thực sự cần + whitelist.' },
      { id: 'm6l6-q3', kind: 'mcq', level: 3,
        prompt: 'Tool trong container đốt hết RAM (memory leak). Chốt chặn nào cứu host?',
        options: [
          'Nhiều RAM hơn',
          '--memory=512m — cgroup giới hạn; hết thì container bị giết, host sống',
          'Restart host',
          'Không cứu được'],
        answer: 1,
        explanation: 'Resource limits = bounded execution ở tầng container — chứa thiệt hại trong hộp.' },
      { id: 'm6l6-q4', kind: 'truefalse', level: 2,
        prompt: 'Container nên được tái sử dụng giữa các run để tiết kiệm.',
        answer: false,
        explanation: 'Mỗi run = container mới → môi trường sạch, không dấu vết run trước. Container ephemeral là tính năng.' },
    ],
    labIds: ['lab-cli-08', 'lab-cli-10'],
    concepts: [
      { term: 'Sandbox', definition: 'Môi trường cách ly cho code không-tin-được: fs/network/tài nguyên bị khóa.' },
      { term: 'Least privilege', definition: 'Chỉ cấp quyền tối thiểu tool cần — mặc định khóa, mở có chọn.' },
      { term: 'Resource limit (--memory/--cpus)', definition: 'cgroup giới hạn — chứa thiệt hại trong container.' },
      { term: 'Ephemeral container', definition: 'Container sống một run rồi hủy — môi trường luôn sạch.' },
    ],
    projectConnection: 'Milestone ms6: thiết kế execution environment — workspace mount, env config, resource limit, timeout, dọn dẹp. Đây là cách harness "chạy tool an toàn" ở production.',
  },
];

// ── English translations ──────────────────────────────────────
import { applyEn, type LessonEn } from './i18n';

const EN: Record<string, LessonEn> = {
  'm6-l1': {
    titleEn: 'Operating Systems, Processes & Runtime',
    objectivesEn: [
      'Explain what an OS does: manages resources, processes, files, permissions',
      'Distinguish process vs thread and why an agent runs as a process',
      'Read exit code, stdout, stderr — a program\'s three communication channels',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `When the harness runs a "read file" tool, a chain of OS events happens underneath: a process is created, requests file-read permission, the OS checks, data returns. When a tool "runs a script", a CHILD process is spawned.

Understanding the OS answers: why can a container isolate? why can a process be killed? why can't a file be read (permission)? — all of Module 6 builds on this foundation.`,
      },
      {
        headingEn: 'WHAT',
        bodyEn: `- **Operating System**: software managing hardware + providing services to programs — CPU, memory, files, network, permissions.
- **Process**: a program RUNNING — has its own memory, PID, permissions. Your agent = a process; each tool running a subprocess = a child process.
- **Thread**: an execution stream INSIDE a process — shares memory with siblings (unlike processes: isolated).
- **Process lifecycle**: created → running → (blocked on I/O) → terminated. Ends by returning an **exit code**.
- **Exit code**: 0 = success; ≠0 = error. How a program "reports its result" to its parent.
- **stdin/stdout/stderr**: three channels — input in, standard output, and a SEPARATE error channel.`,
      },
      { headingEn: 'HOW — exit codes and the 3 channels', bodyEn: 'stdout and stderr are separate so you can redirect output to a file while still seeing errors. The exit code is the "result" a process returns — the agent checks it to know whether a tool call succeeded.' },
      {
        headingEn: 'Why processes matter for agents',
        tableEn: {
          headerEn: ['Concept', 'Meaning for the harness'],
          rowsEn: [
            ['Process isolation', 'A child process crash doesn\'t take the main agent down — tools run safely'],
            ['Exit code', 'Did the tool call succeed? = exit code + output, not "no error printed"'],
            ['stdout/stderr split', 'Tool output (stdout) differs from errors (stderr) — observations should keep them apart'],
            ['Kill/timeout', 'A hung process → kill it — an agent\'s timeout is killing a process'],
            ['Environment', 'Env vars pass config/secrets to a process — how the agent receives API keys'],
          ],
        },
      },
      {
        headingEn: 'FAILURE',
        bodyEn: `- A tool process hangs with no timeout → the agent waits forever (needs a kill after timeout).
- Mixing stderr into stdout → observations blend errors into output, making LLM parsing hard.
- Not checking exit codes → a process "fails quietly" (prints an error but exits 0? or errors treated as ok).`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab CLI-07: use ps/kill on simulated processes, read exit status, and understand process lifecycle in the terminal.' },
    ],
    quizEn: [
      {
        promptEn: 'What is a process?',
        optionsEn: [
          'A code file',
          'A RUNNING program — has its own memory, PID, permissions, isolated from other processes',
          'A thread in an app',
          'A function'],
        explanationEn: 'Program = file; process = a running program. Threads differ: they share memory inside one process.',
      },
      {
        promptEn: 'What does exit code 0 mean?',
        optionsEn: ['Error', 'Success — non-zero is an error; a process "reports" its result via the exit code', 'Timeout', 'Nothing'],
        explanationEn: 'Unix convention: 0 = ok, non-zero = various errors. The agent checks it after every tool call.',
      },
      {
        promptEn: 'Why is stderr separate from stdout?',
        optionsEn: [
          'Looks nicer',
          'So you can redirect output to a file while errors still show — and the agent separates "result" from "error" in observations',
          'Faster',
          'No reason'],
        explanationEn: 'Two separate channels = output and errors don\'t mix — critical when parsing tool output.',
      },
      {
        promptEn: 'The agent spawns a tool process and it hangs (internal infinite loop). Handling?',
        optionsEn: [
          'Wait forever',
          'Timeout → kill the child process — the parent (agent) stays alive and records a timeout observation',
          'Reboot the machine',
          'Ignore it'],
        explanationEn: 'Process isolation: the child hangs → kill the child, the parent lives. Timeout-per-call is bounded execution.',
      },
    ],
    conceptEn: [
      { definitionEn: 'A running program — its own memory/PID/permissions, isolated from other processes.' },
      { definitionEn: 'The number a process returns at the end: 0=ok, ≠0=error — how it "reports the result".' },
      { definitionEn: 'Three standard I/O channels — input, output, and a SEPARATE error channel.' },
      { definitionEn: 'A child process crashing/hanging can\'t kill the parent — independently killable.' },
    ],
    projectConnectionEn: 'Each tool call in the harness equals spawning a child process: it has its own env, returns an exit code, separate stdout/stderr, and gets killed past timeout — the executor\'s real operating model.',
  },

  'm6-l2': {
    titleEn: 'Terminal & Command Line Fundamentals',
    objectivesEn: [
      'Distinguish terminal, shell, and OS — three often-confused things',
      'Read a command line: command + options + arguments',
      'Use pipes and redirection to chain commands',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `The terminal is how engineers "talk" to machines without a GUI — and how your agent executes tools (each tool_call may be a shell command). No CLI fluency = can't read logs, can't debug, can't control the runtime environment.`,
      },
      {
        headingEn: 'WHAT — three often-confused concepts',
        tableEn: {
          headerEn: ['Concept', 'What it is', 'Example'],
          rowsEn: [
            ['Terminal', 'The window displaying text I/O — what you SEE', 'Windows Terminal, iTerm, the Virtual CLI in this app'],
            ['Shell', 'The program READING and running commands — what you TYPE into', 'bash, zsh, powershell'],
            ['OS/Kernel', 'What actually manages resources underneath', 'Linux kernel'],
          ],
        },
      },
      { headingEn: 'HOW — anatomy of a command line', bodyEn: 'Every command = command + options (flags changing behavior) + arguments (what it acts on). The prompt shows cwd — you always know "where you\'re standing".' },
      {
        headingEn: 'Paths — relative vs absolute',
        bodyEn: `- **Absolute**: \`/home/learner/project/src/main.py\` — starts from root \`/\`, fully qualified.
- **Relative**: \`src/main.py\`, \`../tests/\`, \`./run.sh\` — computed from the current cwd.
- **~** = home directory (\`/home/learner\`). **.** = here. **..** = parent directory.

A wrong path = "file not found" even though the file exists — the most common beginner error.`,
      },
      { headingEn: 'Pipes & redirection — chaining commands', bodyEn: 'Pipes are the "Unix philosophy": each command does one thing, chain them into a pipeline. This is how you build complex "tools" from simple commands.' },
      {
        headingEn: 'FAILURE',
        bodyEn: `- Confusing relative/absolute paths → "no such file" though the file exists.
- \`>\` when you meant \`>>\` → overwriting old content.
- Forgetting commands run in the current cwd → files created in unintended directories.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Labs CLI-01 + CLI-07: navigate and operate inside a simulated terminal — using pipes/redirection correctly.' },
    ],
    quizEn: [
      {
        promptEn: 'Terminal vs shell?',
        optionsEn: [
          'Same thing',
          'Terminal = the window displaying I/O; shell = the program reading+running commands inside it',
          'The terminal runs code',
          'The shell is the screen'],
        explanationEn: 'The terminal is the "face" (text UI), the shell is the "brain" (interpreter). Bash is a shell; Windows Terminal is a terminal.',
      },
      {
        promptEn: 'In `ls -la /home`, what are the parts?',
        optionsEn: [
          '3 arguments',
          'ls=command, -la=options (flags), /home=argument',
          'ls=option',
          'No options'],
        explanationEn: 'command + options (starting with - or --) + arguments (targets).',
      },
      {
        promptEn: 'What does `cat errors.log | grep "timeout" | wc -l` do?',
        optionsEn: [
          'Counts files',
          'Reads the file → filters lines containing "timeout" → counts lines — a 3-command pipeline',
          'Deletes timeout lines',
          'Prints the file'],
        explanationEn: 'The pipe | connects one command\'s stdout into the next\'s stdin — the CLI\'s composition operator.',
      },
      {
        promptEn: '`echo x > file.txt` appends "x" to file.txt.',
        explanationEn: '`>` OVERWRITES the whole file. Appending = `>>`.',
      },
    ],
    conceptEn: [
      { definitionEn: 'The shell reads commands; the terminal displays them; the OS executes underneath.' },
      { definitionEn: 'The directory commands run from — relative paths resolve from here.' },
      { termEn: 'Pipe |', definitionEn: 'Connects one command\'s stdout into the next\'s stdin — command composition.' },
      { termEn: 'Redirection > >> <', definitionEn: 'Overwrite / append / read-from file — steering I/O.' },
    ],
    projectConnectionEn: 'Each tool_call in the harness is equivalent to the agent typing a shell command: command + args from the workspace cwd, output returned as an observation. The CLI is the tool executor\'s "real interface".',
  },

  'm6-l3': {
    titleEn: 'Linux Filesystem & Permissions',
    objectivesEn: [
      'Read the Linux directory tree: root, home, standard directories',
      'Explain permission bits rwx and owner/group/other',
      'Read/change file permissions with chmod and understand ownership',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `Everything in Linux is a file: configs are files, logs are files, devices are files, process info in /proc is a file. Understanding the filesystem = understanding Linux.

And "Permission denied" is the most common error when running tools in an agent — a file can't be read, a script can't run — not because it's broken but because PERMISSIONS are insufficient.`,
      },
      {
        headingEn: 'WHAT — the standard directory tree',
        bodyEn: `\`\`\`
/                    <- root — the origin of everything
├── home/learner/    <- the user's home — your workspace
│   └── project/
├── etc/             <- system config
├── var/log/         <- logs
├── tmp/             <- temp (wiped on reboot)
├── usr/bin/         <- installed programs
└── proc/            <- process info (virtual — not real files)
\`\`\`

Unlike Windows: a single tree starting at \`/\` — no C:\\, D:\\. Every absolute path begins at \`/\`.`,
      },
      { headingEn: 'HOW — reading permission bits', bodyEn: 'Three permissions × three parties: read(4) write(2) execute(1) for owner/group/other. A script needs +x to run; a secret file needs 600 so only the owner can read.' },
      {
        headingEn: 'Important filesystem commands',
        tableEn: {
          headerEn: ['Command', 'Job', 'Example'],
          rowsEn: [
            ['ls -l', 'List + permissions + owner', 'ls -l src/'],
            ['chmod', 'Change permissions', 'chmod +x run.sh / chmod 600 .env'],
            ['find', 'Find files by condition', 'find . -name "*.py"'],
            ['du/df', 'Disk usage', 'du -sh project/'],
            ['.env → 600', 'Secret file readable by owner only', 'chmod 600 .env'],
          ],
        },
      },
      {
        headingEn: 'FAILURE — permissions making the agent fail',
        bodyEn: `- A tool script \`run.sh\` lacking +x → "Permission denied" on exec — must chmod +x first.
- .env left at 644 → every user on the machine can read the secret — must be 600.
- The agent's tool writes to a directory without write permission → looks like a code bug, actually a permission problem.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab CLI-07: ls -l to read permissions, chmod to fix a script that won\'t run — the real "permission denied" debug pattern.' },
    ],
    quizEn: [
      {
        promptEn: 'What does `-rwxr-xr--` mean?',
        optionsEn: [
          'Everyone can do everything',
          'owner: read+write+execute; group: read+execute; other: read only',
          'Only owner can read',
          'The file is broken'],
        explanationEn: 'rwx(owner) r-x(group) r--(other) = 754. Read each triple of characters.',
      },
      {
        promptEn: 'The script `run.sh` reports "Permission denied" when run. Likely cause?',
        optionsEn: [
          'Broken file',
          'Missing execute permission — needs `chmod +x run.sh` (a script must have x to run)',
          'Wrong path',
          'Always needs sudo'],
        explanationEn: 'Readable ≠ runnable. The execute bit (+x) is separate — the classic error with freshly cloned scripts.',
      },
      {
        promptEn: 'A .env file containing an API key should have which permissions?',
        optionsEn: ['777 — everyone full', '600 — only owner reads+writes; shields the secret from other users', '644 — default', '755'],
        explanationEn: 'A secret = owner-read only (600). 644 exposes it to every user on the machine.',
      },
      {
        promptEn: 'In Linux, each drive has its own directory tree like C:\\ D:\\.',
        explanationEn: 'Linux has ONE tree from root / — everything mounts somewhere beneath it, no drive letters.',
      },
    ],
    conceptEn: [
      { definitionEn: 'read/write/execute for owner/group/other — a 421 code per group.' },
      { definitionEn: 'Change permissions — +x for scripts, 600 for secrets.' },
      { definitionEn: 'The three permission parties — the file\'s owner, its group, everyone else.' },
      { definitionEn: 'The x permission — a file needs it to run as a program.' },
    ],
    projectConnectionEn: 'When the agent runs tools in a workspace, "Permission denied" is usually a permission issue — not wrong code. The executor must distinguish permission errors (no retry) from others.',
  },

  'm6-l4': {
    titleEn: 'Processes, Environment & Execution',
    objectivesEn: [
      'Use ps to see running processes and kill to stop them',
      'Explain how env vars pass config into a process at startup',
      'Understand background processes and timeout as execution-control mechanisms',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `Your agent = a process calling child processes (tools). Controlling execution = controlling processes: see them running (ps), stop them when hung (kill), give them config (env), bound their time (timeout).

This is the bridge between "abstract agent loop" and "what actually runs on the machine".`,
      },
      { headingEn: 'WHAT — controlling processes', bodyEn: 'kill by default sends SIGTERM (polite — the process can clean up). -9 is SIGKILL, a hard kill — only when SIGTERM fails. & runs in the background so the shell isn\'t blocked.' },
      { headingEn: 'HOW — env vars into a process', bodyEn: 'Env vars are "arguments of the environment": the code doesn\'t change, values change per environment. The agent receives API keys via env — never hardcoded.' },
      {
        headingEn: 'Timeout = kill after N seconds',
        bodyEn: `A timeout is really: spawn a process → wait at most T → kill if unfinished. The agent executor does exactly this per tool_call:

\`\`\`
process = spawn(tool_call)
result = wait(process, timeout=30s)
if not result.done:
    kill(process)              # past timeout → kill it
    return {"ok": False, "error": "timeout"}
\`\`\`

This is bounded execution at the process layer — the backstop for hung tools.`,
      },
      {
        headingEn: 'FAILURE',
        bodyEn: `- Always kill -9 → the process can't clean up (half-written files, open sockets) — try SIGTERM first.
- Forgetting export → child processes don't see the variable (only exported vars are inherited).
- Backgrounding (\`&\`) then forgetting → a process burns resources unsupervised.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab CLI-07: ps/kill on simulated processes + reading env — controlling execution in the terminal.' },
    ],
    quizEn: [
      {
        promptEn: 'What does `kill 1234` (without -9) send?',
        optionsEn: [
          'An instant kill',
          'SIGTERM — a polite stop request, the process gets a chance to clean up (close files, flush)',
          'Pause',
          'Restart'],
        explanationEn: 'SIGTERM = "please finish properly". SIGKILL (-9) = hard kill with no cleanup — last resort.',
      },
      {
        promptEn: 'Why must a variable be `export`ed for a child process to see it?',
        optionsEn: [
          'export makes it faster',
          'Only exported variables are passed into the child process environment — regular vars stay in the current shell',
          'export = global',
          'No export needed'],
        explanationEn: 'Env vars are the "config from parent to child" mechanism — export marks which variables are inherited.',
      },
      {
        promptEn: 'What is a tool-call timeout, really?',
        optionsEn: [
          'Waiting longer',
          'Spawn a process → wait at most T → kill if unfinished — bounded execution at the process layer',
          'Writing a log',
          'A retry'],
        explanationEn: 'Timeout = "kill after N seconds if unfinished" — turns an infinite hang into a finite error.',
      },
      {
        promptEn: 'Running a command with `&` at the end sends it to the background — the shell isn\'t blocked.',
        explanationEn: 'cmd & = the process runs in the background, the shell returns the prompt immediately — right for servers/daemons. Remember to manage it (jobs/kill).',
      },
    ],
    conceptEn: [
      { termEn: 'SIGTERM vs SIGKILL', definitionEn: 'Request-to-stop (can clean up) vs instant-kill (no cleanup) — try TERM first.' },
      { definitionEn: 'Marks an env var for inheritance by child processes — the config-passing mechanism.' },
      { termEn: 'Background (&)', definitionEn: 'Runs detached, the shell returns the prompt — for servers/daemons.' },
      { termEn: 'Timeout→kill', definitionEn: 'Wait T seconds then kill if unfinished — turns a hang into an error.' },
    ],
    projectConnectionEn: 'The harness\'s Executor manages child processes exactly this way: spawn with env, wait with timeout, kill on hang, read the exit code — entirely process management.',
  },

  'm6-l5': {
    titleEn: 'Docker Architecture',
    objectivesEn: [
      'Distinguish image vs container — "blueprint" vs "running instance"',
      'Read a Dockerfile: base image, copy, install, cmd',
      'Explain ports, volumes, env vars — the three ways a container talks to the outside',
    ],
    sectionEn: [
      {
        headingEn: 'WHY',
        bodyEn: `The problem Docker solves: "works on my machine" ≠ works on another machine — different OS, different Python version, missing dependencies. Docker packages the app + its ENTIRE environment into one portable unit.

For agents: you want tool calls running in an ISOLATED environment — can't touch the real filesystem, limited resources, wiped clean afterward. That is exactly what a container provides.`,
      },
      {
        headingEn: 'WHAT — image vs container',
        bodyEn: `- **Image**: an IMMUTABLE blueprint — a mini OS + code + dependencies, frozen. Like an .iso file / a class.
- **Container**: a RUNNING INSTANCE of an image — has processes, its own filesystem, its own resources. Like an object/instance.
- **Dockerfile**: the recipe for building an image — each line is a layer.
- **Layer**: every Dockerfile command creates a cacheable layer — changing code doesn't rebuild dependencies.
- **Registry**: an image store — Docker Hub. Build locally or pull.`,
      },
      { headingEn: 'HOW — anatomy of a Dockerfile', bodyEn: 'Order matters: dependencies first, code after — because code changes often while deps rarely do; Docker caches the deps layer → fast rebuilds. Reversed order = reinstalling all deps on every code edit.' },
      { headingEn: 'A container talks to the outside via 3 channels', bodyEn: 'A container is isolated by default — every outside interaction must be explicitly ALLOWED: -p for network, -v for filesystem, -e for env.' },
      {
        headingEn: 'FAILURE — misunderstanding containers',
        bodyEn: `- A container is NOT a light VM — it shares the host kernel, isolated only by namespaces/cgroups → far lighter than a VM.
- Writing data inside a container then rm → everything lost — data that must persist goes through volumes.
- Forgetting -p → a service inside the container is unreachable from outside.
- The "latest" image tag isn't fixed → today's build differs from tomorrow's — pin versions.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Lab CLI-08: build/run/logs/stop a SIMULATED container — the full docker workflow without real Docker.' },
    ],
    quizEn: [
      {
        promptEn: 'Image vs container?',
        optionsEn: [
          'The same',
          'Image = an immutable blueprint (class); container = a running instance of it (object)',
          'A container is lighter than an image',
          'An image can run'],
        explanationEn: 'Image:file::Container:process — one image can spawn many containers.',
      },
      {
        promptEn: 'Why does COPY requirements.txt + RUN pip install come BEFORE COPY code?',
        optionsEn: [
          'Convention',
          'Docker caches per layer: deps rarely change so they cache; changing code only rebuilds the last layer — reversing the order = reinstalling deps every edit',
          'Faster at run time',
          'Doesn\'t matter'],
        explanationEn: 'Layer caching is the main build optimization — put rarely-changing parts first, frequently-changing last.',
      },
      {
        promptEn: 'You want data to survive after the container is deleted. How?',
        optionsEn: [
          'Write into the container filesystem',
          'Mount a volume (-v /host:/container) — data lives on the host, container death loses nothing',
          'docker commit',
          'Impossible'],
        explanationEn: 'A container\'s filesystem is ephemeral — delete the container = lose it. A volume points at the host = durable.',
      },
      {
        promptEn: 'A container is a small virtual machine.',
        explanationEn: 'Containers share the host kernel + isolate via namespaces/cgroups — far lighter and faster than VMs; not a VM.',
      },
    ],
    conceptEn: [
      { termEn: 'Image / Container', definitionEn: 'The immutable blueprint / the running instance — like class/instance.' },
      { definitionEn: 'Each command one cached layer — order determines rebuild efficiency.' },
      { termEn: 'Port mapping (-p)', definitionEn: 'Allows host:port → container:port traffic — containers are isolated by default.' },
      { termEn: 'Volume (-v)', definitionEn: 'Mounts host filesystem into the container — data survives the container lifecycle.' },
    ],
    projectConnectionEn: 'A production harness runs tools inside isolated containers: workspace mounted via -v, config via -e, resource limits, removed after the run — exactly this lesson\'s model.',
  },

  'm6-l6': {
    titleEn: 'Docker for Agent Execution',
    objectivesEn: [
      'Design a sandbox for tool execution: isolation, limits, cleanup',
      'Apply resource limits and timeouts to agent containers',
      'The lifecycle of an "agent container": create → run → harvest → destroy',
    ],
    sectionEn: [
      {
        headingEn: 'WHY — why do tool calls need a sandbox?',
        bodyEn: `When the LLM emits a tool_call "run command X", you're running code you don't fully control. Running it directly on the machine = risk: deleting system files, reading secrets, installing malware, fork bombs.

A container is the "lab room" for tool calls: its own filesystem (sees only the mounted workspace), network can be off, resources limited, and wiped clean afterward — no residue.`,
      },
      { headingEn: 'WHAT — the lifecycle of an execution container', bodyEn: 'Each run = one container created-run-destroyed. Isolation via --network=none + --read-only + -v only-the-workspace; bounding via --memory/--cpus + timeout on docker wait.' },
      {
        headingEn: 'Safety backstops for agent containers',
        tableEn: {
          headerEn: ['Backstop', 'Command', 'Blocks what'],
          rowsEn: [
            ['Filesystem', '-v only the workspace + --read-only', 'Random reads/writes on the host'],
            ['Network', '--network=none', 'Calling out (unless the tool needs it — then whitelist)'],
            ['Resources', '--memory, --cpus', 'Fork bombs / CPU-burning loops'],
            ['Time', 'timeout + docker stop', 'Infinite hangs'],
            ['Cleanup', 'docker rm after the run', 'Accumulating garbage, residue from prior runs'],
          ],
        },
      },
      {
        headingEn: 'HOW — executor + container in the harness',
        bodyEn: `When the executor receives a tool_call "run code", it doesn't run on the host — it:

1. Creates a workspace dir for the run (mounted into the container).
2. Spawns a container with all the backstops above.
3. Waits for the result (timeout → stop → "timeout" error observation).
4. Reads output from the workspace → observation.
5. rm the container — a clean environment for the next run.

This is how real agent systems (code interpreters, sandboxes) operate — isolating every execution.`,
      },
      {
        headingEn: 'FAILURE — a leaky sandbox',
        bodyEn: `- Mounting all of / into the container → the "sandbox" is nominal only.
- No memory limit → one tool's fork bomb kills the host.
- Forgetting docker rm → hundreds of dead containers, full disk.
- Leaving network open when the tool doesn't need it → the agent can call anywhere.`,
      },
      { headingEn: 'PRACTICE', bodyEn: 'Labs CLI-08 + CLI-10: practice the full container lifecycle in simulation — build, run with env, read logs, stop, rm.' },
    ],
    quizEn: [
      {
        promptEn: 'Why should tool execution run in a container rather than directly on the host?',
        optionsEn: [
          'Faster',
          'Isolation: the tool (possibly LLM-generated) only sees the mounted workspace, can\'t touch host filesystem/secrets, wiped clean after',
          'Prettier',
          'Mandatory'],
        explanationEn: 'A tool_call is code you don\'t fully control — a sandbox turns "system risk" into "risk inside a box".',
      },
      {
        promptEn: 'What does --network=none do in a tool container?',
        optionsEn: [
          'Speeds up',
          'Cuts internet — the tool can\'t call out, preventing data exfiltration or stray calls',
          'Saves RAM',
          'Nothing'],
        explanationEn: 'Principle of least privilege: a tool that doesn\'t need network doesn\'t get it. Open only when truly needed + whitelist.',
      },
      {
        promptEn: 'A tool inside a container burns all RAM (memory leak). Which backstop saves the host?',
        optionsEn: [
          'More RAM',
          '--memory=512m — the cgroup limit; on exhaustion the container dies, the host lives',
          'Restart the host',
          'Nothing helps'],
        explanationEn: 'Resource limits = bounded execution at the container layer — containing damage inside the box.',
      },
      {
        promptEn: 'Containers should be reused across runs to save resources.',
        explanationEn: 'Each run = a fresh container → a clean environment, no residue from previous runs. Container ephemerality is a feature.',
      },
    ],
    conceptEn: [
      { definitionEn: 'An isolated environment for untrusted code: fs/network/resources locked down.' },
      { definitionEn: 'Grant only the minimum permissions a tool needs — locked by default, opened selectively.' },
      { termEn: 'Resource limit (--memory/--cpus)', definitionEn: 'cgroup limits — containing damage inside the container.' },
      { definitionEn: 'A container lives for one run then is destroyed — the environment is always clean.' },
    ],
    projectConnectionEn: 'Milestone ms6: design the execution environment — workspace mount, env config, resource limits, timeout, cleanup. This is how the harness "runs tools safely" in production.',
  },
};

applyEn(m6Lessons, EN);
