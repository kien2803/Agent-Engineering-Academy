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
