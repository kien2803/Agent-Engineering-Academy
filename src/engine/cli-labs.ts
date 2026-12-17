import type { CliExercise } from './types';
import { HOME } from './cli';

// Prepared CLI exercises. Each defines a full virtual workspace + criteria
// evaluated against real simulated state — never "did they type the command".

const H = HOME;

export const cliExercises: Record<string, CliExercise> = {

  // ============ CLI-01 — Navigate a Project ============
  'lab-cli-01': {
    modes: ['guided', 'challenge', 'exploration'],
    description: `Bạn đang ở trong một repository Python đã chuẩn bị sẵn — cấu trúc giống Agent Harness bạn sẽ xây.

**Mục tiêu:** học cách "đọc" một repo lạ bằng terminal — xác định vị trí, quan sát cấu trúc, tìm entry point.

Đây là kỹ năng nền của kỹ sư: trước khi sửa hay debug bất cứ thứ gì, bạn phải biết mình đang đứng ở đâu trong hệ thống.`,
    challenge: 'Khám phá repo ~/project, xác định file entry point, ghi đường dẫn tương đối của nó (dạng src/<file>) vào ~/answers/entry.txt, và kết thúc với cwd tại ~/project/src.',
    tasks: [
      { id: 't1', text: 'Dùng `pwd` xác nhận bạn đang ở đâu' },
      { id: 't2', text: '`ls` và `tree` để quan sát cấu trúc ~/project' },
      { id: 't3', text: 'Đọc README.md bằng `cat` để hiểu project' },
      { id: 't4', text: 'Tìm entry point: file chứa `if __name__ == "__main__"` (gợi ý: `grep -r` hoặc `find -name "*.py"`)' },
      { id: 't5', text: 'Ghi đường dẫn entry point (dạng src/main.py) vào ~/answers/entry.txt' },
      { id: 't6', text: '`cd ~/project/src` — kết thúc ở đúng thư mục source' },
    ],
    setup: {
      cwd: `${H}`,
      dirs: [
        `${H}/project`, `${H}/project/src`, `${H}/project/tests`,
        `${H}/project/docs`, `${H}/answers`,
      ],
      files: {
        [`${H}/project/README.md`]: `# task-processor\n\nMini agent harness: nhận task text, chọn tool, thực thi, in trace.\n\nEntry point: chạy file main trong src/.\nLayout:\n- src/     mã nguồn\n- tests/   test\n- docs/    tài liệu\n`,
        [`${H}/project/pyproject.toml`]: `[project]\nname = "task-processor"\nversion = "0.1.0"\n`,
        [`${H}/project/.env.example`]: `# sao chép thành .env khi cần cấu hình thật\nMOCK_KEY=changeme\n`,
        [`${H}/project/src/main.py`]: `from loop import run_agent\n\nif __name__ == "__main__":\n    run_agent("đếm từ trong notes.txt")\n`,
        [`${H}/project/src/loop.py`]: `from registry import TOOLS\n\ndef run_agent(task):\n    print("[INPUT]", task)\n    # ...\n`,
        [`${H}/project/src/registry.py`]: `TOOLS = {}\n`,
        [`${H}/project/src/tools.py`]: `def read_file(path):\n    return open(path).read()\n`,
        [`${H}/project/tests/test_main.py`]: `def test_parse():\n    assert True\n`,
        [`${H}/project/docs/architecture.md`]: `# Architecture\ntask -> loop -> registry -> tools\n`,
      },
    },
    criteria: [
      { id: 'c1', desc: 'Đã xác định entry point: file ~/answers/entry.txt tồn tại', check: { type: 'fileExists', path: `${H}/answers/entry.txt` } },
      { id: 'c2', desc: 'entry.txt chứa đường dẫn đúng tới main.py', check: { type: 'fileMatches', path: `${H}/answers/entry.txt`, pattern: 'src/?main\\.py' } },
      { id: 'c3', desc: 'cwd kết thúc ở ~/project/src', check: { type: 'cwdIs', path: `${H}/project/src` } },
    ],
    hints: [
      'Bắt đầu bằng `pwd` và `ls`. Sau đó `tree project` (hoặc `cd project` rồi `ls`) để thấy toàn bộ cây thư mục. README luôn là file đáng đọc đầu tiên.',
      'Entry point thường là file chứa `if __name__ == "__main__"`. Tìm bằng: `grep -r "__main__" project/src/`. Để ghi câu trả lời: `echo "src/main.py" > ~/answers/entry.txt`.',
      'Lệnh cụ thể: `echo src/main.py > ~/answers/entry.txt` rồi `cd ~/project/src`. Kiểm tra lại bằng `pwd`.',
    ],
    completionNote: `Bạn vừa thực hiện quy trình "recon" cơ bản của kỹ sư: định vị (pwd) → quan sát cấu trúc (ls/tree) → đọc tài liệu (cat README) → tìm điểm vào (grep/find) → ghi nhận kết quả.

Trong hệ thống thật, đây là 5 phút đầu tiên của mọi task debug hay onboard repo. Mọi điều tra sau này đều bắt đầu từ đây.`,
  },

  // ============ CLI-02 — Build a Project Structure ============
  'lab-cli-02': {
    modes: ['guided', 'challenge'],
    description: `Một project Python có cấu trúc chuẩn không phải trang trí — nó là cách bạn nói với người khác (và với chính mình sau 3 tháng) "phần này ở đâu, phần kia ở kia".

**Mục tiêu:** dựng skeleton cho Agent Harness từ thư mục trống, rồi tự kiểm chứng bằng \`tree\`.

Cấu trúc cần tạo (trong ~/workspace/harness):
- src/ chứa main.py và tools.py
- tests/ (rỗng)
- README.md có chữ "harness"
- config.json chứa key "model"`,
    challenge: 'Trong ~/workspace, tạo project harness/ với: src/main.py, src/tools.py, tests/, README.md chứa chữ "harness", config.json chứa key "model".',
    tasks: [
      { id: 't1', text: 'Tạo cây thư mục bằng `mkdir -p`' },
      { id: 't2', text: 'Tạo file rỗng bằng `touch`: src/main.py, src/tools.py' },
      { id: 't3', text: 'Tạo README.md có nội dung (echo + redirect)' },
      { id: 't4', text: 'Tạo config.json chứa key "model"' },
      { id: 't5', text: 'Kiểm chứng kết quả bằng `tree ~/workspace/harness`' },
    ],
    setup: {
      cwd: `${H}/workspace`,
      dirs: [`${H}/workspace`],
    },
    criteria: [
      { id: 'c1', desc: 'harness/src tồn tại', check: { type: 'dirExists', path: `${H}/workspace/harness/src` } },
      { id: 'c2', desc: 'harness/tests tồn tại', check: { type: 'dirExists', path: `${H}/workspace/harness/tests` } },
      { id: 'c3', desc: 'src/main.py tồn tại', check: { type: 'fileExists', path: `${H}/workspace/harness/src/main.py` } },
      { id: 'c4', desc: 'src/tools.py tồn tại', check: { type: 'fileExists', path: `${H}/workspace/harness/src/tools.py` } },
      { id: 'c5', desc: 'README.md tồn tại và nhắc tới harness', check: { type: 'fileMatches', path: `${H}/workspace/harness/README.md`, pattern: 'harness' } },
      { id: 'c6', desc: 'config.json chứa key "model"', check: { type: 'fileMatches', path: `${H}/workspace/harness/config.json`, pattern: '"model"' } },
    ],
    hints: [
      'Một lệnh `mkdir -p` tạo được cả cây thư mục: `mkdir -p harness/src harness/tests`. `touch` tạo file rỗng.',
      'Ghi nội dung vào file bằng echo + redirect: `echo "# harness" > harness/README.md` và `echo \'{"model": "mock"}\' > harness/config.json`.',
      'Chuỗi lệnh đầy đủ: `mkdir -p harness/src harness/tests` → `touch harness/src/main.py harness/src/tools.py` → `echo "# harness" > harness/README.md` → `echo \'{"model":"mock"}\' > harness/config.json` → `tree harness`.',
    ],
    completionNote: `Skeleton này — src/, tests/, README, config — chính là dạng tối thiểu của repo Agent Harness ở Module 3. Lưu ý bạn đã dùng 4 lệnh khác nhau cho 4 việc khác nhau: mkdir (thư mục), touch (file rỗng), echo + > (file có nội dung), tree (kiểm chứng).`,
  },

  // ============ CLI-03 — Files & Configuration ============
  'lab-cli-03': {
    modes: ['guided', 'challenge'],
    description: `Config sống trong file — và file được đọc, sao chép, đổi tên, cập nhật. Đây là phần lớn "vận hành" hàng ngày của kỹ sư.

**Mục tiêu:** thao tác vòng đời đầy đủ của file config trong một project có sẵn.

Tình huống: ứng dụng đọc \`config/app.json\`. Bạn cần sao lưu config hiện tại, nâng \`max_iterations\` lên 10, dọn file notes cũ vào archive/, và tạo \`.env.example\` cho biến môi trường mock.`,
    challenge: 'Trong ~/config-lab: sao lưu app.json, đổi "max_iterations" thành 10, chuyển notes.txt vào archive/, tạo .env.example chứa MOCK_API_KEY.',
    tasks: [
      { id: 't1', text: 'Đọc config hiện tại: `cat config/app.json`' },
      { id: 't2', text: 'Sao lưu: `cp config/app.json config/app.json.bak`' },
      { id: 't3', text: 'Cập nhật "max_iterations" thành 10 (viết lại file bằng echo > hoặc nội dung mới)' },
      { id: 't4', text: 'Di chuyển notes.txt vào archive/ bằng `mv`' },
      { id: 't5', text: 'Tạo .env.example chứa MOCK_API_KEY=<giá trị demo>' },
      { id: 't6', text: 'Kiểm chứng: `cat`, `ls`, `wc -l`' },
    ],
    setup: {
      cwd: `${H}/config-lab`,
      dirs: [`${H}/config-lab`, `${H}/config-lab/config`, `${H}/config-lab/archive`],
      files: {
        [`${H}/config-lab/config/app.json`]: `{\n  "name": "agent-harness",\n  "max_iterations": 5,\n  "timeout_sec": 30\n}\n`,
        [`${H}/config-lab/notes.txt`]: `ghi chú cũ — cần archive\n`,
      },
    },
    criteria: [
      { id: 'c1', desc: 'Backup config/app.json.bak tồn tại', check: { type: 'fileExists', path: `${H}/config-lab/config/app.json.bak` } },
      { id: 'c2', desc: 'app.json có "max_iterations" = 10', check: { type: 'fileMatches', path: `${H}/config-lab/config/app.json`, pattern: '"max_iterations"\\s*:\\s*10' } },
      { id: 'c3', desc: 'notes.txt đã vào archive/', check: { type: 'fileExists', path: `${H}/config-lab/archive/notes.txt` } },
      { id: 'c4', desc: 'notes.txt không còn ở thư mục gốc', check: { type: 'notExists', path: `${H}/config-lab/notes.txt` } },
      { id: 'c5', desc: '.env.example chứa MOCK_API_KEY', check: { type: 'fileContains', path: `${H}/config-lab/.env.example`, text: 'MOCK_API_KEY' } },
    ],
    hints: [
      'Trình tự an toàn: đọc (cat) → sao lưu (cp) → sửa → kiểm chứng (cat lại). Luôn backup config trước khi đổi.',
      'Viết lại file JSON: `echo \'{"name":"agent-harness","max_iterations":10,"timeout_sec":30}\' > config/app.json`. Di chuyển: `mv notes.txt archive/`.',
      'Tạo env example: `echo "MOCK_API_KEY=changeme-demo" > .env.example`. Kiểm chứng cuối: `cat config/app.json` và `ls archive/`.',
    ],
    completionNote: `Bạn vừa làm đúng quy trình vận hành config: backup → modify → verify. Đây là kỷ luật giữ cho "một dòng config sai" không trở thành "mất cả buổi debug". Trong harness thật, tool executor đọc chính file config kiểu này — sai đường dẫn/sai giá trị là nguyên nhân lỗi phổ biến nhất.`,
  },

  // ============ CLI-04 — Environment Variables ============
  'lab-cli-04': {
    modes: ['guided', 'challenge'],
    description: `Secrets (API key, token) không bao giờ được viết trong code hay commit vào git. Chúng đi qua **environment variables** — cấu hình sống trong process, không trong repo.

**Mục tiêu:** đọc env hiện tại, phát hiện cấu hình thiếu, đặt biến môi trường mock, và đảm bảo .env không bị commit.

Chú ý: giá trị ở đây là MOCK — không phải key thật, chỉ để học cơ chế.`,
    challenge: 'Trong ~/env-lab: đặt LLM_API_KEY=demo-key-000 bằng export, và đảm bảo .gitignore chặn file .env.',
    tasks: [
      { id: 't1', text: '`env` để xem biến môi trường hiện có; `cat .env.example` xem biến nào được kỳ vọng' },
      { id: 't2', text: 'Nhận ra LLM_API_KEY chưa được đặt (`echo $LLM_API_KEY` in ra rỗng)' },
      { id: 't3', text: 'Đặt: `export LLM_API_KEY=demo-key-000`' },
      { id: 't4', text: 'Kiểm chứng: `echo $LLM_API_KEY` và `env | grep LLM`' },
      { id: 't5', text: 'Đọc .gitignore; thêm `.env` vào cuối nếu thiếu (echo ".env" >> .gitignore)' },
      { id: 't6', text: 'Đọc docs/secrets.md để hiểu vì sao .env không được commit' },
    ],
    setup: {
      cwd: `${H}/env-lab`,
      dirs: [`${H}/env-lab`, `${H}/env-lab/docs`, `${H}/env-lab/config`],
      env: { APP_ENV: 'development', LOG_LEVEL: 'info' },
      files: {
        [`${H}/env-lab/.env.example`]: `# sao chép thành .env rồi điền giá trị thật — KHÔNG commit .env\nLLM_API_KEY=\nLLM_MODEL=mock-model\n`,
        [`${H}/env-lab/.gitignore`]: `__pycache__/\n*.log\n`,
        [`${H}/env-lab/config/settings.json`]: `{\n  "llm": { "model": "mock-model", "api_key_env": "LLM_API_KEY" }\n}\n`,
        [`${H}/env-lab/docs/secrets.md`]: `# Secrets\n\n- API key được inject qua environment variable, KHÔNG viết trong code.\n- .env nằm trong .gitignore — commit nó = lộ secret cho mọi người đọc repo.\n- .env.example CHỈ chứa tên biến, không chứa giá trị thật.\n- Trong CI/CD, secrets được nạp qua secret manager, không qua file.\n`,
      },
    },
    criteria: [
      { id: 'c1', desc: 'LLM_API_KEY được đặt đúng giá trị', check: { type: 'envEquals', name: 'LLM_API_KEY', value: 'demo-key-000' } },
      { id: 'c2', desc: '.gitignore chặn .env', check: { type: 'fileMatches', path: `${H}/env-lab/.gitignore`, pattern: '^\\.env' } },
    ],
    hints: [
      '`env` liệt kê mọi biến; `env | grep LLM` lọc nhanh. `export K=V` đặt biến cho phiên hiện tại.',
      'Lệnh: `export LLM_API_KEY=demo-key-000`. Kiểm tra bằng `echo $LLM_API_KEY`.',
      'Thêm dòng vào cuối file bằng append redirect: `echo ".env" >> .gitignore`. Kiểm chứng: `cat .gitignore`.',
    ],
    completionNote: `Điểm mấu chốt: export chỉ tồn tại trong phiên shell — đóng terminal là mất. Đó là lý do hệ thống thật nạp env từ .env (local) hoặc secret manager (production). Và .env luôn nằm trong .gitignore: một lần commit key thật, nó nằm trong lịch sử git mãi mãi.`,
  },

  // ============ CLI-05 — Investigate an Agent Harness repo ============
  'lab-cli-05': {
    modes: ['guided', 'challenge', 'exploration'],
    description: `Đây là repo Agent Harness thu nhỏ. Nhiệm vụ của bạn giống hệt một kỹ sư mới onboard: đọc cấu trúc, tìm component, lần theo data flow qua file, và trả lời câu hỏi bằng bằng chứng.

**Mục tiêu:** dùng find/grep/cat để lập bản đồ tinh thần về repo mà không cần ai chỉ.`,
    challenge: 'Điều tra ~/harness: ghi đường dẫn file config của tool registry vào ~/answers/registry-path.txt, ghi tên function khởi động agent loop vào ~/answers/entry-fn.txt, và ở lại cwd ~/harness.',
    tasks: [
      { id: 't1', text: '`tree ~/harness` — quan sát toàn bộ repo' },
      { id: 't2', text: 'Đọc README.md để biết vai trò từng module' },
      { id: 't3', text: '`grep -r "def " src/` — liệt kê function của mỗi component' },
      { id: 't4', text: 'Đọc `traces/run-001.log` — một execution trace thật' },
      { id: 't5', text: 'Tìm file JSON config: `find . -name "*.json"`' },
      { id: 't6', text: 'Ghi đường dẫn config registry vào ~/answers/registry-path.txt' },
      { id: 't7', text: 'Ghi tên function khởi động loop (trong src/loop.py) vào ~/answers/entry-fn.txt' },
    ],
    setup: {
      cwd: `${H}`,
      dirs: [`${H}/harness`, `${H}/harness/src`, `${H}/harness/config`, `${H}/harness/traces`, `${H}/answers`],
      files: {
        [`${H}/harness/README.md`]: `# agent-harness (mini)\n\n- src/loop.py      vòng lặp plan->act->observe\n- src/planner.py   chuyển task thành plan\n- src/registry.py  tool registry (đọc config/tools.json)\n- src/executor.py  chạy tool, bắt exception -> observation\n- src/verifier.py  kiểm chứng kết quả\n- src/state.py     execution state\n`,
        [`${H}/harness/src/loop.py`]: `from planner import make_plan\nfrom registry import load_registry\nfrom executor import run_tool\n\ndef run_agent(task):\n    state = {"task": task, "observations": []}\n    plan = make_plan(task)\n    ...\n`,
        [`${H}/harness/src/planner.py`]: `def make_plan(task):\n    return [{"tool": "read_file", "args": {"path": "notes.txt"}}]\n`,
        [`${H}/harness/src/registry.py`]: `import json\n\ndef load_registry(path="config/tools.json"):\n    return json.load(open(path))\n`,
        [`${H}/harness/src/executor.py`]: `def run_tool(registry, name, args):\n    try:\n        return registry[name](**args)\n    except Exception as e:\n        return {"ok": False, "error": str(e)}\n`,
        [`${H}/harness/src/verifier.py`]: `def verify(result):\n    return {"verdict": "pass" if result.get("ok") else "fail"}\n`,
        [`${H}/harness/src/state.py`]: `def snapshot(state):\n    return dict(state)\n`,
        [`${H}/harness/config/tools.json`]: `{\n  "read_file": {"desc": "đọc file", "module": "tools.fs"},\n  "write_file": {"desc": "ghi file", "module": "tools.fs"},\n  "run_test": {"desc": "chạy test", "module": "tools.test"}\n}\n`,
        [`${H}/harness/traces/run-001.log`]: `[INPUT]   task = "đọc notes.txt rồi tóm tắt"\n[PLAN]    plan = [read_file(notes.txt)]\n[ACT]     tool_call read_file {"path":"notes.txt"}\n[OBSERVE] {"ok":true,"content":"meeting notes..."}\n[VERIFY]  verdict=pass\n[OUTPUT]  "Tóm tắt: 3 action items"\n`,
      },
    },
    criteria: [
      { id: 'c1', desc: 'registry-path.txt chứa đường dẫn tới config tools', check: { type: 'fileMatches', path: `${H}/answers/registry-path.txt`, pattern: 'config/tools\\.json' } },
      { id: 'c2', desc: 'entry-fn.txt chứa tên function khởi động loop', check: { type: 'fileMatches', path: `${H}/answers/entry-fn.txt`, pattern: 'run_agent' } },
      { id: 'c3', desc: 'cwd kết thúc ở ~/harness', check: { type: 'cwdIs', path: `${H}/harness` } },
    ],
    hints: [
      '`tree ~/harness` cho toàn cảnh. `grep -r "def " ~/harness/src/` liệt kê mọi function — cách nhanh nhất để thấy mỗi file "làm gì". File config JSON: `find ~/harness -name "*.json"`.',
      'Function khởi động loop nằm trong src/loop.py — `cat` nó hoặc `grep "def" src/loop.py`. Ghi câu trả lời: `echo "config/tools.json" > ~/answers/registry-path.txt`.',
      'Lệnh gợi ý: `cd ~/harness` → `echo "config/tools.json" > ~/answers/registry-path.txt` → `echo "run_agent" > ~/answers/entry-fn.txt` → `pwd` kiểm tra.',
    ],
    completionNote: `Bạn vừa "đọc" một repo như kỹ sư: cấu trúc trước (tree), tài liệu thứ hai (README), code thứ ba (grep def), dấu vết thực thi cuối (trace log). Nhận ra pattern không: planner→registry→executor→verifier chính là các component của diagram harness-arch bạn đã thấy.`,
  },

  // ============ CLI-06 — Debug a Broken Agent ============
  'lab-cli-06': {
    modes: ['guided', 'challenge'],
    description: `Agent báo task "ghi report vào workspace/reports/" thất bại. Bạn có: một execution log, một file config, và filesystem thật của môi trường mô phỏng.

**Mục tiêu:** điều tra bằng chứng (không đoán), tìm root cause, sửa state cho đúng, rồi chạy script verify để kiểm chứng.

Đây là bài tập debug theo quy trình: quan sát → đối chiếu → giả thuyết → sửa → kiểm chứng.`,
    challenge: 'Trong ~/broken-agent: đọc logs/run-042.log, đối chiếu config/tools.json với filesystem thật, sửa root cause, rồi chạy `python3 verify.py` cho tới khi PASS.',
    tasks: [
      { id: 't1', text: 'Đọc logs/run-042.log — tool nào lỗi, với args gì?' },
      { id: 't2', text: 'Đọc config/tools.json — output_dir trỏ đi đâu?' },
      { id: 't3', text: 'Đối chiếu với filesystem: `ls ~/broken-agent/workspace/` — thư mục nào THẬT SỰ tồn tại?' },
      { id: 't4', text: 'Sửa config: đổi "output_dir" từ "out" thành "reports"' },
      { id: 't5', text: 'Chạy `python3 verify.py` để kiểm chứng' },
    ],
    setup: {
      cwd: `${H}/broken-agent`,
      dirs: [
        `${H}/broken-agent`, `${H}/broken-agent/logs`, `${H}/broken-agent/config`,
        `${H}/broken-agent/workspace`, `${H}/broken-agent/workspace/reports`,
      ],
      files: {
        [`${H}/broken-agent/logs/run-042.log`]: `[INPUT]   task = "ghi report.md vào workspace/reports/"\n[PLAN]    tool_call write_file {"path":"<workspace>/<output_dir>/report.md"}\n[ACT]     resolved path = workspace/out/report.md\n[ERROR]   FileNotFoundError: workspace/out/: No such file or directory\n[STATUS]  run failed — tool write_file không ghi được\n`,
        [`${H}/broken-agent/config/tools.json`]: `{\n  "workspace": "workspace",\n  "output_dir": "out",\n  "report_name": "report.md"\n}\n`,
        [`${H}/broken-agent/verify.py`]: `# verify.py — kiểm tra config khớp filesystem\n# (trong sim này script chạy qua handler mô phỏng)\n`,
        [`${H}/broken-agent/README.md`]: `# broken-agent\n\nAgent ghi report vào <workspace>/<output_dir>/report.md.\nĐọc config/tools.json và logs/run-042.log để tìm vì sao run-042 fail.\n`,
      },
    },
    criteria: [
      { id: 'c1', desc: 'config/tools.json trỏ output_dir → "reports"', check: { type: 'fileMatches', path: `${H}/broken-agent/config/tools.json`, pattern: '"output_dir"\\s*:\\s*"reports"' } },
      { id: 'c2', desc: 'verify.py đã chạy và ghi PASS', check: { type: 'fileContains', path: `${H}/broken-agent/verification.txt`, text: 'PASS' } },
    ],
    hints: [
      'Đọc log trước: dòng [ACT] cho thấy path được resolve thành `workspace/out/report.md`. Hỏi: `out` lấy từ đâu? → config/tools.json → "output_dir": "out". Giờ `ls workspace/` xem thư mục nào THẬT tồn tại.',
      'Thư mục thật là `workspace/reports/`, nhưng config nói `out`. Root cause: config sai giá trị, không phải code sai. Sửa bằng echo: `echo \'{"workspace":"workspace","output_dir":"reports","report_name":"report.md"}\' > config/tools.json`.',
      'Sau khi sửa chạy `python3 verify.py` — script đọc lại config và filesystem, ghi kết quả vào verification.txt. Nếu FAIL, đọc lại thông báo.',
    ],
    completionNote: `Root cause: config/tools.json trỏ output_dir="out" trong khi filesystem có "reports". Code executor chỉ ghép chuỗi đúng như được chỉ dẫn — lỗi nằm ở DỮ LIỆU cấu hình, không phải logic. Đây là dạng lỗi phổ biến nhất trong hệ thống thật: config lệch môi trường. Bạn đã debug bằng bằng chứng (log → config → fs) chứ không đoán.`,
  },

  // ============ CLI-07 — Linux Processes & Filesystem ============
  'lab-cli-07': {
    modes: ['guided', 'challenge'],
    description: `Một tool execution đang fail và một process giả lập đang chạy lệch. Workspace này mô phỏng những gì bạn sẽ thấy trên Linux thật — rõ ràng ghi nhãn là SIMULATED.

**Mục tiêu:** đọc process list, chẩn đoán lỗi permission, sửa quyền file, và dừng process chạy sai.

Lưu ý: \`ps\`, \`kill\`, permissions ở đây là mô phỏng deterministic — không có process thật nào bị ảnh hưởng.`,
    challenge: 'Trong ~/proc-lab: process "agent.py" (pid 500) đang chạy loạn cần kill; scripts/run_tool.sh fail vì thiếu quyền thực thi — cấp +x; ghi nguyên nhân gốc ("permission") vào answers/cause.txt.',
    tasks: [
      { id: 't1', text: '`ps aux` — tìm process đang ngốn CPU' },
      { id: 't2', text: '`cat logs/exec.log` — đọc lỗi thực thi gần nhất' },
      { id: 't3', text: '`ls -l scripts/` — soi quyền của run_tool.sh' },
      { id: 't4', text: 'Cấp quyền thực thi: `chmod +x scripts/run_tool.sh`' },
      { id: 't5', text: '`kill <pid>` process agent.py chạy lệch' },
      { id: 't6', text: 'Ghi nguyên nhân gốc vào ~/proc-lab/answers/cause.txt (từ khóa: permission)' },
    ],
    setup: {
      cwd: `${H}/proc-lab`,
      dirs: [`${H}/proc-lab`, `${H}/proc-lab/logs`, `${H}/proc-lab/scripts`, `${H}/proc-lab/answers`],
      processes: [
        { pid: 500, user: 'learner', command: 'python3 agent.py --task=summarize --loop', cpu: 97.4, mem: 12 },
        { pid: 512, user: 'learner', command: 'sleep 9999', cpu: 0, mem: 0 },
      ],
      modes: { [`${H}/proc-lab/scripts/run_tool.sh`]: 0o644 },
      files: {
        [`${H}/proc-lab/logs/exec.log`]: `[12:01:03] executor: run_tool "shell" args=["./scripts/run_tool.sh"]\n[12:01:03] spawn ./scripts/run_tool.sh\n[12:01:03] ERROR: Permission denied — /home/learner/proc-lab/scripts/run_tool.sh\n[12:01:04] executor: observation {"ok":false,"error":"EACCES"}\n[12:05:41] monitor: process pid=500 cpu=97% vượt ngân sách — cần can thiệp\n`,
        [`${H}/proc-lab/scripts/run_tool.sh`]: `#!/bin/vsh\n# run_tool.sh — wrapper chạy tool trong sandbox\necho "tool executed"\n`,
        [`${H}/proc-lab/README.md`]: `# proc-lab (simulated)\n\nHai sự cố:\n1. ./scripts/run_tool.sh không chạy được (xem logs/exec.log)\n2. một process đang ngốn CPU\n`,
      },
    },
    criteria: [
      { id: 'c1', desc: 'run_tool.sh có quyền thực thi (mode 755)', check: { type: 'modeIs', path: `${H}/proc-lab/scripts/run_tool.sh`, mode: '755' } },
      { id: 'c2', desc: 'process agent.py đã bị kill', check: { type: 'processAbsent', name: 'agent.py' } },
      { id: 'c3', desc: 'cause.txt ghi nhận nguyên nhân permission', check: { type: 'fileMatches', path: `${H}/proc-lab/answers/cause.txt`, pattern: 'permission|quyền|EACCES' } },
    ],
    hints: [
      '`ps aux` — cột %CPU cho thấy process nào ngốn tài nguyên (pid 500). `kill 500` để dừng nó.',
      'Log báo "Permission denied" khi chạy run_tool.sh. `ls -l scripts/` cho thấy mode là rw-r--r-- (644) — file không có bit thực thi. `chmod +x scripts/run_tool.sh` sửa.',
      'Kiểm chứng sau khi sửa: `ls -l scripts/` phải thấy rwxr-xr-x, `./scripts/run_tool.sh` phải chạy được, `ps aux` không còn agent.py. Ghi kết luận: `echo "permission denied - thiếu +x" > answers/cause.txt`.',
    ],
    completionNote: `Hai triệu chứng, hai cơ chế khác nhau: script fail vì thiếu execute bit (permission model của filesystem — executor bị từ chối TRƯỚC khi code chạy), process ngốn CPU được dừng bằng kill (lifecycle management). Trong harness thật, tool executor bắt đúng lỗi EACCES này và biến thành observation.`,
  },

  // ============ CLI-08 — Docker Workflow ============
  'lab-cli-08': {
    modes: ['guided', 'challenge'],
    description: `Docker đóng gói ứng dụng + môi trường thành image, rồi chạy nó như một process cô lập (container). Đây là cách harness chạy tool một cách an toàn.

**Mục tiêu:** đi qua vòng đời đầy đủ build → run → inspect → logs → stop → rm trên engine MÔ PHỎNG.

Rõ ràng: không có image/container thật nào được tạo — engine mô phỏng state để bạn luyện workflow và đọc output.`,
    challenge: 'Trong ~/agent-sandbox: build image "harness-sim" từ Dockerfile, chạy container "agent-run", lưu logs vào evidence/container.log, rồi dọn dẹp (stop + rm).',
    tasks: [
      { id: 't1', text: '`cat Dockerfile` — đọc recipe của image' },
      { id: 't2', text: '`docker build -t harness-sim .` — build image' },
      { id: 't3', text: '`docker images` — xác nhận image tồn tại' },
      { id: 't4', text: '`docker run --name agent-run -d harness-sim` — chạy container' },
      { id: 't5', text: '`docker ps` và `docker logs agent-run` — quan sát' },
      { id: 't6', text: 'Lưu logs: `docker logs agent-run > evidence/container.log`' },
      { id: 't7', text: '`docker stop agent-run` rồi `docker rm agent-run` — dọn dẹp' },
    ],
    setup: {
      cwd: `${H}/agent-sandbox`,
      dirs: [`${H}/agent-sandbox`, `${H}/agent-sandbox/evidence`],
      files: {
        [`${H}/agent-sandbox/Dockerfile`]: `FROM python:3.11-slim\nWORKDIR /app\nCOPY . /app\nENV AGENT_ENV=sandbox\nCMD ["python3", "harness.py"]\n`,
        [`${H}/agent-sandbox/harness.py`]: `# entrypoint của container\nprint("harness started")\n`,
        [`${H}/agent-sandbox/config.json`]: `{"max_iterations": 8}\n`,
      },
    },
    criteria: [
      { id: 'c1', desc: 'image harness-sim được build', check: { type: 'dockerImageExists', name: 'harness-sim' } },
      { id: 'c2', desc: 'container.log chứa log chạy container', check: { type: 'fileContains', path: `${H}/agent-sandbox/evidence/container.log`, text: '[container]' } },
      { id: 'c3', desc: 'container agent-run đã được dọn dẹp', check: { type: 'dockerContainerAbsent', name: 'agent-run' } },
    ],
    hints: [
      'Vòng đời: Dockerfile → `docker build -t <tên> .` → image → `docker run --name <tên> -d <image>` → container. `docker ps` chỉ thấy container đang chạy; `docker ps -a` thấy cả đã dừng.',
      '`docker logs agent-run` in stdout của container — redirect nó: `mkdir evidence` rồi `docker logs agent-run > evidence/container.log`.',
      'Dọn dẹp: `docker stop agent-run` (gửi tín hiệu dừng) → `docker rm agent-run`. `docker rm` trên container đang chạy sẽ bị từ chối — phải stop trước.',
    ],
    completionNote: `Đây là vòng đời container thật: image là "bản thiết kế" (immutable), container là "instance đang chạy" (có lifecycle: running → exited → removed). Trong harness production, mỗi tool call nguy hiểm chạy trong container có timeout + resource limit — cùng workflow bạn vừa luyện.`,
  },

  // ============ CLI-09 — Mock API Exploration ============
  'lab-cli-09': {
    modes: ['guided', 'challenge'],
    description: `Mọi LLM API call đều là một HTTP request. Trước khi tích hợp API thật, bạn luyện đọc request/response trên các endpoint MOCK deterministic — không request nào rời khỏi máy.

**Mục tiêu:** gọi curl vào các mock endpoint, đọc status code + JSON body, nhận diện response lỗi, và hiểu cấu trúc tool_call mà LLM trả về.`,
    challenge: 'Gọi các mock endpoint trong bài; ghi tool được trả về bởi /api/decision vào ~/answers/tool.txt và status code của endpoint hỏng vào ~/answers/status.txt.',
    tasks: [
      { id: 't1', text: '`curl http://mock.local/api/health` — endpoint sống không?' },
      { id: 't2', text: '`curl http://mock.local/api/tools` — xem danh sách tool' },
      { id: 't3', text: '`curl -i http://mock.local/api/decision` — đọc status + body (một LLM decision mô phỏng)' },
      { id: 't4', text: '`curl http://mock.local/api/broken` — đọc response lỗi' },
      { id: 't5', text: '`curl -X POST -d \'not-json\' http://mock.local/api/echo` — thấy 400 cho JSON sai' },
      { id: 't6', text: 'Ghi tên tool trong decision vào ~/answers/tool.txt; ghi status code của /api/broken vào ~/answers/status.txt' },
    ],
    setup: {
      cwd: `${H}/api-lab`,
      dirs: [`${H}/api-lab`, `${H}/answers`],
      endpoints: {
        'http://mock.local/api/health': { status: 200, body: '{"status":"ok","uptime_s":42}' },
        'http://mock.local/api/tools': { status: 200, body: '{"tools":[{"name":"read_file","desc":"đọc file"},{"name":"write_file","desc":"ghi file"},{"name":"run_test","desc":"chạy test"}]}' },
        'http://mock.local/api/decision': { status: 200, body: '{"type":"tool_call","tool":"read_file","args":{"path":"notes.txt"},"confidence":0.93}' },
        'http://mock.local/api/broken': { status: 500, body: '{"error":"internal_error","detail":"decision schema invalid: missing field \'tool\'"}' },
        'http://mock.local/api/echo': { status: 200, body: '{"echo":"received"}' },
      },
      files: {
        [`${H}/api-lab/README.md`]: `# api-lab (mock)\n\nEndpoints có sẵn (chỉ trong Virtual CLI):\n- GET /api/health\n- GET /api/tools\n- GET /api/decision   — LLM decision mô phỏng\n- GET /api/broken     — luôn trả lỗi server\n- POST /api/echo      — echo body\n\nMọi response là fixture cố định — không có request mạng thật.\n`,
      },
    },
    criteria: [
      { id: 'c1', desc: 'tool.txt chứa tên tool từ decision', check: { type: 'fileMatches', path: `${H}/answers/tool.txt`, pattern: 'read_file' } },
      { id: 'c2', desc: 'status.txt chứa status code của endpoint hỏng', check: { type: 'fileMatches', path: `${H}/answers/status.txt`, pattern: '500' } },
    ],
    hints: [
      '`curl <url>` in body; `curl -i <url>` in cả status line + headers. Đọc field "tool" trong JSON của /api/decision.',
      'Ghi kết quả: `echo "read_file" > ~/answers/tool.txt` và `echo "500" > ~/answers/status.txt`.',
      'Endpoint /api/broken trả body {"error":"internal_error"} với status 500 — đọc bằng `curl -i`. POST JSON sai cú pháp trả 400 — thử `curl -X POST -d \'abc\' ...`.',
    ],
    completionNote: `Bạn vừa đọc một tool_call response — chính là format LLM sẽ trả cho harness ở Module 4: {"type":"tool_call","tool":..., "args":...}. Status code nói chuyện riêng với body: 200 ≠ nội dung đúng, và 4xx/5xx là lỗi ở hai phía khác nhau (client vs server).`,
  },

  // ============ CLI-10 — Final Agent Harness workspace ============
  'lab-cli-10': {
    modes: ['guided', 'challenge'],
    description: `Bài tổng hợp: một repo Agent Harness gần-hoàn-chỉnh nhưng có lỗi cấu hình, thiếu file môi trường, và một lỗ hổng gitignore. Bạn phải làm nó chạy được evaluation.

**Mục tiêu:** kết hợp mọi kỹ năng CLI đã học để đưa harness về trạng thái "evaluation PASS".`,
    challenge: 'Trong ~/final-harness: sửa "tools_dir" trong config/settings.json về "./tools", tạo .env từ mẫu chứa MOCK_LLM_KEY, thêm .env vào .gitignore, chạy `python3 eval/eval.py` cho tới khi PASS.',
    tasks: [
      { id: 't1', text: '`tree` — khảo sát repo tổng thể' },
      { id: 't2', text: 'Đọc eval/eval.py (hoặc traces/last-run.log) — hiểu evaluation cần gì' },
      { id: 't3', text: 'Sửa config/settings.json: "tools_dir" phải là "./tools" (hiện là "./tool" — typo)' },
      { id: 't4', text: 'Tạo .env từ .env.example với MOCK_LLM_KEY=demo-key' },
      { id: 't5', text: 'Thêm `.env` vào .gitignore' },
      { id: 't6', text: '`python3 eval/eval.py` — chạy đến khi PASS' },
    ],
    setup: {
      cwd: `${H}/final-harness`,
      dirs: [
        `${H}/final-harness`, `${H}/final-harness/src`, `${H}/final-harness/config`,
        `${H}/final-harness/tools`, `${H}/final-harness/eval`, `${H}/final-harness/traces`,
      ],
      files: {
        [`${H}/final-harness/README.md`]: `# final-harness\n\nChạy evaluation: python3 eval/eval.py\nEval kiểm tra: settings.json (tools_dir hợp lệ), .env tồn tại với MOCK_LLM_KEY, .gitignore chặn .env.\n`,
        [`${H}/final-harness/src/loop.py`]: `def run_agent(task): ...\n`,
        [`${H}/final-harness/src/planner.py`]: `def make_plan(task): ...\n`,
        [`${H}/final-harness/src/executor.py`]: `def run_tool(reg, name, args): ...\n`,
        [`${H}/final-harness/src/registry.py`]: `def load(tools_dir): ...\n`,
        [`${H}/final-harness/src/verifier.py`]: `def verify(res): ...\n`,
        [`${H}/final-harness/config/settings.json`]: `{\n  "tools_dir": "./tool",\n  "max_iterations": 8,\n  "timeout_sec": 20\n}\n`,
        [`${H}/final-harness/.env.example`]: `MOCK_LLM_KEY=\n`,
        [`${H}/final-harness/.gitignore`]: `__pycache__/\n`,
        [`${H}/final-harness/tools/read_file.py`]: `def run(path):\n    return open(path).read()\n`,
        [`${H}/final-harness/eval/eval.py`]: `# eval script — kiểm tra config + env + gitignore\n# chạy: python3 eval/eval.py\n`,
        [`${H}/final-harness/traces/last-run.log`]: `[EVAL] settings.json: tools_dir="./tool" — THƯ MỤC KHÔNG TỒN TẠI\n[EVAL] .env: missing\n[EVAL] .gitignore: .env không được chặn\n[EVAL] verdict: FAIL (0/3)\n`,
      },
    },
    criteria: [
      { id: 'c1', desc: 'settings.json trỏ tools_dir → "./tools"', check: { type: 'fileMatches', path: `${H}/final-harness/config/settings.json`, pattern: '"tools_dir"\\s*:\\s*"\\./tools"' } },
      { id: 'c2', desc: '.env tồn tại và chứa MOCK_LLM_KEY', check: { type: 'fileContains', path: `${H}/final-harness/.env`, text: 'MOCK_LLM_KEY' } },
      { id: 'c3', desc: '.gitignore chặn .env', check: { type: 'fileMatches', path: `${H}/final-harness/.gitignore`, pattern: '^\\.env' } },
      { id: 'c4', desc: 'eval đã chạy và ghi PASS', check: { type: 'fileContains', path: `${H}/final-harness/eval/result.txt`, text: 'PASS' } },
    ],
    hints: [
      'traces/last-run.log nói thẳng 3 lỗi: tools_dir trỏ thư mục không tồn tại, thiếu .env, .gitignore không chặn .env. Sửa cả ba rồi chạy eval.',
      'Sửa config: `echo \'{"tools_dir":"./tools","max_iterations":8,"timeout_sec":20}\' > config/settings.json`. Tạo env: `cp .env.example .env` rồi `echo "MOCK_LLM_KEY=demo-key" >> .env`. Gitignore: `echo ".env" >> .gitignore`.',
      'Kiểm chứng bằng `python3 eval/eval.py` — nó đọc lại state thật, ghi eval/result.txt. Nếu FAIL, đọc lại dòng nào chưa đúng.',
    ],
    completionNote: `Bạn vừa làm quy trình "đưa repo về green": đọc trace → sửa config → tạo env → vá gitignore → chạy eval kiểm chứng. Đây là vòng lặp làm việc hàng ngày của kỹ sư — và cũng là preview của milestone cuối: harness của bạn sẽ được nghiệm thu bằng một eval script đúng như thế này.`,
  },
};

// Script handlers are attached at shell construction (not serialised data):
// verify.py in cli-06 and eval.py in cli-10 actually RE-READ the state.
import type { VirtualShell } from './cli';

export const cliScripts: Record<string, Record<string, (sh: VirtualShell, args: string[]) => { stdout: string; stderr: string; code: number }>> = {
  'lab-cli-07': {
    [`${H}/proc-lab/scripts/run_tool.sh`]: () => ({
      stdout: 'tool executed', stderr: '', code: 0,
    }),
  },
  'lab-cli-06': {
    [`${H}/broken-agent/verify.py`]: (sh) => {
      const cfg = sh.readFile(`${H}/broken-agent/config/tools.json`) ?? '';
      const reports = sh.nodeAt(`${H}/broken-agent/workspace/reports`);
      const cfgOk = /"output_dir"\s*:\s*"reports"/.test(cfg);
      const dirOk = reports?.type === 'dir';
      const lines = [
        'verify.py — đối chiếu config vs filesystem',
        `  config output_dir="reports": ${cfgOk ? 'OK' : 'FAIL'}`,
        `  workspace/reports tồn tại:   ${dirOk ? 'OK' : 'FAIL'}`,
      ];
      if (cfgOk && dirOk) {
        sh.writeFile(`${H}/broken-agent/verification.txt`, 'PASS — config và filesystem khớp nhau\n', false);
        return { stdout: [...lines, '  verdict: PASS'].join('\n'), stderr: '', code: 0 };
      }
      sh.writeFile(`${H}/broken-agent/verification.txt`, 'FAIL — xem chi tiết phía trên\n', false);
      return { stdout: [...lines, '  verdict: FAIL — kiểm tra lại config/tools.json'].join('\n'), stderr: '', code: 1 };
    },
  },
  'lab-cli-10': {
    [`${H}/final-harness/eval/eval.py`]: (sh) => {
      const cfg = sh.readFile(`${H}/final-harness/config/settings.json`) ?? '';
      const env = sh.readFile(`${H}/final-harness/.env`) ?? '';
      const gi = sh.readFile(`${H}/final-harness/.gitignore`) ?? '';
      const toolsOk = /"tools_dir"\s*:\s*"\.\/tools"/.test(cfg) && sh.nodeAt(`${H}/final-harness/tools`)?.type === 'dir';
      const envOk = /MOCK_LLM_KEY=\S+/.test(env);
      const giOk = /^\.env$/m.test(gi);
      const pass = toolsOk && envOk && giOk;
      const checks = [
        `settings.tools_dir="./tools" hợp lệ: ${toolsOk ? 'OK' : 'FAIL'}`,
        `.env chứa MOCK_LLM_KEY:              ${envOk ? 'OK' : 'FAIL'}`,
        `.gitignore chặn .env:                ${giOk ? 'OK' : 'FAIL'}`,
      ];
      const score = [toolsOk, envOk, giOk].filter(Boolean).length;
      const verdict = `verdict: ${pass ? 'PASS' : 'FAIL'} (${score}/3)`;
      sh.writeFile(`${H}/final-harness/eval/result.txt`,
        `eval/eval.py — ${verdict}\n${checks.join('\n')}\n`, false);
      return { stdout: ['eval.py — kiểm chứng harness state', ...checks, verdict].join('\n'), stderr: '', code: pass ? 0 : 1 };
    },
  },
};

// ── English translations ──────────────────────────────────────
// Exercise-facing strings get *En twins; simulated repo file
// contents (READMEs, logs) are fixture data and stay as authored.

type CliEn = {
  descriptionEn?: string;
  challengeEn?: string;
  tasks?: { textEn?: string }[];
  criteria?: { descEn?: string }[];
  hintsEn?: string[];
  completionNoteEn?: string;
};

const EN: Record<string, CliEn> = {
  'lab-cli-01': {
    descriptionEn: `You're inside a prepared Python repository — structured like the Agent Harness you'll build.

**Goal:** learn to "read" an unfamiliar repo via the terminal — locate yourself, observe the structure, find the entry point.

This is a foundational engineering skill: before fixing or debugging anything, you must know where you're standing in the system.`,
    challengeEn: 'Explore the ~/project repo, identify the entry point file, write its relative path (form src/<file>) into ~/answers/entry.txt, and finish with cwd at ~/project/src.',
    tasks: [
      { textEn: 'Use `pwd` to confirm where you are' },
      { textEn: '`ls` and `tree` to observe the ~/project structure' },
      { textEn: 'Read README.md with `cat` to understand the project' },
      { textEn: 'Find the entry point: the file containing `if __name__ == "__main__"` (hint: `grep -r` or `find -name "*.py"`)' },
      { textEn: 'Write the entry-point path (form src/main.py) into ~/answers/entry.txt' },
      { textEn: '`cd ~/project/src` — finish in the correct source directory' },
    ],
    criteria: [
      { descEn: 'Entry point identified: ~/answers/entry.txt exists' },
      { descEn: 'entry.txt contains the correct path to main.py' },
      { descEn: 'cwd ends at ~/project/src' },
    ],
    hintsEn: [
      'Start with `pwd` and `ls`. Then `tree project` (or `cd project` then `ls`) to see the whole tree. The README is always the first file worth reading.',
      'The entry point is usually the file containing `if __name__ == "__main__"`. Find it with: `grep -r "__main__" project/src/`. To record the answer: `echo "src/main.py" > ~/answers/entry.txt`.',
      'Exact commands: `echo src/main.py > ~/answers/entry.txt` then `cd ~/project/src`. Verify with `pwd`.',
    ],
    completionNoteEn: `You just performed the engineer's basic "recon" process: locate (pwd) → observe structure (ls/tree) → read docs (cat README) → find the entry point (grep/find) → record results.

In a real system, this is the first 5 minutes of any debug task or repo onboarding. Every investigation after this starts here.`,
  },

  'lab-cli-02': {
    descriptionEn: `A standard Python project structure isn't decoration — it's how you tell others (and yourself in 3 months) "this part goes here, that part goes there".

**Goal:** build the Agent Harness skeleton from an empty directory, then verify it yourself with \`tree\`.

Structure to create (inside ~/workspace/harness):
- src/ containing main.py and tools.py
- tests/ (empty)
- README.md containing the word "harness"
- config.json containing the key "model"`,
    challengeEn: 'In ~/workspace, create the harness/ project with: src/main.py, src/tools.py, tests/, a README.md containing "harness", and a config.json containing the key "model".',
    tasks: [
      { textEn: 'Create the directory tree with `mkdir -p`' },
      { textEn: 'Create empty files with `touch`: src/main.py, src/tools.py' },
      { textEn: 'Create a README.md with content (echo + redirect)' },
      { textEn: 'Create config.json containing the key "model"' },
      { textEn: 'Verify the result with `tree ~/workspace/harness`' },
    ],
    criteria: [
      { descEn: 'harness/src exists' },
      { descEn: 'harness/tests exists' },
      { descEn: 'src/main.py exists' },
      { descEn: 'src/tools.py exists' },
      { descEn: 'README.md exists and mentions harness' },
      { descEn: 'config.json contains the key "model"' },
    ],
    hintsEn: [
      'One `mkdir -p` creates a whole tree: `mkdir -p harness/src harness/tests`. `touch` creates empty files.',
      'Write content into a file with echo + redirect: `echo "# harness" > harness/README.md` and `echo \'{"model": "mock"}\' > harness/config.json`.',
      'Full sequence: `mkdir -p harness/src harness/tests` → `touch harness/src/main.py harness/src/tools.py` → `echo "# harness" > harness/README.md` → `echo \'{"model":"mock"}\' > harness/config.json` → `tree harness`.',
    ],
    completionNoteEn: `This skeleton — src/, tests/, README, config — is the minimal shape of the Agent Harness repo in Module 3. Notice you used 4 different commands for 4 different jobs: mkdir (directories), touch (empty files), echo + > (files with content), tree (verification).`,
  },

  'lab-cli-03': {
    descriptionEn: `Config lives in files — and files get read, copied, renamed, updated. This is most of an engineer's daily "operations" work.

**Goal:** perform the full lifecycle of a config file inside a prepared project.

Scenario: the app reads \`config/app.json\`. You need to back up the current config, raise \`max_iterations\` to 10, archive an old notes file into archive/, and create a \`.env.example\` for a mock env var.`,
    challengeEn: 'In ~/config-lab: back up app.json, change "max_iterations" to 10, move notes.txt into archive/, create .env.example containing MOCK_API_KEY.',
    tasks: [
      { textEn: 'Read the current config: `cat config/app.json`' },
      { textEn: 'Back up: `cp config/app.json config/app.json.bak`' },
      { textEn: 'Update "max_iterations" to 10 (rewrite the file with echo > or new content)' },
      { textEn: 'Move notes.txt into archive/ with `mv`' },
      { textEn: 'Create .env.example containing MOCK_API_KEY=<demo value>' },
      { textEn: 'Verify: `cat`, `ls`, `wc -l`' },
    ],
    criteria: [
      { descEn: 'Backup config/app.json.bak exists' },
      { descEn: 'app.json has "max_iterations" = 10' },
      { descEn: 'notes.txt is inside archive/' },
      { descEn: 'notes.txt no longer sits in the root directory' },
      { descEn: '.env.example contains MOCK_API_KEY' },
    ],
    hintsEn: [
      'Safe sequence: read (cat) → back up (cp) → modify → verify (cat again). Always back up config before changing it.',
      'Rewrite the JSON file: `echo \'{"name":"agent-harness","max_iterations":10,"timeout_sec":30}\' > config/app.json`. Move: `mv notes.txt archive/`.',
      'Create the env example: `echo "MOCK_API_KEY=changeme-demo" > .env.example`. Final checks: `cat config/app.json` and `ls archive/`.',
    ],
    completionNoteEn: `You just followed the proper config-operations procedure: backup → modify → verify. This discipline keeps "one wrong config line" from becoming "a whole afternoon of debugging". In a real harness, the tool executor reads exactly this kind of config file — a wrong path/value is the most common failure cause.`,
  },

  'lab-cli-04': {
    descriptionEn: `Secrets (API keys, tokens) must never be written in code or committed to git. They travel through **environment variables** — config living in the process, not the repo.

**Goal:** read the current env, spot missing config, set a mock env var, and ensure .env can't be committed.

Note: values here are MOCK — not real keys, just for learning the mechanism.`,
    challengeEn: 'In ~/env-lab: set LLM_API_KEY=demo-key-000 via export, and ensure .gitignore blocks the .env file.',
    tasks: [
      { textEn: '`env` to see existing variables; `cat .env.example` to see which are expected' },
      { textEn: 'Notice LLM_API_KEY is unset (`echo $LLM_API_KEY` prints empty)' },
      { textEn: 'Set it: `export LLM_API_KEY=demo-key-000`' },
      { textEn: 'Verify: `echo $LLM_API_KEY` and `env | grep LLM`' },
      { textEn: 'Read .gitignore; append `.env` if missing (echo ".env" >> .gitignore)' },
      { textEn: 'Read docs/secrets.md to understand why .env must not be committed' },
    ],
    criteria: [
      { descEn: 'LLM_API_KEY is set to the correct value' },
      { descEn: '.gitignore blocks .env' },
    ],
    hintsEn: [
      '`env` lists every variable; `env | grep LLM` filters quickly. `export K=V` sets a variable for the current session.',
      'Command: `export LLM_API_KEY=demo-key-000`. Verify with `echo $LLM_API_KEY`.',
      'Append a line to a file with the append redirect: `echo ".env" >> .gitignore`. Verify: `cat .gitignore`.',
    ],
    completionNoteEn: `The key point: export only lives in the shell session — closing the terminal loses it. That's why real systems load env from .env (local) or a secret manager (production). And .env always belongs in .gitignore: commit a real key once and it lives in git history forever.`,
  },

  'lab-cli-05': {
    descriptionEn: `This is a miniature Agent Harness repo. Your task is exactly what a newly-onboarded engineer does: read the structure, find components, trace the data flow across files, and answer questions with evidence.

**Goal:** use find/grep/cat to build a mental map of the repo without anyone's help.`,
    challengeEn: 'Investigate ~/harness: write the tool-registry config file path into ~/answers/registry-path.txt, write the name of the function that starts the agent loop into ~/answers/entry-fn.txt, and finish with cwd at ~/harness.',
    tasks: [
      { textEn: '`tree ~/harness` — observe the whole repo' },
      { textEn: 'Read README.md for each module\'s role' },
      { textEn: '`grep -r "def " src/` — list each component\'s functions' },
      { textEn: 'Read `traces/run-001.log` — a real execution trace' },
      { textEn: 'Find the JSON config file: `find . -name "*.json"`' },
      { textEn: 'Write the registry config path into ~/answers/registry-path.txt' },
      { textEn: 'Write the name of the loop-starting function (in src/loop.py) into ~/answers/entry-fn.txt' },
    ],
    criteria: [
      { descEn: 'registry-path.txt contains the path to the tools config' },
      { descEn: 'entry-fn.txt contains the loop-starting function name' },
      { descEn: 'cwd ends at ~/harness' },
    ],
    hintsEn: [
      '`tree ~/harness` for the overview. `grep -r "def " ~/harness/src/` lists every function — the fastest way to see what each file "does". JSON config: `find ~/harness -name "*.json"`.',
      'The loop-starting function lives in src/loop.py — `cat` it or `grep "def" src/loop.py`. Record answers: `echo "config/tools.json" > ~/answers/registry-path.txt`.',
      'Suggested commands: `cd ~/harness` → `echo "config/tools.json" > ~/answers/registry-path.txt` → `echo "run_agent" > ~/answers/entry-fn.txt` → `pwd` to check.',
    ],
    completionNoteEn: `You just "read" a repo like an engineer: structure first (tree), docs second (README), code third (grep def), execution traces last (trace log). Notice the pattern: planner→registry→executor→verifier are exactly the components of the harness-arch diagram you've seen.`,
  },

  'lab-cli-06': {
    descriptionEn: `An agent reports the task "write report into workspace/reports/" failed. You have: an execution log, a config file, and the real filesystem of the simulated environment.

**Goal:** investigate with evidence (don't guess), find the root cause, fix the state correctly, then run the verify script to confirm.

This is debugging by process: observe → cross-check → hypothesize → fix → verify.`,
    challengeEn: 'In ~/broken-agent: read logs/run-042.log, cross-check config/tools.json against the real filesystem, fix the root cause, then run `python3 verify.py` until it PASSes.',
    tasks: [
      { textEn: 'Read logs/run-042.log — which tool failed, with what args?' },
      { textEn: 'Read config/tools.json — where does output_dir point?' },
      { textEn: 'Cross-check the filesystem: `ls ~/broken-agent/workspace/` — which directory REALLY exists?' },
      { textEn: 'Fix the config: change "output_dir" from "out" to "reports"' },
      { textEn: 'Run `python3 verify.py` to verify' },
    ],
    criteria: [
      { descEn: 'config/tools.json points output_dir → "reports"' },
      { descEn: 'verify.py ran and wrote PASS' },
    ],
    hintsEn: [
      'Read the log first: the [ACT] line shows the path resolved to `workspace/out/report.md`. Ask: where does `out` come from? → config/tools.json → "output_dir": "out". Now `ls workspace/` to see which directory REALLY exists.',
      'The real directory is `workspace/reports/`, but the config says `out`. Root cause: a wrong config value, not wrong code. Fix with echo: `echo \'{"workspace":"workspace","output_dir":"reports","report_name":"report.md"}\' > config/tools.json`.',
      'After fixing, run `python3 verify.py` — the script re-reads config and filesystem, writing the result to verification.txt. If FAIL, re-read the message.',
    ],
    completionNoteEn: `Root cause: config/tools.json pointed output_dir="out" while the filesystem has "reports". The executor code only concatenated strings exactly as instructed — the error lives in the config DATA, not the logic. This is the most common real-world failure type: config drifting from the environment. You debugged with evidence (log → config → fs), not guesses.`,
  },

  'lab-cli-07': {
    descriptionEn: `A tool execution is failing and a simulated process is running wild. This workspace simulates what you'd see on real Linux — clearly labelled SIMULATED.

**Goal:** read a process list, diagnose a permission error, fix file permissions, and stop a runaway process.

Note: \`ps\`, \`kill\`, and permissions here are deterministic simulations — no real process is affected.`,
    challengeEn: 'In ~/proc-lab: process "agent.py" (pid 500) is running wild and needs killing; scripts/run_tool.sh fails for missing execute permission — grant +x; write the root cause ("permission") into answers/cause.txt.',
    tasks: [
      { textEn: '`ps aux` — find the process hogging CPU' },
      { textEn: '`cat logs/exec.log` — read the most recent execution error' },
      { textEn: '`ls -l scripts/` — inspect run_tool.sh\'s permissions' },
      { textEn: 'Grant execute permission: `chmod +x scripts/run_tool.sh`' },
      { textEn: '`kill <pid>` the runaway agent.py process' },
      { textEn: 'Write the root cause into ~/proc-lab/answers/cause.txt (keyword: permission)' },
    ],
    criteria: [
      { descEn: 'run_tool.sh has execute permission (mode 755)' },
      { descEn: 'the agent.py process has been killed' },
      { descEn: 'cause.txt records a permission cause' },
    ],
    hintsEn: [
      '`ps aux` — the %CPU column shows which process is hogging resources (pid 500). `kill 500` stops it.',
      'The log reports "Permission denied" running run_tool.sh. `ls -l scripts/` shows mode rw-r--r-- (644) — the file lacks the execute bit. `chmod +x scripts/run_tool.sh` fixes it.',
      'Verify after fixing: `ls -l scripts/` should show rwxr-xr-x, `./scripts/run_tool.sh` should run, `ps aux` should no longer show agent.py. Record the conclusion: `echo "permission denied - missing +x" > answers/cause.txt`.',
    ],
    completionNoteEn: `Two symptoms, two different mechanisms: the script failed for a missing execute bit (the filesystem's permission model — the executor is refused BEFORE the code runs); the CPU-hogging process was stopped with kill (lifecycle management). In a real harness, the tool executor catches exactly this EACCES error and turns it into an observation.`,
  },

  'lab-cli-08': {
    descriptionEn: `Docker packages an app + its environment into an image, then runs it as an isolated process (a container). This is how a harness runs tools safely.

**Goal:** walk the full lifecycle build → run → inspect → logs → stop → rm on a SIMULATED engine.

To be clear: no real image/container is created — the engine simulates state so you can practice the workflow and read the output.`,
    challengeEn: 'In ~/agent-sandbox: build the "harness-sim" image from the Dockerfile, run a container "agent-run", save its logs into evidence/container.log, then clean up (stop + rm).',
    tasks: [
      { textEn: '`cat Dockerfile` — read the image recipe' },
      { textEn: '`docker build -t harness-sim .` — build the image' },
      { textEn: '`docker images` — confirm the image exists' },
      { textEn: '`docker run --name agent-run -d harness-sim` — run the container' },
      { textEn: '`docker ps` and `docker logs agent-run` — observe' },
      { textEn: 'Save logs: `docker logs agent-run > evidence/container.log`' },
      { textEn: '`docker stop agent-run` then `docker rm agent-run` — clean up' },
    ],
    criteria: [
      { descEn: 'the harness-sim image was built' },
      { descEn: 'container.log contains the container\'s run logs' },
      { descEn: 'the agent-run container has been cleaned up' },
    ],
    hintsEn: [
      'Lifecycle: Dockerfile → `docker build -t <name> .` → image → `docker run --name <name> -d <image>` → container. `docker ps` only shows running containers; `docker ps -a` shows stopped ones too.',
      '`docker logs agent-run` prints the container\'s stdout — redirect it: `mkdir evidence` then `docker logs agent-run > evidence/container.log`.',
      'Cleanup: `docker stop agent-run` (sends a stop signal) → `docker rm agent-run`. `docker rm` on a running container is refused — stop first.',
    ],
    completionNoteEn: `This is the real container lifecycle: an image is the "blueprint" (immutable), a container is the "running instance" (with a lifecycle: running → exited → removed). In a production harness, every risky tool call runs in a container with timeout + resource limits — the same workflow you just practiced.`,
  },

  'lab-cli-09': {
    descriptionEn: `Every LLM API call is an HTTP request. Before integrating a real API, you'll practice reading request/response on deterministic MOCK endpoints — no request leaves the machine.

**Goal:** curl the mock endpoints, read status codes + JSON bodies, recognize error responses, and understand the tool_call structure an LLM returns.`,
    challengeEn: 'Call the mock endpoints in this lab; write the tool returned by /api/decision into ~/answers/tool.txt and the broken endpoint\'s status code into ~/answers/status.txt.',
    tasks: [
      { textEn: '`curl http://mock.local/api/health` — is the endpoint alive?' },
      { textEn: '`curl http://mock.local/api/tools` — view the tool list' },
      { textEn: '`curl -i http://mock.local/api/decision` — read status + body (a simulated LLM decision)' },
      { textEn: '`curl http://mock.local/api/broken` — read the error response' },
      { textEn: '`curl -X POST -d \'not-json\' http://mock.local/api/echo` — see a 400 for bad JSON' },
      { textEn: 'Write the tool name from the decision into ~/answers/tool.txt; write /api/broken\'s status code into ~/answers/status.txt' },
    ],
    criteria: [
      { descEn: 'tool.txt contains the tool name from the decision' },
      { descEn: 'status.txt contains the broken endpoint\'s status code' },
    ],
    hintsEn: [
      '`curl <url>` prints the body; `curl -i <url>` prints the status line + headers too. Read the "tool" field in /api/decision\'s JSON.',
      'Record results: `echo "read_file" > ~/answers/tool.txt` and `echo "500" > ~/answers/status.txt`.',
      'The /api/broken endpoint returns body {"error":"internal_error"} with status 500 — read it with `curl -i`. POSTing malformed JSON returns 400 — try `curl -X POST -d \'abc\' ...`.',
    ],
    completionNoteEn: `You just read a tool_call response — the exact format the LLM will return to the harness in Module 4: {"type":"tool_call","tool":..., "args":...}. Status codes tell a separate story from the body: 200 ≠ correct content, and 4xx/5xx are errors on different sides (client vs server).`,
  },

  'lab-cli-10': {
    descriptionEn: `The capstone: a nearly-complete Agent Harness repo with a config error, a missing env file, and a gitignore hole. You must make it pass evaluation.

**Goal:** combine every CLI skill learned to bring the harness to an "evaluation PASS" state.`,
    challengeEn: 'In ~/final-harness: fix "tools_dir" in config/settings.json to "./tools", create .env from the template containing MOCK_LLM_KEY, add .env to .gitignore, run `python3 eval/eval.py` until PASS.',
    tasks: [
      { textEn: '`tree` — survey the whole repo' },
      { textEn: 'Read eval/eval.py (or traces/last-run.log) — understand what evaluation needs' },
      { textEn: 'Fix config/settings.json: "tools_dir" must be "./tools" (currently "./tool" — a typo)' },
      { textEn: 'Create .env from .env.example with MOCK_LLM_KEY=demo-key' },
      { textEn: 'Add `.env` to .gitignore' },
      { textEn: '`python3 eval/eval.py` — run until PASS' },
    ],
    criteria: [
      { descEn: 'settings.json points tools_dir → "./tools"' },
      { descEn: '.env exists and contains MOCK_LLM_KEY' },
      { descEn: '.gitignore blocks .env' },
      { descEn: 'eval ran and recorded PASS' },
    ],
    hintsEn: [
      'traces/last-run.log states the 3 errors plainly: tools_dir points at a nonexistent directory, .env is missing, .gitignore doesn\'t block .env. Fix all three then run eval.',
      'Fix config: `echo \'{"tools_dir":"./tools","max_iterations":8,"timeout_sec":20}\' > config/settings.json`. Create env: `cp .env.example .env` then `echo "MOCK_LLM_KEY=demo-key" >> .env`. Gitignore: `echo ".env" >> .gitignore`.',
      'Verify with `python3 eval/eval.py` — it re-reads real state, writes eval/result.txt. If FAIL, re-read which line is wrong.',
    ],
    completionNoteEn: `You just performed the "get the repo to green" routine: read trace → fix config → create env → patch gitignore → run eval to verify. This is an engineer's daily work loop — and a preview of the final milestone: your harness will be accepted by an eval script exactly like this one.`,
  },
};

for (const [id, t] of Object.entries(EN)) {
  const e = cliExercises[id];
  if (!e) continue;
  const { tasks, criteria, ...rest } = t;
  Object.assign(e, rest);
  tasks?.forEach((x, i) => { if (e.tasks[i]) Object.assign(e.tasks[i], x); });
  criteria?.forEach((x, i) => { if (e.criteria[i]) Object.assign(e.criteria[i], x); });
}
