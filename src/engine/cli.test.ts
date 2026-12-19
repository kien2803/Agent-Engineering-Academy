import { describe, expect, it } from 'vitest';
import { HOME, VirtualShell, evaluate, resolvePath } from './cli';
import type { CliCriterion } from './types';

function shell(init: ConstructorParameters<typeof VirtualShell>[0] = {}) {
  return new VirtualShell(init);
}

const projFs = {
  dirs: [`${HOME}/project`, `${HOME}/project/src`, `${HOME}/project/tests`],
  files: {
    [`${HOME}/project/README.md`]: '# Demo project\nentry point: src/main.py\n',
    [`${HOME}/project/src/main.py`]: 'print("hello")\n',
    [`${HOME}/project/notes.txt`]: 'alpha\nbeta\ngamma\n',
  },
};

describe('path resolution', () => {
  it('resolves relative, absolute, dot and dotdot', () => {
    expect(resolvePath('/a/b', 'c')).toBe('/a/b/c');
    expect(resolvePath('/a/b', '/x/y')).toBe('/x/y');
    expect(resolvePath('/a/b', '../c')).toBe('/a/c');
    expect(resolvePath('/a/b', './c')).toBe('/a/b/c');
    expect(resolvePath('/a', '..')).toBe('/');
    expect(resolvePath('/', '..')).toBe('/');            // cannot escape virtual root
    expect(resolvePath('/a/b', '~/x')).toBe(HOME + '/x');
    expect(resolvePath('/a', 'x//y/../z')).toBe('/a/x/z');
  });
});

describe('basic commands', () => {
  it('pwd returns cwd; cd changes it', () => {
    const sh = shell(projFs);
    expect(sh.exec('pwd').stdout).toBe(HOME);
    sh.exec('cd project/src');
    expect(sh.exec('pwd').stdout).toBe(HOME + '/project/src');
    sh.exec('cd ..');
    expect(sh.cwd).toBe(HOME + '/project');
    sh.exec('cd /tmp');
    expect(sh.cwd).toBe('/tmp');
    sh.exec('cd ~');
    expect(sh.cwd).toBe(HOME);
    expect(sh.exec('cd /nonexistent').code).toBe(1);
  });

  it('ls lists dir entries, dirs marked with /', () => {
    const sh = shell(projFs);
    sh.exec('cd project');
    const out = sh.exec('ls').stdout;
    expect(out).toContain('README.md');
    expect(out).toContain('src/');
    expect(out).toContain('tests/');
    expect(out).toContain('notes.txt');
  });

  it('mkdir creates dirs; -p makes parents; error on existing', () => {
    const sh = shell();
    sh.exec('mkdir -p a/b/c');
    expect(sh.nodeAt('/home/learner/a/b/c')?.type).toBe('dir');
    expect(sh.exec('mkdir a').code).toBe(1);
    expect(sh.exec('mkdir a/b/c').code).toBe(1);
    expect(sh.exec('mkdir -p a/b/c').code).toBe(0); // -p tolerates existing
    expect(sh.exec('mkdir x/y').code).toBe(1);      // missing parent without -p
  });

  it('touch creates files', () => {
    const sh = shell();
    sh.exec('touch new.txt');
    expect(sh.nodeAt(`${HOME}/new.txt`)?.type).toBe('file');
  });

  it('cat reads file content; error for missing', () => {
    const sh = shell(projFs);
    const r = sh.exec('cat project/notes.txt');
    expect(r.stdout).toBe('alpha\nbeta\ngamma\n');
    expect(sh.exec('cat nope.txt').code).toBe(1);
  });

  it('echo > writes, >> appends', () => {
    const sh = shell();
    sh.exec('echo hello > f.txt');
    expect(sh.readFile(`${HOME}/f.txt`)).toBe('hello\n');
    sh.exec('echo world >> f.txt');
    expect(sh.readFile(`${HOME}/f.txt`)).toBe('hello\nworld\n');
    sh.exec('echo reset > f.txt');
    expect(sh.readFile(`${HOME}/f.txt`)).toBe('reset\n');
  });

  it('cp copies content; mv renames', () => {
    const sh = shell(projFs);
    sh.exec('cp project/notes.txt project/copy.txt');
    expect(sh.readFile(`${HOME}/project/copy.txt`)).toBe('alpha\nbeta\ngamma\n');
    sh.exec('mv project/copy.txt project/moved.txt');
    expect(sh.nodeAt(`${HOME}/project/copy.txt`)).toBeNull();
    expect(sh.readFile(`${HOME}/project/moved.txt`)).toBe('alpha\nbeta\ngamma\n');
  });

  it('cp -r copies directories; without -r refuses', () => {
    const sh = shell(projFs);
    expect(sh.exec('cp project/src project/src2').code).toBe(1);
    expect(sh.exec('cp -r project/src project/src2').code).toBe(0);
    expect(sh.readFile(`${HOME}/project/src2/main.py`)).toBe('print("hello")\n');
  });

  it('rm removes files, needs -r for dirs, cannot escape root', () => {
    const sh = shell(projFs);
    expect(sh.exec('rm project/src').code).toBe(1);        // dir without -r
    expect(sh.exec('rm -r project/src').code).toBe(0);
    expect(sh.nodeAt(`${HOME}/project/src`)).toBeNull();
    expect(sh.exec('rm project/notes.txt').code).toBe(0);
    expect(sh.exec('rm -r /').code).toBe(1);                // refuses root
    expect(sh.exec('rm nope').code).toBe(1);
  });

  it('find locates by name/type', () => {
    const sh = shell(projFs);
    const out = sh.exec('find /home/learner -name "*.py"').stdout;
    expect(out).toContain('/home/learner/project/src/main.py');
    expect(out).not.toContain('README');
    const d = sh.exec('find /home/learner/project -type d').stdout;
    expect(d).toContain('/home/learner/project/tests');
  });

  it('grep matches lines, -n numbers, pipes work', () => {
    const sh = shell(projFs);
    expect(sh.exec('grep beta project/notes.txt').stdout).toBe('beta');
    expect(sh.exec('grep -n gamma project/notes.txt').stdout).toBe('3:gamma');
    expect(sh.exec('cat project/notes.txt | grep alpha').stdout).toBe('alpha');
    expect(sh.exec('grep -v beta project/notes.txt').stdout).toBe('alpha\ngamma');
    expect(sh.exec('grep zzz project/notes.txt').code).toBe(1);
  });

  it('head/tail/wc work', () => {
    const sh = shell(projFs);
    expect(sh.exec('head -n 2 project/notes.txt').stdout).toBe('alpha\nbeta');
    expect(sh.exec('tail -n 1 project/notes.txt').stdout).toBe('gamma');
    expect(sh.exec('wc -l project/notes.txt').stdout).toBe('3 project/notes.txt');
  });

  it('env/export/$VAR and $? exit status', () => {
    const sh = shell();
    sh.exec('export FOO=bar');
    expect(sh.env.FOO).toBe('bar');
    expect(sh.exec('echo $FOO').stdout).toBe('bar');
    expect(sh.exec('env').stdout).toContain('FOO=bar');
    sh.exec('false');
    expect(sh.exec('echo $?').stdout).toBe('1');
    sh.exec('true');
    expect(sh.exec('echo $?').stdout).toBe('0');
  });

  it('unknown commands return helpful errors', () => {
    const sh = shell();
    const r = sh.exec('frobnicate --all');
    expect(r.code).toBe(127);
    expect(r.stderr).toContain('command not found');
    expect(r.stderr).toContain('help');
  });

  it('chmod changes mode; permission denied for non-exec ./script', () => {
    const sh = shell({ files: { [`${HOME}/run.sh`]: 'echo hi' } });
    const r = sh.exec('./run.sh');
    expect(r.code).toBe(126);
    expect(r.stderr).toContain('Permission denied');
    sh.exec('chmod +x run.sh');
    expect((sh.nodeAt(`${HOME}/run.sh`)!.mode & 0o111) !== 0).toBe(true);
  });
});

describe('reset', () => {
  it('restores initial filesystem, env and cwd', () => {
    const sh = shell(projFs);
    sh.exec('rm -r project/src');
    sh.exec('export X=1');
    sh.exec('cd /tmp');
    sh.reset();
    expect(sh.cwd).toBe(HOME);
    expect(sh.env.X).toBeUndefined();
    expect(sh.readFile(`${HOME}/project/src/main.py`)).toBe('print("hello")\n');
    expect(sh.history).toEqual([]);
  });
});

describe('evaluator', () => {
  const criteria: CliCriterion[] = [
    { id: 'c1', desc: 'tests dir tồn tại', check: { type: 'dirExists', path: `${HOME}/project/tests` } },
    { id: 'c2', desc: 'main.py tồn tại', check: { type: 'fileExists', path: `${HOME}/project/src/main.py` } },
    { id: 'c3', desc: 'README chứa entry point', check: { type: 'fileContains', path: `${HOME}/project/README.md`, text: 'entry point' } },
    { id: 'c4', desc: 'file goal.txt tồn tại', check: { type: 'fileExists', path: `${HOME}/goal.txt` } },
    { id: 'c5', desc: 'env MODE=demo', check: { type: 'envEquals', name: 'MODE', value: 'demo' } },
  ];

  it('detects complete and incomplete objectives against real state', () => {
    const sh = shell(projFs);
    let res = evaluate(sh, criteria);
    expect(res.filter(r => r.ok).map(r => r.id)).toEqual(['c1', 'c2', 'c3']);
    sh.exec('touch goal.txt');
    sh.exec('export MODE=demo');
    res = evaluate(sh, criteria);
    expect(res.every(r => r.ok)).toBe(true);
  });

  it('check survives cwd changes when paths are absolute', () => {
    const sh = shell(projFs);
    sh.exec('cd /tmp');
    const res = evaluate(sh, criteria);
    expect(res.find(r => r.id === 'c2')!.ok).toBe(true);
  });
});

describe('docker simulation', () => {
  const dockerFs = {
    dirs: [`${HOME}/app`],
    files: { [`${HOME}/app/Dockerfile`]: 'FROM python:3.11-slim\nWORKDIR /app\nCOPY . /app\nCMD ["python","main.py"]\n' },
  };

  it('build -> images -> run -> ps -> logs -> stop -> rm lifecycle', () => {
    const sh = shell(dockerFs);
    sh.exec(`cd ${HOME}/app`);
    const b = sh.exec('docker build -t harness .');
    expect(b.code).toBe(0);
    expect(sh.exec('docker images').stdout).toContain('harness');

    const run = sh.exec('docker run --name agent -d harness');
    expect(run.code).toBe(0);
    const ps = sh.exec('docker ps').stdout;
    expect(ps).toContain('agent');
    expect(sh.exec('docker logs agent').stdout).toContain('simulated');

    expect(sh.exec('docker stop agent').code).toBe(0);
    expect(sh.exec('docker ps').stdout).not.toContain('agent');
    expect(sh.exec('docker ps -a').stdout).toContain('Exited');

    expect(sh.exec('docker rm agent').code).toBe(0);
    expect(sh.exec('docker ps -a').stdout).not.toContain('agent');
  });

  it('invalid docker commands do not alter state', () => {
    const sh = shell(dockerFs);
    expect(sh.exec('docker run --name x nonexistent-image').code).not.toBe(0);
    expect(sh.docker.containers.length).toBe(0);
    expect(sh.exec('docker build -t noctx .').code).not.toBe(0); // no Dockerfile in cwd
    expect(sh.docker.images.length).toBe(0);
    expect(sh.exec('docker frobnicate').code).not.toBe(0);
  });

  it('cannot rm a running container without -f', () => {
    const sh = shell({ dockerImages: [{ name: 'img', size: '50MB' }] });
    sh.exec('docker run --name c1 img');
    expect(sh.exec('docker rm c1').code).not.toBe(0);
    expect(sh.docker.containers.length).toBe(1);
    sh.exec('docker stop c1');
    expect(sh.exec('docker rm c1').code).toBe(0);
  });

  it('evaluator sees docker state', () => {
    const sh = shell({ dockerImages: [{ name: 'img', size: '50MB' }] });
    const cs: CliCriterion[] = [
      { id: 'i', desc: 'image', check: { type: 'dockerImageExists', name: 'img' } },
      { id: 'r', desc: 'running', check: { type: 'dockerContainerRunning', name: 'c1' } },
    ];
    expect(evaluate(sh, cs).map(r => r.ok)).toEqual([true, false]);
    sh.exec('docker run --name c1 img');
    expect(evaluate(sh, cs).map(r => r.ok)).toEqual([true, true]);
  });
});

describe('curl mock endpoints', () => {
  it('returns canned responses and resolves errors deterministically', () => {
    const sh = shell({
      endpoints: {
        'http://mock.local/api/task': { status: 200, body: '{"task":"ok"}' },
        'http://mock.local/api/missing': { status: 404, body: '{"error":"not_found"}' },
      },
    });
    expect(sh.exec('curl http://mock.local/api/task').stdout).toBe('{"task":"ok"}');
    expect(sh.exec('curl -i http://mock.local/api/missing').stdout).toContain('404');
    const bad = sh.exec('curl http://unresolvable.invalid/x');
    expect(bad.code).toBe(6);
    expect(bad.stderr).toContain('Could not resolve host');
    const malformed = sh.exec("curl -X POST -d 'not-json' http://mock.local/api/task");
    expect(malformed.stdout).toContain('invalid_json');
  });
});

describe('processes', () => {
  it('ps lists simulated processes; kill removes them', () => {
    const sh = shell({ processes: [{ pid: 500, user: 'learner', command: 'python3 agent.py', cpu: 12, mem: 4 }] });
    expect(sh.exec('ps aux').stdout).toContain('agent.py');
    expect(sh.exec('kill 500').code).toBe(0);
    expect(sh.exec('ps aux').stdout).not.toContain('agent.py');
    expect(sh.exec('kill 9999').code).toBe(1);
  });
});

describe('pipes and quoting', () => {
  it('multi-stage pipe chains stdout correctly', () => {
    const sh = shell(projFs);
    const out = sh.exec('cat project/notes.txt | grep -v beta | wc -l').stdout;
    expect(out.trim()).toBe('2');
  });
  it('quoted strings preserved; escaped chars handled', () => {
    const sh = shell();
    sh.exec('echo "a b  c" > q.txt');
    expect(sh.readFile(`${HOME}/q.txt`)).toBe('a b  c\n');
    sh.exec("echo 'no $HOME expansion' > s.txt");
    expect(sh.readFile(`${HOME}/s.txt`)).toBe('no $HOME expansion\n');
  });
});

describe('unsupported syntax fails loudly', () => {
  it('rejects ; && & and backticks instead of swallowing them', () => {
    const sh = shell();
    expect(sh.exec('echo a; echo b').code).toBe(2);
    expect(sh.exec('echo a && echo b').code).toBe(2);
    expect(sh.exec('sleep 5 &').code).toBe(2);
    expect(sh.exec('echo hi > f 2>&1').code).toBe(2);
    expect(sh.nodeAt(`${HOME}/f`)).toBeNull();      // no stray file created
    expect(sh.nodeAt(`${HOME}/&1`)).toBeNull();
  });
});

describe('mv/cp safety', () => {
  it('mv a a errors and keeps the file', () => {
    const sh = shell();
    sh.exec('touch a');
    expect(sh.exec('mv a a').code).toBe(1);
    expect(sh.nodeAt(`${HOME}/a`)?.type).toBe('file');
  });
  it('mv dir into its own subtree errors instead of losing the dir', () => {
    const sh = shell();
    sh.exec('mkdir -p a/b');
    expect(sh.exec('mv a a/b').code).toBe(1);
    expect(sh.nodeAt(`${HOME}/a`)?.type).toBe('dir');
    expect(sh.nodeAt(`${HOME}/a/b`)?.type).toBe('dir');
  });
  it('cp -r dir into its own subtree errors', () => {
    const sh = shell();
    sh.exec('mkdir -p a/b');
    expect(sh.exec('cp -r a a/b').code).toBe(1);
  });
});

describe('expansion', () => {
  it('expands a bare ~ word to HOME', () => {
    const sh = shell();
    expect(sh.exec('echo ~').stdout).toBe(HOME);
    expect(sh.exec('echo "~/x"').stdout).toBe('~/x');
  });
  it('expands the unquoted part of a mixed-quote token', () => {
    const sh = shell();
    expect(sh.exec("echo 'a'$USER").stdout).toBe('alearner');
    expect(sh.exec('echo \\$USER').stdout).toBe('$USER');
    expect(sh.exec('echo "\\$USER"').stdout).toBe('$USER');
  });
  it('expands * globs against the vfs; literal when no match', () => {
    const sh = shell(projFs);
    sh.exec('cd project');
    const out = sh.exec('ls *.txt').stdout;
    expect(out).toBe('notes.txt');
    expect(sh.exec('echo *.nope').stdout).toBe('*.nope');
    expect(sh.exec('echo "*.txt"').stdout).toBe('*.txt'); // quoted glob stays literal
  });
  it('echo -n writes no trailing newline through redirect', () => {
    const sh = shell();
    sh.exec('echo -n hi > f');
    expect(sh.readFile(`${HOME}/f`)).toBe('hi');
    sh.exec('echo hi > g');
    expect(sh.readFile(`${HOME}/g`)).toBe('hi\n');
  });
  it('export without = keeps/initialises the variable', () => {
    const sh = shell();
    expect(sh.exec('export FOO').code).toBe(0);
    expect(sh.env.FOO).toBe('');
    sh.exec('export FOO=bar');
    expect(sh.env.FOO).toBe('bar');
  });
});

describe('docker arg validation', () => {
  it('docker run flags require values', () => {
    const sh = shell({ dockerImages: [{ name: 'img', size: '50MB' }] });
    expect(sh.exec('docker run -e').code).toBe(125);
    expect(sh.exec('docker run --name').code).toBe(125);
    expect(sh.docker.containers.length).toBe(0);
  });
});
