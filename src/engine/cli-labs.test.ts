import { describe, expect, it } from 'vitest';
import { VirtualShell, evaluate } from './cli';
import { cliExercises, cliScripts } from './cli-labs';

// Every CLI exercise must be solvable — drive each through its intended
// command sequence and assert the evaluator reports all criteria pass.
// This guards against authoring exercises whose criteria can't be met.

const SOLUTIONS: Record<string, string[]> = {
  'lab-cli-01': [
    'pwd', 'ls', 'tree project',
    'echo src/main.py > answers/entry.txt',
    'cd project/src',
  ],
  'lab-cli-02': [
    'mkdir -p harness/src harness/tests',
    'touch harness/src/main.py harness/src/tools.py',
    'echo "# harness project" > harness/README.md',
    'echo \'{"model":"mock","max_iterations":5}\' > harness/config.json',
    'tree harness',
  ],
  'lab-cli-03': [
    'cat config/app.json',
    'cp config/app.json config/app.json.bak',
    'echo \'{"name":"agent-harness","max_iterations":10,"timeout_sec":30}\' > config/app.json',
    'mv notes.txt archive/',
    'echo "MOCK_API_KEY=changeme" > .env.example',
  ],
  'lab-cli-04': [
    'env',
    'export LLM_API_KEY=demo-key-000',
    'echo $LLM_API_KEY',
    'echo ".env" >> .gitignore',
  ],
  'lab-cli-05': [
    'tree harness',
    'cd harness',
    'grep -r "def" src/',
    'find . -name "*.json"',
    'echo "config/tools.json" > ~/answers/registry-path.txt',
    'echo "run_agent" > ~/answers/entry-fn.txt',
  ],
  'lab-cli-06': [
    'cat logs/run-042.log',
    'cat config/tools.json',
    'ls workspace/',
    'echo \'{"workspace":"workspace","output_dir":"reports","report_name":"report.md"}\' > config/tools.json',
    'python3 verify.py',
  ],
  'lab-cli-07': [
    'ps aux',
    'cat logs/exec.log',
    'ls -l scripts/',
    'chmod +x scripts/run_tool.sh',
    'kill 500',
    'echo "permission denied - missing +x" > answers/cause.txt',
  ],
  'lab-cli-08': [
    'cat Dockerfile',
    'docker build -t harness-sim .',
    'docker images',
    'docker run --name agent-run -d harness-sim',
    'docker logs agent-run > evidence/container.log',
    'docker stop agent-run',
    'docker rm agent-run',
  ],
  'lab-cli-09': [
    'curl http://mock.local/api/health',
    'curl http://mock.local/api/decision',
    'curl -i http://mock.local/api/broken',
    'curl -X POST -d \'not-json\' http://mock.local/api/echo',
    'echo "read_file" > ~/answers/tool.txt',
    'echo "500" > ~/answers/status.txt',
  ],
  'lab-cli-10': [
    'tree',
    'cat traces/last-run.log',
    'echo \'{"tools_dir":"./tools","max_iterations":8,"timeout_sec":20}\' > config/settings.json',
    'cp .env.example .env',
    'echo "MOCK_LLM_KEY=demo-key" >> .env',
    'echo ".env" >> .gitignore',
    'python3 eval/eval.py',
  ],
};

describe('cli-labs: every exercise is solvable', () => {
  for (const [id, ex] of Object.entries(cliExercises)) {
    it(`${id} reaches all criteria via its solution`, () => {
      const sh = new VirtualShell({ ...ex.setup, scripts: cliScripts[id] });
      // before solving: at least one criterion should be unmet
      const before = evaluate(sh, ex.criteria);
      expect(before.length).toBeGreaterThan(0);
      for (const cmd of SOLUTIONS[id] ?? []) sh.exec(cmd);
      const after = evaluate(sh, ex.criteria);
      const failed = after.filter(r => !r.ok);
      expect(failed.map(f => `${f.id}: ${f.detail}`)).toEqual([]);
    });

    it(`${id} reset restores the un-solved state`, () => {
      const sh = new VirtualShell({ ...ex.setup, scripts: cliScripts[id] });
      for (const cmd of SOLUTIONS[id] ?? []) sh.exec(cmd);
      expect(evaluate(sh, ex.criteria).every(r => r.ok)).toBe(true);
      sh.reset();
      const res = evaluate(sh, ex.criteria);
      expect(res.some(r => !r.ok)).toBe(true);
    });
  }
});
