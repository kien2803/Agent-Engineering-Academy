// Virtual CLI Environment — a deterministic, fully in-browser shell simulator.
//
// IMPORTANT: this is NOT a real shell. Nothing executes outside this sandbox.
// Files live in a virtual tree rooted at '/'; processes, Docker and curl
// responses are explicitly simulated fixtures. The point is to teach real
// command semantics on state you can inspect — not to pretend we have Linux.

import type { CliCriterion, CliExercise, CliMockEndpoint, SimProcessDef } from './types';

export const HOME = '/home/learner';
export const USER = 'learner';
export const HOST = 'aea-vm';

// ---------- virtual filesystem ----------
export interface VFile { type: 'file'; content: string; mode: number }
export interface VDir { type: 'dir'; children: Record<string, VNode>; mode: number }
export type VNode = VFile | VDir;

const vdir = (mode = 0o755): VDir => ({ type: 'dir', children: {}, mode });
const vfile = (content = '', mode = 0o644): VFile => ({ type: 'file', content, mode });

// ---------- docker simulation ----------
export interface SimImage { id: string; name: string; size: string; created: string }
export interface SimContainer {
  id: string; name: string; image: string;
  status: 'running' | 'exited'; exitCode: number;
  command: string; ports: string; env: string[]; logs: string[];
}
interface DockerState { images: SimImage[]; containers: SimContainer[]; seq: number }

// ---------- shell init ----------
export type ScriptHandler = (sh: VirtualShell, args: string[]) => CommandResult;

export interface ShellInit extends NonNullable<CliExercise['setup']> {
  /** abs path -> handler for `bash f`, `python3 f`, `./f` */
  scripts?: Record<string, ScriptHandler>;
}

export interface CommandResult {
  stdout: string;
  stderr: string;
  code: number;
  clear?: boolean;
  /** echo -n: redirect writes no trailing newline */
  noNewline?: boolean;
}

const ok = (stdout = ''): CommandResult => ({ stdout, stderr: '', code: 0 });
const fail = (stderr: string, code = 1): CommandResult => ({ stdout: '', stderr, code });

// ---------- tokenizer / parser ----------
interface Tok {
  text: string;
  quoted: 'none' | 'single' | 'double';
  /** per-char mask: '1' = protected from expansion (single-quoted or escaped) */
  smask: string;
}

function tokenize(line: string): Tok[] | { error: string } {
  const toks: Tok[] = [];
  let i = 0, cur = '', mask = '', quoted: Tok['quoted'] = 'none', has = false;
  let tokQuote: Tok['quoted'] = 'none'; // quote mode the token STARTED with
  const push = () => { if (has) { toks.push({ text: cur, quoted: tokQuote, smask: mask }); cur = ''; mask = ''; quoted = 'none'; has = false; tokQuote = 'none'; } };
  const mark = () => { if (!has) tokQuote = quoted; };
  const add = (ch: string, m: '0' | '1') => { mark(); cur += ch; mask += m; has = true; };
  while (i < line.length) {
    const c = line[i];
    if (quoted === 'none' && /\s/.test(c)) { push(); i++; continue; }
    if (quoted === 'none' && (c === ';' || c === '&' || c === '`'))
      return { error: `unsupported syntax '${c}' — Virtual CLI chưa hỗ trợ ; && || & ` + '`' + ` hay 2>&1. Chạy từng lệnh một.` };
    if (quoted === 'none' && (c === '|' || c === '>' || c === '<')) {
      push();
      if (c === '>' && line[i + 1] === '>') { toks.push({ text: '>>', quoted: 'none', smask: '00' }); i += 2; }
      else { toks.push({ text: c, quoted: 'none', smask: '0' }); i++; }
      continue;
    }
    if (quoted === 'none' && c === "'") { quoted = 'single'; mark(); has = true; i++; continue; }
    if (quoted === 'none' && c === '"') { quoted = 'double'; mark(); has = true; i++; continue; }
    if (quoted === 'single' && c === "'") { quoted = 'none'; i++; continue; }
    if (quoted === 'double' && c === '"') { quoted = 'none'; i++; continue; }
    if (quoted === 'double' && c === '\\' && i + 1 < line.length && (line[i + 1] === '"' || line[i + 1] === '\\' || line[i + 1] === '$')) {
      add(line[i + 1], line[i + 1] === '$' ? '1' : '0'); i += 2; continue;
    }
    if (quoted === 'none' && c === '\\' && i + 1 < line.length) { add(line[i + 1], '1'); i += 2; continue; }
    add(c, quoted === 'single' ? '1' : '0'); i++;
  }
  if (quoted !== 'none') return { error: `unterminated ${quoted} quote` };
  push();
  return toks;
}

// $VAR, ${VAR}, $? — skipped at positions masked by single quotes / backslash.
function expandVar(s: string, sh: VirtualShell, smask = ''): string {
  return s.replace(/\$\{(\w+)\}|\$\?|\$(\w+)/g, (m, g1, g2, offset: number) => {
    if (smask[offset] === '1') return m;
    if (m === '$?') return String(sh.lastExit);
    return sh.env[g1 ?? g2] ?? '';
  });
}

// ---------- helpers ----------
export function resolvePath(cwd: string, p: string): string {
  if (p.startsWith('~')) p = HOME + p.slice(1);
  if (!p.startsWith('/')) p = cwd + '/' + p;
  const parts: string[] = [];
  for (const seg of p.split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') { parts.pop(); continue; }
    parts.push(seg);
  }
  return '/' + parts.join('/');
}

export function displayPath(cwd: string): string {
  return cwd === HOME ? '~' : cwd.startsWith(HOME + '/') ? '~' + cwd.slice(HOME.length) : cwd;
}

function modeStr(n: VNode): string {
  const m = (n.mode ?? (n.type === 'dir' ? 0o755 : 0o644));
  const bits = [(m >> 6) & 7, (m >> 3) & 7, m & 7];
  const r = (b: number) => (b & 4 ? 'r' : '-') + (b & 2 ? 'w' : '-') + (b & 1 ? 'x' : '-');
  return (n.type === 'dir' ? 'd' : '-') + bits.map(r).join('');
}

function fmtSize(n: VNode): number {
  if (n.type === 'dir') return 4096;
  return n.content.length;
}

// ---------- the shell ----------
export class VirtualShell {
  fs: VDir = vdir();
  cwd = HOME;
  env: Record<string, string> = {};
  history: string[] = [];
  lastExit = 0;
  processes: SimProcessDef[] = [];
  docker: DockerState = { images: [], containers: [], seq: 1 };
  endpoints: Record<string, CliMockEndpoint> = {};
  scripts: Record<string, ScriptHandler> = {};

  private init: ShellInit;

  constructor(init: ShellInit = {}) {
    this.init = init;
    this.reset();
  }

  reset() {
    this.fs = vdir();
    this.mkdirp('/home');
    this.mkdirp(HOME);
    this.mkdirp('/tmp');
    this.mkdirp('/etc');
    for (const d of this.init.dirs ?? []) this.mkdirp(d);
    for (const [p, content] of Object.entries(this.init.files ?? {})) {
      const abs = resolvePath('/', p);
      this.mkdirp(parentPath(abs));
      const node = this.nodeAt(abs);
      if (node?.type === 'file') node.content = content;
      else this.put(abs, vfile(content));
    }
    for (const [p, m] of Object.entries(this.init.modes ?? {})) {
      const n = this.nodeAt(resolvePath('/', p));
      if (n) n.mode = m;
    }
    this.env = {
      USER, HOME, HOSTNAME: HOST, SHELL: '/bin/vsh',
      PATH: '/usr/local/bin:/usr/bin:/bin',
      TERM: 'vterm', LANG: 'en_US.UTF-8',
      ...(this.init.env ?? {}),
    };
    this.cwd = this.init.cwd ? resolvePath('/', this.init.cwd) : HOME;
    if (!this.nodeAt(this.cwd) || this.nodeAt(this.cwd)!.type !== 'dir') this.cwd = HOME;
    this.history = [];
    this.lastExit = 0;
    this.processes = [
      { pid: 1, user: 'root', command: '/sbin/init', cpu: 0, mem: 1 },
      { pid: 42, user: 'root', command: 'sshd', cpu: 0, mem: 1 },
      { pid: 137, user: USER, command: 'vsh (virtual shell)', cpu: 0, mem: 1 },
      ...(this.init.processes ?? []),
    ];
    this.docker = { images: [], containers: [], seq: 1 };
    for (const img of this.init.dockerImages ?? []) {
      this.docker.images.push({ id: `sha256:${this.freshId('img')}`, name: img.name, size: img.size, created: '2 weeks ago' });
    }
    this.endpoints = { ...(this.init.endpoints ?? {}) };
    this.scripts = { ...(this.init.scripts ?? {}) };
  }

  freshId(prefix: string): string {
    return `${prefix}${(this.docker.seq++).toString(16).padStart(4, '0')}`;
  }

  // ----- fs primitives (all take resolved absolute paths) -----
  nodeAt(abs: string): VNode | null {
    if (abs === '/') return this.fs;
    let cur: VNode = this.fs;
    for (const seg of abs.split('/').filter(Boolean)) {
      if (cur.type !== 'dir') return null;
      cur = cur.children[seg];
      if (!cur) return null;
    }
    return cur;
  }

  parentOf(abs: string): { dir: VDir; name: string } | null {
    const pp = parentPath(abs);
    const name = basename(abs);
    const d = this.nodeAt(pp);
    return d?.type === 'dir' && name ? { dir: d, name } : null;
  }

  private put(abs: string, node: VNode): boolean {
    const p = this.parentOf(abs);
    if (!p) return false;
    p.dir.children[p.name] = node;
    return true;
  }

  mkdirp(abs: string) {
    let cur = this.fs;
    for (const seg of abs.split('/').filter(Boolean)) {
      const next = cur.children[seg];
      if (next?.type === 'dir') { cur = next; continue; }
      if (next) return; // file in the way — stop
      const d = vdir();
      cur.children[seg] = d;
      cur = d;
    }
  }

  resolve(p: string): string { return resolvePath(this.cwd, p); }

  readFile(abs: string): string | null {
    const n = this.nodeAt(abs);
    return n?.type === 'file' ? n.content : null;
  }

  writeFile(abs: string, content: string, append: boolean): CommandResult | null {
    const n = this.nodeAt(abs);
    if (n?.type === 'dir') return fail(`vsh: ${abs}: Is a directory`);
    if (n) { n.content = append ? n.content + content : content; return null; }
    const par = this.parentOf(abs);
    if (!par) return fail(`vsh: ${abs}: No such file or directory`);
    par.dir.children[par.name] = vfile(content);
    return null;
  }

  // ----- main entry -----
  exec(line: string): CommandResult {
    const trimmed = line.trim();
    if (!trimmed) return ok();
    this.history.push(trimmed);

    const toks = tokenize(trimmed);
    if (!Array.isArray(toks)) {
      this.lastExit = 2;
      return fail(`vsh: syntax error: ${toks.error}`, 2);
    }

    // split into pipeline segments
    const segments: Tok[][] = [[]];
    for (const t of toks) {
      if (t.text === '|' && t.quoted === 'none') segments.push([]);
      else segments[segments.length - 1].push(t);
    }
    if (segments.some(s => s.length === 0)) {
      this.lastExit = 2;
      return fail("vsh: syntax error near unexpected token `|'", 2);
    }

    let stdin = '';
    const errs: string[] = [];
    let lastCode = 0;
    let cleared = false;

    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      // expansion: vars (respecting quote mask), leading ~, then globs.
      // `op` marks real unquoted shell operators — expanded text never becomes one.
      const items = seg.flatMap(t => {
        const isOp = t.quoted === 'none' && (t.text === '>' || t.text === '>>' || t.text === '<');
        if (isOp) return [{ text: t.text, op: true }];
        const text = expandVar(t.text, this, t.smask);
        const tilde = t.quoted === 'none' ? text.replace(/^~(?=\/|$)/, HOME) : text;
        return this.globExpand(tilde, t.quoted === 'none').map(s => ({ text: s, op: false }));
      });

      // redirection: find '>' or '>>' (only applies to last segment)
      let redirect: { mode: 'w' | 'a'; file: string } | null = null;
      const cmdArgs: string[] = [];
      for (let j = 0; j < items.length; j++) {
        const it = items[j];
        if (it.op && (it.text === '>' || it.text === '>>')) {
          if (j + 1 >= items.length) {
            this.lastExit = 2;
            return fail("vsh: syntax error near unexpected token `newline'", 2);
          }
          redirect = { mode: it.text === '>' ? 'w' : 'a', file: items[j + 1].text };
          j++;
        } else if (it.op && it.text === '<') {
          if (j + 1 >= items.length) return fail("vsh: syntax error near unexpected token `newline'", 2);
          const f = this.readFile(this.resolve(items[j + 1].text));
          if (f === null) { errs.push(`vsh: ${items[j + 1].text}: No such file or directory`); lastCode = 1; j++; continue; }
          stdin = f;
          j++;
        } else {
          cmdArgs.push(it.text);
        }
      }

      if (cmdArgs.length === 0) {
        if (redirect) { // `> file` alone: truncate/create
          const r = this.writeFile(this.resolve(redirect.file), '', redirect.mode === 'a');
          if (r) { errs.push(r.stderr); lastCode = r.code; }
        }
        continue;
      }

      const res = this.runCommand(cmdArgs, stdin);
      errs.push(...(res.stderr ? [res.stderr] : []));
      lastCode = res.code;
      if (res.clear) cleared = true;

      if (redirect) {
        const r = this.writeFile(this.resolve(redirect.file), res.stdout ? res.stdout + (res.noNewline ? '' : '\n') : '', redirect.mode === 'a');
        if (r) { errs.push(r.stderr); lastCode = r.code; }
        stdin = '';
      } else {
        stdin = res.stdout;
      }
    }

    this.lastExit = lastCode;
    // stdin of last segment is the final stdout (when it wasn't redirected)
    const lastSeg = segments[segments.length - 1];
    const lastRedirected = lastSeg.some(t => (t.text === '>' || t.text === '>>') && t.quoted === 'none');
    const stdout = lastRedirected ? '' : stdin;
    return { stdout, stderr: errs.filter(Boolean).join('\n'), code: lastCode, clear: cleared };
  }

  private runCommand(args: string[], stdin: string): CommandResult {
    const [cmd, ...rest] = args;
    // ./script or /abs/path → try to execute a file
    if (cmd.includes('/')) {
      const abs = this.resolve(cmd);
      const n = this.nodeAt(abs);
      if (!n) return fail(`vsh: ${cmd}: No such file or directory`, 127);
      if (n.type === 'dir') return fail(`vsh: ${cmd}: Is a directory`, 126);
      if ((n.mode & 0o111) === 0) return fail(`vsh: ${cmd}: Permission denied (file không có quyền thực thi — xem 'chmod +x')`, 126);
      const h = this.runScript(abs, rest);
      if (h) return h;
      return fail(`vsh: ${cmd}: không có handler mô phỏng cho script này trong Virtual CLI.`, 126);
    }
    const fn = COMMANDS[cmd];
    if (!fn) return fail(`vsh: command not found: ${cmd}. Gõ 'help' để xem các lệnh được hỗ trợ.`, 127);
    try {
      return fn(this, rest, stdin);
    } catch (e) {
      return fail(`vsh: ${cmd}: internal error: ${String(e)}`);
    }
  }

  runScript(abs: string, args: string[]): CommandResult | null {
    const h = this.scripts[abs];
    return h ? h(this, args) : null;
  }

  /** Expand one word's glob (* ?) against the VFS; literal if no match. */
  globExpand(word: string, enabled: boolean): string[] {
    if (!enabled || !/[*?]/.test(word)) return [word];
    const abs = this.resolve(word);
    const slash = abs.lastIndexOf('/');
    const dirAbs = slash <= 0 ? '/' : abs.slice(0, slash);
    const pat = abs.slice(slash + 1);
    if (/[*?]/.test(dirAbs)) return [word]; // multi-segment globs unsupported
    const d = this.nodeAt(dirAbs);
    if (!d || d.type !== 'dir') return [word];
    const matches = Object.keys(d.children)
      .filter(k => globMatch(k, pat) && (pat.startsWith('.') || !k.startsWith('.')))
      .sort();
    if (!matches.length) return [word];
    const prefix = word.slice(0, word.length - basename(word).length);
    return matches.map(m => prefix + m);
  }

  // ----- tree snapshot for UI -----
  treeSnapshot(abs = this.cwd, depth = 3): { path: string; name: string; type: 'file' | 'dir'; mode: number }[] {
    const out: { path: string; name: string; type: 'file' | 'dir'; mode: number }[] = [];
    const walk = (p: string, name: string, d: number) => {
      const n = this.nodeAt(p);
      if (!n || d < 0) return;
      out.push({ path: p, name, type: n.type, mode: n.mode });
      if (n.type === 'dir') {
        for (const k of Object.keys(n.children).sort()) walk(p === '/' ? '/' + k : p + '/' + k, k, d - 1);
      }
    };
    walk(abs, abs === '/' ? '/' : basename(abs), depth);
    return out;
  }
}

function parentPath(abs: string): string {
  const i = abs.lastIndexOf('/');
  return i <= 0 ? '/' : abs.slice(0, i);
}
function basename(abs: string): string {
  return abs.slice(abs.lastIndexOf('/') + 1);
}
// file content -> logical lines. 'a\nb\n' is lines ['a','b'], not ['a','b',''].
function linesOf(content: string): string[] {
  const ls = content.split('\n');
  if (ls.length > 1 && ls[ls.length - 1] === '') ls.pop();
  return ls;
}

// ---------- command implementations ----------
type CmdFn = (sh: VirtualShell, args: string[], stdin: string) => CommandResult;

function targets(args: string[], opts: string): { flags: Set<string>; paths: string[] } {
  const flags = new Set<string>();
  const paths: string[] = [];
  let stopOpts = false;
  for (const a of args) {
    if (!stopOpts && a === '--') { stopOpts = true; continue; }
    if (!stopOpts && a.startsWith('-') && a.length > 1) {
      for (const ch of a.slice(1)) {
        if (opts.includes(ch)) flags.add(ch);
        else flags.add('!' + ch); // unknown flag marker
      }
    } else paths.push(a);
  }
  return { flags, paths };
}

function globMatch(name: string, pat: string): boolean {
  const re = new RegExp('^' + pat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
  return re.test(name);
}

const COMMANDS: Record<string, CmdFn> = {
  pwd: (sh) => ok(sh.cwd),

  whoami: () => ok(USER),
  hostname: () => ok(HOST),

  uname: (_sh, args) => args.includes('-a')
    ? ok(`Linux ${HOST} 6.5.0-aea #1 SMP x86_64 GNU/Linux`)
    : ok('Linux'),

  echo: (_sh, args) => {
    const nonl = args[0] === '-n';
    const a = nonl ? args.slice(1) : args;
    return { stdout: a.join(' '), stderr: '', code: 0, noNewline: nonl };
  },

  cd: (sh, args) => {
    const t = args[0] ?? '~';
    const abs = sh.resolve(t);
    const n = sh.nodeAt(abs);
    if (!n) return fail(`cd: ${t}: No such file or directory`);
    if (n.type !== 'dir') return fail(`cd: ${t}: Not a directory`);
    sh.cwd = abs;
    return ok();
  },

  ls: (sh, args) => {
    const { flags, paths } = targets(args, 'laR1');
    const bad = [...flags].find(f => f.startsWith('!'));
    if (bad) return fail(`ls: invalid option -- '${bad.slice(1)}'`);
    const long = flags.has('l');
    const showAll = flags.has('a');
    const recursive = flags.has('R');
    const tps = paths.length ? paths : ['.'];
    const out: string[] = [];
    const errs: string[] = [];
    let code = 0;

    const listDir = (abs: string, argLabel: string | null, depth: number) => {
      const n = sh.nodeAt(abs);
      if (!n) { errs.push(`ls: cannot access '${argLabel ?? abs}': No such file or directory`); code = 2; return; }
      if (n.type === 'file') {
        out.push(long ? `${modeStr(n)} 1 ${USER} ${USER} ${fmtSize(n)} ${argLabel ?? basename(abs)}` : (argLabel ?? basename(abs)));
        return;
      }
      if (argLabel !== null) out.push(`${argLabel}:`);
      const names = Object.keys(n.children).filter(k => showAll || !k.startsWith('.')).sort();
      if (showAll && long) { out.push(`${modeStr(n)} 2 ${USER} ${USER} 4096 .`); out.push(`drwxr-xr-x 2 ${USER} ${USER} 4096 ..`); }
      if (showAll && !long) { out.push('.'); out.push('..'); }
      for (const k of names) {
        const child = n.children[k];
        if (long) out.push(`${modeStr(child)} 1 ${USER} ${USER} ${fmtSize(child)} ${k}${child.type === 'dir' ? '/' : ''}`);
        else out.push(child.type === 'dir' ? k + '/' : k);
      }
      if (recursive) {
        for (const k of names) {
          const cp = abs === '/' ? '/' + k : abs + '/' + k;
          if (n.children[k].type === 'dir' && depth < 10) { out.push(''); listDir(cp, (argLabel ?? basename(abs)) + '/' + k, depth + 1); }
        }
      }
    };

    tps.forEach((p, i) => {
      if (tps.length > 1 && i > 0) out.push('');
      listDir(sh.resolve(p), tps.length > 1 ? p : null, 0);
    });
    return { stdout: out.join('\n'), stderr: errs.join('\n'), code };
  },

  tree: (sh, args) => {
    const abs = sh.resolve(args[0] ?? '.');
    const n = sh.nodeAt(abs);
    if (!n) return fail(`tree: ${args[0] ?? '.'}: No such file or directory`);
    const lines: string[] = [basename(abs) || '/'];
    let dirs = 0, files = 0;
    const walk = (d: VDir, prefix: string) => {
      const keys = Object.keys(d.children).sort();
      keys.forEach((k, i) => {
        const last = i === keys.length - 1;
        const child = d.children[k];
        lines.push(`${prefix}${last ? '└──' : '├──'} ${k}${child.type === 'dir' ? '/' : ''}`);
        if (child.type === 'dir') { dirs++; walk(child, prefix + (last ? '    ' : '│   ')); }
        else files++;
      });
    };
    if (n.type === 'dir') walk(n, ''); else files++;
    lines.push('', `${dirs} directories, ${files} files`);
    return ok(lines.join('\n'));
  },

  cat: (sh, args, stdin) => {
    const files = args.filter(a => !a.startsWith('-'));
    if (!files.length) return ok(stdin);
    const out: string[] = [];
    const errs: string[] = [];
    for (const f of files) {
      const abs = sh.resolve(f);
      const n = sh.nodeAt(abs);
      if (!n) { errs.push(`cat: ${f}: No such file or directory`); continue; }
      if (n.type === 'dir') { errs.push(`cat: ${f}: Is a directory`); continue; }
      out.push(n.content);
    }
    return { stdout: out.join('\n'), stderr: errs.join('\n'), code: errs.length ? 1 : 0 };
  },

  touch: (sh, args) => {
    if (!args.length) return fail('touch: missing file operand');
    for (const f of args) {
      const abs = sh.resolve(f);
      if (!sh.nodeAt(abs)) {
        const r = sh.writeFile(abs, '', false);
        if (r) return r;
      }
    }
    return ok();
  },

  mkdir: (sh, args) => {
    const { flags, paths } = targets(args, 'p');
    if (!paths.length) return fail('mkdir: missing operand');
    for (const p of paths) {
      const abs = sh.resolve(p);
      const existing = sh.nodeAt(abs);
      if (existing) {
        if (flags.has('p')) continue;
        return fail(`mkdir: cannot create directory '${p}': File exists`);
      }
      if (flags.has('p')) { sh.mkdirp(abs); continue; }
      const par = sh.parentOf(abs);
      if (!par) return fail(`mkdir: cannot create directory '${p}': No such file or directory`);
      par.dir.children[par.name] = vdir();
    }
    return ok();
  },

  rm: (sh, args) => {
    const { flags, paths } = targets(args, 'rf');
    if (!paths.length) return fail('rm: missing operand');
    for (const p of paths) {
      const abs = sh.resolve(p);
      if (abs === '/') return fail(`rm: it is dangerous to operate recursively on '/'`);
      const n = sh.nodeAt(abs);
      if (!n) {
        if (flags.has('f')) continue;
        return fail(`rm: cannot remove '${p}': No such file or directory`);
      }
      if (n.type === 'dir' && !flags.has('r')) {
        return fail(`rm: cannot remove '${p}': Is a directory`);
      }
      const par = sh.parentOf(abs)!;
      delete par.dir.children[par.name];
    }
    return ok();
  },

  rmdir: (sh, args) => {
    if (!args.length) return fail('rmdir: missing operand');
    for (const p of args) {
      const abs = sh.resolve(p);
      const n = sh.nodeAt(abs);
      if (!n) return fail(`rmdir: failed to remove '${p}': No such file or directory`);
      if (n.type !== 'dir') return fail(`rmdir: failed to remove '${p}': Not a directory`);
      if (Object.keys(n.children).length) return fail(`rmdir: failed to remove '${p}': Directory not empty`);
      const par = sh.parentOf(abs)!;
      delete par.dir.children[par.name];
    }
    return ok();
  },

  cp: (sh, args) => {
    const { flags, paths } = targets(args, 'rR');
    if (paths.length < 2) return fail('cp: missing file operand');
    const recursive = flags.has('r') || flags.has('R');
    const dst = sh.resolve(paths[paths.length - 1]);
    const dstNode = sh.nodeAt(dst);
    const dstIsDir = dstNode?.type === 'dir';
    if (paths.length > 2 && !dstIsDir) return fail(`cp: target '${paths[paths.length - 1]}' is not a directory`);

    const clone = (n: VNode): VNode => n.type === 'file'
      ? vfile(n.content, n.mode)
      : { type: 'dir', mode: n.mode, children: Object.fromEntries(Object.entries(n.children).map(([k, v]) => [k, clone(v)])) };

    for (const srcP of paths.slice(0, -1)) {
      const abs = sh.resolve(srcP);
      const n = sh.nodeAt(abs);
      if (!n) return fail(`cp: cannot stat '${srcP}': No such file or directory`);
      if (n.type === 'dir' && !recursive) return fail(`cp: -r not specified; omitting directory '${srcP}'`);
      const target = dstIsDir ? dst + '/' + basename(abs) : dst;
      if (target === abs) return fail(`cp: '${srcP}' and '${paths[paths.length - 1]}' are the same file`);
      if (n.type === 'dir' && target.startsWith(abs + '/'))
        return fail(`cp: cannot copy a directory, '${srcP}', into itself, '${target}'`);
      const par = sh.parentOf(target);
      if (!par) return fail(`cp: cannot create '${target}': No such file or directory`);
      par.dir.children[par.name] = clone(n);
    }
    return ok();
  },

  mv: (sh, args) => {
    const { paths } = targets(args, '');
    if (paths.length < 2) return fail('mv: missing file operand');
    const dst = sh.resolve(paths[paths.length - 1]);
    const dstNode = sh.nodeAt(dst);
    const dstIsDir = dstNode?.type === 'dir';
    if (paths.length > 2 && !dstIsDir) return fail(`mv: target '${paths[paths.length - 1]}' is not a directory`);
    for (const srcP of paths.slice(0, -1)) {
      const abs = sh.resolve(srcP);
      const n = sh.nodeAt(abs);
      if (!n) return fail(`mv: cannot stat '${srcP}': No such file or directory`);
      if (abs === '/') return fail(`mv: cannot move '/'`);
      const target = dstIsDir ? dst + '/' + basename(abs) : dst;
      if (target === abs) return fail(`mv: '${srcP}' and '${paths[paths.length - 1]}' are the same file`);
      if (n.type === 'dir' && target.startsWith(abs + '/'))
        return fail(`mv: cannot move '${srcP}' to a subdirectory of itself, '${target}'`);
      const par = sh.parentOf(target);
      if (!par) return fail(`mv: cannot move to '${target}': No such file or directory`);
      par.dir.children[par.name] = n;
      const srcPar = sh.parentOf(abs)!;
      delete srcPar.dir.children[srcPar.name];
    }
    return ok();
  },

  find: (sh, args) => {
    let start = '.';
    const rest: string[] = [];
    // first non-flag arg is the start dir
    let i = 0;
    if (args.length && !args[0].startsWith('-')) { start = args[0]; i = 1; }
    for (; i < args.length; i++) rest.push(args[i]);
    const abs = sh.resolve(start);
    const node = sh.nodeAt(abs);
    if (!node) return fail(`find: '${start}': No such file or directory`);

    let namePat: string | null = null;
    let typeWanted: 'f' | 'd' | null = null;
    for (let j = 0; j < rest.length; j++) {
      if (rest[j] === '-name') namePat = rest[++j];
      else if (rest[j] === '-type') typeWanted = rest[++j] as 'f' | 'd';
      else return fail(`find: unknown predicate '${rest[j]}'`);
    }
    const out: string[] = [];
    const walk = (p: string, n: VNode) => {
      const name = basename(p) || '/';
      const typeOk = !typeWanted || (typeWanted === 'f' ? n.type === 'file' : n.type === 'dir');
      const nameOk = !namePat || globMatch(name, namePat);
      if (typeOk && nameOk) out.push(p);
      if (n.type === 'dir') {
        for (const k of Object.keys(n.children).sort()) walk(p === '/' ? '/' + k : p + '/' + k, n.children[k]);
      }
    };
    walk(abs, node);
    // present results relative like real find: keep absolute (clear for learners)
    return ok(out.join('\n'));
  },

  grep: (sh, args, stdin) => {
    const { flags, paths } = targets(args, 'nivr');
    const bad = [...flags].find(f => f.startsWith('!'));
    if (bad) return fail(`grep: invalid option -- '${bad.slice(1)}'`);
    if (!paths.length) return fail('grep: missing pattern');
    let pattern = paths[0];
    if (flags.has('i')) pattern = pattern.toLowerCase();
    const files = paths.slice(1);
    const recursive = flags.has('r');
    const invert = flags.has('v');
    const showNum = flags.has('n');
    const out: string[] = [];
    let matched = false;

    const matchLine = (line: string) => {
      const hay = flags.has('i') ? line.toLowerCase() : line;
      const m = hay.includes(pattern);
      return invert ? !m : m;
    };

    const scan = (label: string, content: string, prefixFile: boolean) => {
      linesOf(content).forEach((line, idx) => {
        if (matchLine(line)) {
          matched = true;
          out.push(`${prefixFile ? label + ':' : ''}${showNum ? idx + 1 + ':' : ''}${line}`);
        }
      });
    };

    if (!files.length) { scan('', stdin, false); return { stdout: out.join('\n'), stderr: '', code: matched ? 0 : 1 }; }

    const multi = files.length > 1 || recursive;
    for (const f of files) {
      const abs = sh.resolve(f);
      const n = sh.nodeAt(abs);
      if (!n) return { stdout: out.join('\n'), stderr: `grep: ${f}: No such file or directory`, code: 2 };
      if (n.type === 'file') scan(f, n.content, multi);
      else if (n.type === 'dir' && recursive) {
        const walk = (p: string, d: VDir) => {
          for (const [k, v] of Object.entries(d.children)) {
            const cp = p === '/' ? '/' + k : p + '/' + k;
            if (v.type === 'file') scan(cp, v.content, true);
            else walk(cp, v);
          }
        };
        walk(abs, n);
      } else return { stdout: out.join('\n'), stderr: `grep: ${f}: Is a directory`, code: 2 };
    }
    return { stdout: out.join('\n'), stderr: '', code: matched ? 0 : 1 };
  },

  head: (sh, args, stdin) => {
    let n = 10;
    const files: string[] = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a === '-n') { n = parseInt(args[++i], 10); }
      else if (/^-n\d+$/.test(a)) n = parseInt(a.slice(2), 10);
      else if (/^-\d+$/.test(a)) n = parseInt(a.slice(1), 10);
      else if (!a.startsWith('-')) files.push(a);
    }
    if (isNaN(n)) return fail('head: invalid number of lines');
    const read = (f: string) => sh.readFile(sh.resolve(f));
    if (!files.length) return ok(linesOf(stdin).slice(0, n).join('\n'));
    const out: string[] = [];
    for (const f of files) {
      const c = read(f);
      if (c === null) return fail(`head: cannot open '${f}' for reading: No such file or directory`);
      if (files.length > 1) out.push(`==> ${f} <==`);
      out.push(linesOf(c).slice(0, n).join('\n'));
    }
    return ok(out.join('\n'));
  },

  tail: (sh, args, stdin) => {
    let n = 10;
    const files: string[] = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a === '-n') { n = parseInt(args[++i], 10); }
      else if (/^-n\d+$/.test(a)) n = parseInt(a.slice(2), 10);
      else if (/^-\d+$/.test(a)) n = parseInt(a.slice(1), 10);
      else if (!a.startsWith('-')) files.push(a);
    }
    if (!files.length) return ok(linesOf(stdin).slice(-n).join('\n'));
    const c = sh.readFile(sh.resolve(files[0]));
    if (c === null) return fail(`tail: cannot open '${files[0]}' for reading: No such file or directory`);
    return ok(linesOf(c).slice(-n).join('\n'));
  },

  wc: (sh, args, stdin) => {
    const { flags, paths } = targets(args, 'lwc');
    const only = flags.has('l') || flags.has('w') || flags.has('c');
    const count = (s: string) => {
      const lines = s === '' ? 0 : linesOf(s).length;
      const words = s.split(/\s+/).filter(Boolean).length;
      const chars = s.length;
      if (!only) return `${lines} ${words} ${chars}`;
      const parts: string[] = [];
      if (flags.has('l')) parts.push(String(lines));
      if (flags.has('w')) parts.push(String(words));
      if (flags.has('c')) parts.push(String(chars));
      return parts.join(' ');
    };
    if (!paths.length) return ok(count(stdin));
    const outs: string[] = [];
    for (const f of paths) {
      const c = sh.readFile(sh.resolve(f));
      if (c === null) return fail(`wc: ${f}: No such file or directory`);
      outs.push(`${count(c)} ${f}`);
    }
    return ok(outs.join('\n'));
  },

  chmod: (sh, args) => {
    const { paths } = targets(args, 'R');
    if (paths.length < 2) return fail('chmod: missing operand');
    const [modeArg, ...files] = paths;
    for (const f of files) {
      const abs = sh.resolve(f);
      const n = sh.nodeAt(abs);
      if (!n) return fail(`chmod: cannot access '${f}': No such file or directory`);
      if (/^[0-7]{3,4}$/.test(modeArg)) n.mode = parseInt(modeArg, 8);
      else if (modeArg === '+x' || /^[ugoa]*\+x$/.test(modeArg)) n.mode |= 0o111;
      else if (modeArg === '-x' || /^[ugoa]*-x$/.test(modeArg)) n.mode &= ~0o111;
      else return fail(`chmod: invalid mode: '${modeArg}'`);
    }
    return ok();
  },

  env: (sh) => ok(Object.keys(sh.env).sort().map(k => `${k}=${sh.env[k]}`).join('\n')),

  export: (sh, args) => {
    if (!args.length) return COMMANDS.env(sh, [], '');
    for (const a of args) {
      const m = a.match(/^(\w+)(?:=(.*))?$/s);
      if (!m || !/^[A-Za-z_]/.test(m[1])) return fail(`export: '${a}': not a valid identifier`);
      if (m[2] !== undefined) sh.env[m[1]] = m[2];
      else sh.env[m[1]] = sh.env[m[1]] ?? '';
    }
    return ok();
  },

  set: (sh, args) => COMMANDS.export(sh, args, ''),

  history: (sh) => ok(sh.history.map((h, i) => `  ${i + 1}  ${h}`).join('\n')),

  clear: () => ({ stdout: '', stderr: '', code: 0, clear: true }),

  ps: (sh, args) => {
    const aux = args.some(a => a === 'aux' || a === '-aux' || a === '-ef' || a === 'ax');
    const lines = aux
      ? ['USER         PID %CPU %MEM COMMAND',
         ...sh.processes.map(p => `${p.user.padEnd(12)} ${String(p.pid).padStart(4)} ${p.cpu.toFixed(1).padStart(4)} ${p.mem.toFixed(1).padStart(4)} ${p.command}`)]
      : ['  PID COMMAND', ...sh.processes.filter(p => p.user === USER || aux).map(p => `${String(p.pid).padStart(5)} ${p.command}`)];
    return ok(lines.join('\n'));
  },

  kill: (sh, args) => {
    const pidArg = args[args.length - 1];
    if (!pidArg || !/^\d+$/.test(pidArg)) return fail('kill: usage: kill [-9] <pid>');
    const pid = parseInt(pidArg, 10);
    const i = sh.processes.findIndex(p => p.pid === pid);
    if (i < 0) return fail(`kill: (${pid}) - No such process`);
    if (pid === 1) return fail(`kill: (${pid}) - Operation not permitted`);
    sh.processes.splice(i, 1);
    return ok();
  },

  'true': () => ok(),
  'false': () => ({ stdout: '', stderr: '', code: 1 }),

  exit: () => ok('logout — đây là Virtual CLI; phiên terminal vẫn tiếp tục. Dùng nút Reset để khôi phục môi trường.'),

  which: (_sh, args) => args.length && COMMANDS[args[0]] ? ok(`/usr/bin/${args[0]}`) : fail(`which: no ${args[0] ?? ''} in (/usr/local/bin:/usr/bin:/bin)`),

  help: (_sh, args) => {
    const topic = args[0];
    if (topic && HELP_TOPICS[topic]) return ok(HELP_TOPICS[topic]);
    if (topic && !HELP_TOPICS[topic]) return fail(`help: no help topics match '${topic}'. Thử 'help' để xem danh sách.`);
    return ok(HELP_MAIN);
  },

  man: (_sh, args) => {
    const t = args[0];
    if (t && HELP_TOPICS[t]) return ok(HELP_TOPICS[t]);
    return fail(t ? `No manual entry for ${t}. Đây là shell mô phỏng — thử 'help ${t}'` : 'man: missing argument');
  },

  date: () => ok(new Date().toString()),

  curl: (sh, args) => {
    let method = 'GET', includeHeaders = false, data: string | null = null, url: string | null = null;
    const headers: string[] = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a === '-i' || a === '--include') includeHeaders = true;
      else if (a === '-X' || a === '--request') method = (args[++i] ?? 'GET').toUpperCase();
      else if (a === '-d' || a === '--data' || a === '--data-raw') { data = args[++i] ?? ''; if (method === 'GET') method = 'POST'; }
      else if (a === '-H' || a === '--header') headers.push(args[++i] ?? '');
      else if (a === '-s' || a === '--silent' || a === '-sS') { /* ok */ }
      else if (!a.startsWith('-')) url = a;
      else return fail(`curl: option ${a}: is unknown (virtual curl)`);
    }
    if (!url) return fail('curl: no URL specified (virtual curl — chỉ hỗ trợ mock endpoints của bài tập)');
    const ep = sh.endpoints[url];
    if (!ep) {
      try {
        const host = new URL(url).hostname;
        return fail(`curl: (6) Could not resolve host: ${host} [mock endpoints: ${Object.keys(sh.endpoints).join(', ') || 'không có'}]`, 6);
      } catch {
        return fail(`curl: (3) URL using bad/illegal format`, 3);
      }
    }
    const statusLine = `HTTP/1.1 ${ep.status} ${statusText(ep.status)}`;
    const head = `${statusLine}\ncontent-type: application/json\nx-mock: aea-virtual-endpoint\n`;
    let body = ep.body;
    // POST with data: if endpoint has a validator via __post marker? keep simple:
    // malformed JSON on POST → deterministic 400 if data isn't valid JSON.
    if (method !== 'GET' && data !== null) {
      try { JSON.parse(data); } catch {
        return ok((includeHeaders ? `HTTP/1.1 400 Bad Request\ncontent-type: application/json\n\n` : '')
          + `{"error": "invalid_json", "message": "Request body is not valid JSON", "status": 400}`);
      }
      if (ep.status >= 400 && method === 'POST' && !url.includes('/errors')) {
        // still return the canned endpoint response; it may itself be an error fixture
      }
    }
    return ok(includeHeaders ? `${head}\n${body}` : body);
  },

  docker: (sh, args) => dockerCmd(sh, args),

  bash: (sh, args) => runScriptFile(sh, args),
  sh: (sh, args) => runScriptFile(sh, args),

  python3: (sh, args) => runPythonFile(sh, args),
  python: (sh, args) => runPythonFile(sh, args),
};

function statusText(code: number): string {
  const m: Record<number, string> = {
    200: 'OK', 201: 'Created', 400: 'Bad Request', 401: 'Unauthorized',
    403: 'Forbidden', 404: 'Not Found', 429: 'Too Many Requests', 500: 'Internal Server Error',
  };
  return m[code] ?? 'Unknown';
}

function runScriptFile(sh: VirtualShell, args: string[]): CommandResult {
  const f = args[0];
  if (!f) return fail('bash: missing script file');
  const abs = sh.resolve(f);
  const n = sh.nodeAt(abs);
  if (!n) return fail(`bash: ${f}: No such file or directory`, 127);
  const h = sh.runScript(abs, args.slice(1));
  if (h) return h;
  return fail(`bash: ${f}: không thể thực thi trong Virtual CLI (script này không có handler mô phỏng). Nội dung file vẫn đọc được bằng 'cat ${f}'.`);
}

function runPythonFile(sh: VirtualShell, args: string[]): CommandResult {
  const f = args[0];
  if (!f) return ok('Python 3.11 (simulated) — usage: python3 <script.py>');
  const abs = sh.resolve(f);
  const n = sh.nodeAt(abs);
  if (!n) return fail(`python3: can't open file '${f}': [Errno 2] No such file or directory`, 2);
  if (n.type !== 'file') return fail(`python3: can't open file '${f}': Is a directory`, 2);
  const h = sh.runScript(abs, args.slice(1));
  if (h) return h;
  return fail(`python3: '${f}' không có handler mô phỏng trong Virtual CLI này. Đây là shell giả lập — Python thật chạy trong lab Python (Pyodide).`);
}

// ---------- docker simulation ----------
function dockerCmd(sh: VirtualShell, args: string[]): CommandResult {
  const sub = args[0];
  const rest = args.slice(1);
  const d = sh.docker;
  const findC = (ref: string) => d.containers.find(c => c.id === ref || c.name === ref || c.id.startsWith(ref));
  const findI = (ref: string) => d.images.find(i => i.name === ref || i.id === ref || i.id.endsWith(ref));

  switch (sub) {
    case 'images': {
      if (!d.images.length) return ok('REPOSITORY   TAG   IMAGE ID   CREATED   SIZE');
      const lines = ['REPOSITORY          TAG       IMAGE ID       CREATED        SIZE'];
      for (const i of d.images) {
        const [name, tag = 'latest'] = i.name.split(':');
        lines.push(`${name.padEnd(19)} ${tag.padEnd(9)} ${i.id.replace('sha256:', '').slice(0, 12).padEnd(14)} ${i.created.padEnd(14)} ${i.size}`);
      }
      return ok(lines.join('\n'));
    }
    case 'build': {
      let tag: string | null = null;
      let ctx: string | null = null;
      for (let i = 0; i < rest.length; i++) {
        if (rest[i] === '-t') tag = rest[++i];
        else if (!rest[i].startsWith('-')) ctx = rest[i];
      }
      if (!ctx) return fail('docker build: requires build context (e.g. `docker build -t name .`)', 2);
      const cabs = sh.resolve(ctx);
      const cn = sh.nodeAt(cabs);
      if (!cn || cn.type !== 'dir') return fail(`docker build: build context '${ctx}' not found`, 1);
      const df = sh.nodeAt(cabs === '/' ? '/Dockerfile' : cabs + '/Dockerfile');
      if (!df || df.type !== 'file') return fail(`docker build: Cannot locate specified Dockerfile: Dockerfile`, 1);
      if (!tag) return fail('docker build: virtual engine yêu cầu tag: `docker build -t <name> .`', 2);
      const from = (df.content.split('\n').find(l => l.trim().toUpperCase().startsWith('FROM')) ?? 'FROM ?').trim();
      const img: SimImage = { id: `sha256:${sh.freshId('img')}`, name: tag, size: `${40 + (df.content.length % 60)}MB`, created: 'just now' };
      d.images = d.images.filter(i => i.name !== tag);
      d.images.push(img);
      return ok([
        '[1/2] ' + from,
        '[2/2] COPY . /app',
        'exporting to image',
        `=> => naming to docker.io/library/${tag}`,
        `Successfully built ${img.id.replace('sha256:', '').slice(0, 12)}`,
        `Successfully tagged ${tag}`,
      ].join('\n'));
    }
    case 'run': {
      let name: string | null = null, detach = false;
      const envs: string[] = [], ports: string[] = [];
      const positional: string[] = [];
      for (let i = 0; i < rest.length; i++) {
        const a = rest[i];
        const takeValue = () => rest[++i] ?? null;
        if (a === '--name') { const v = takeValue(); if (v === null) return fail(`docker run: flag needs an argument: ${a}`, 125); name = v; }
        else if (a === '-d' || a === '--detach') detach = true;
        else if (a === '-e' || a === '--env') { const v = takeValue(); if (v === null) return fail(`docker run: flag needs an argument: ${a}`, 125); envs.push(v); }
        else if (a === '-p' || a === '--publish') { const v = takeValue(); if (v === null) return fail(`docker run: flag needs an argument: ${a}`, 125); ports.push(v); }
        else if (a === '--rm' || a === '-it' || a === '-i' || a === '-t') { /* accepted, no-op in sim */ }
        else if (!a.startsWith('-')) positional.push(a);
        else return fail(`docker run: unknown flag: ${a}`, 125);
      }
      if (!positional.length) return fail('docker run: requires an image name', 125);
      const imgRef = positional[0];
      const img = findI(imgRef);
      if (!img) return fail(`Unable to find image '${imgRef}' locally\ndocker: Error response from daemon: pull access denied for ${imgRef} (virtual registry — chỉ dùng image có sẵn hoặc tự build).`, 125);
      const cid = sh.freshId('ctr');
      const cname = name ?? `sim_${cid.slice(4)}`;
      if (name && d.containers.some(c => c.name === name)) {
        return fail(`docker: Error response from daemon: Conflict. The container name "/${name}" is already in use.`, 125);
      }
      const cmdStr = positional.slice(1).join(' ') || 'entrypoint (from image)';
      const logs = [
        `[container] image=${img.name} started (simulated)`,
        `[container] workdir=/app env=[${envs.join(' ') || 'default'}]`,
        `[agent] harness entrypoint running…`,
      ];
      const c: SimContainer = {
        id: cid, name: cname, image: imgRef, status: 'running', exitCode: 0,
        command: cmdStr, ports: ports.join(', ') || '(none)', env: envs, logs,
      };
      d.containers.push(c);
      void detach; // sim always returns the container id
      return ok(cid);
    }
    case 'ps': {
      const all = rest.includes('-a') || rest.includes('--all');
      const cs = all ? d.containers : d.containers.filter(c => c.status === 'running');
      const lines = ['CONTAINER ID   IMAGE          STATUS        PORTS     NAMES'];
      for (const c of cs) {
        lines.push(`${c.id.padEnd(14)} ${c.image.padEnd(14)} ${(c.status === 'running' ? 'Up (sim)' : 'Exited (0)').padEnd(13)} ${c.ports.padEnd(9)} ${c.name}`);
      }
      return ok(lines.join('\n'));
    }
    case 'logs': {
      const ref = rest.find(a => !a.startsWith('-'));
      if (!ref) return fail('docker logs: requires a container', 1);
      const c = findC(ref);
      if (!c) return fail(`Error response from daemon: No such container: ${ref}`, 1);
      return ok(c.logs.join('\n'));
    }
    case 'stop': {
      const ref = rest[0];
      const c = ref && findC(ref);
      if (!c) return fail(`Error response from daemon: No such container: ${ref ?? ''}`, 1);
      if (c.status !== 'running') return fail(`Error response from daemon: Container ${ref} is not running`, 1);
      c.status = 'exited'; c.exitCode = 0;
      c.logs.push('[container] received SIGTERM, exiting (simulated)');
      return ok(c.name);
    }
    case 'rm': {
      const ref = rest[0];
      const c = ref && findC(ref);
      if (!c) return fail(`Error response from daemon: No such container: ${ref ?? ''}`, 1);
      if (c.status === 'running' && !rest.includes('-f')) {
        return fail(`Error response from daemon: cannot remove container "${ref}": container is running: stop the container before removing or force remove`, 1);
      }
      d.containers = d.containers.filter(x => x !== c);
      return ok(c.name);
    }
    case 'rmi': {
      const ref = rest[0];
      const img = ref && findI(ref);
      if (!img) return fail(`Error response from daemon: No such image: ${ref ?? ''}`, 1);
      if (d.containers.some(c => c.image === img.name)) {
        return fail(`Error response from daemon: conflict: unable to remove repository reference "${ref}" (container is using it)`, 1);
      }
      d.images = d.images.filter(i => i !== img);
      return ok(`Untagged: ${img.name}\nDeleted: ${img.id}`);
    }
    case 'inspect': {
      const ref = rest[0];
      const c = ref && findC(ref);
      if (!c) {
        const img = ref && findI(ref);
        if (!img) return fail(`Error response from daemon: No such object: ${ref ?? ''}`, 1);
        return ok(JSON.stringify([{ Id: img.id, RepoTags: [img.name], Size: img.size }], null, 2));
      }
      return ok(JSON.stringify([{
        Id: c.id, Name: '/' + c.name, Image: c.image,
        State: { Status: c.status, Running: c.status === 'running', ExitCode: c.exitCode },
        Config: { Env: c.env, Cmd: c.command },
        NetworkSettings: { Ports: c.ports },
      }], null, 2));
    }
    case '--help': case undefined:
      return ok('Virtual docker: images, build -t <n> <ctx>, run [--name n] [-d] [-e K=V] [-p h:c] <img>, ps [-a], logs <c>, stop <c>, rm <c>, inspect <o>\n(MÔ PHỎNG — không có container thật nào được tạo.)');
    default:
      return fail(`docker: '${sub}' is not a docker command in the virtual simulator.\nSupported: images, build, run, ps, logs, stop, rm, inspect, rmi`, 1);
  }
}

// ---------- evaluator ----------
export interface EvalResult extends CliCriterion { ok: boolean; detail: string }

export function evaluate(sh: VirtualShell, criteria: CliCriterion[]): EvalResult[] {
  return criteria.map(c => {
    const r = runCheck(sh, c.check);
    return { ...c, ok: r.ok, detail: r.detail };
  });
}

function runCheck(sh: VirtualShell, c: CliCriterion['check']): { ok: boolean; detail: string } {
  switch (c.type) {
    case 'dirExists': {
      const n = sh.nodeAt(sh.resolve(c.path));
      return n?.type === 'dir'
        ? { ok: true, detail: `thư mục ${c.path} tồn tại` }
        : { ok: false, detail: `thiếu thư mục ${c.path}` };
    }
    case 'fileExists': {
      const n = sh.nodeAt(sh.resolve(c.path));
      return n?.type === 'file'
        ? { ok: true, detail: `file ${c.path} tồn tại` }
        : { ok: false, detail: `thiếu file ${c.path}` };
    }
    case 'notExists': {
      const n = sh.nodeAt(sh.resolve(c.path));
      return !n ? { ok: true, detail: `${c.path} không tồn tại` } : { ok: false, detail: `${c.path} vẫn còn` };
    }
    case 'fileContains': {
      const t = sh.readFile(sh.resolve(c.path));
      if (t === null) return { ok: false, detail: `thiếu file ${c.path}` };
      return t.includes(c.text)
        ? { ok: true, detail: `${c.path} chứa "${truncate(c.text)}"` }
        : { ok: false, detail: `${c.path} không chứa "${truncate(c.text)}"` };
    }
    case 'fileMatches': {
      const t = sh.readFile(sh.resolve(c.path));
      if (t === null) return { ok: false, detail: `thiếu file ${c.path}` };
      let re: RegExp;
      try { re = new RegExp(c.pattern, 'm'); } catch { return { ok: false, detail: `regex lỗi: ${c.pattern}` }; }
      return re.test(t)
        ? { ok: true, detail: `${c.path} khớp pattern` }
        : { ok: false, detail: `${c.path} không khớp ${c.pattern}` };
    }
    case 'fileEquals': {
      const t = sh.readFile(sh.resolve(c.path));
      if (t === null) return { ok: false, detail: `thiếu file ${c.path}` };
      return t.trim() === c.content.trim()
        ? { ok: true, detail: `${c.path} có nội dung đúng` }
        : { ok: false, detail: `nội dung ${c.path} chưa đúng` };
    }
    case 'cwdIs': {
      const want = sh.resolve(c.path);
      return sh.cwd === want
        ? { ok: true, detail: `cwd = ${sh.cwd}` }
        : { ok: false, detail: `cwd = ${sh.cwd}, cần ${want}` };
    }
    case 'envEquals': {
      const v = sh.env[c.name];
      return v === c.value
        ? { ok: true, detail: `${c.name}=${v}` }
        : { ok: false, detail: v === undefined ? `env ${c.name} chưa được đặt` : `${c.name}=${v}, cần "${c.value}"` };
    }
    case 'modeIs': {
      const n = sh.nodeAt(sh.resolve(c.path));
      if (!n) return { ok: false, detail: `thiếu ${c.path}` };
      const actual = (n.mode & 0o777).toString(8);
      return actual === c.mode
        ? { ok: true, detail: `${c.path} mode ${actual}` }
        : { ok: false, detail: `${c.path} mode ${actual}, cần ${c.mode}` };
    }
    case 'processRunning': {
      const p = sh.processes.find(p => p.command.includes(c.name));
      return p ? { ok: true, detail: `process "${c.name}" đang chạy (pid ${p.pid})` } : { ok: false, detail: `không thấy process "${c.name}"` };
    }
    case 'processAbsent': {
      const p = sh.processes.find(p => p.command.includes(c.name));
      return !p ? { ok: true, detail: `process "${c.name}" đã dừng` } : { ok: false, detail: `process "${c.name}" (pid ${p.pid}) vẫn chạy` };
    }
    case 'dockerImageExists': {
      const i = sh.docker.images.find(i => i.name === c.name || i.name === c.name + ':latest');
      return i ? { ok: true, detail: `image ${c.name} tồn tại` } : { ok: false, detail: `chưa có image ${c.name}` };
    }
    case 'dockerContainerRunning': {
      const ct = sh.docker.containers.find(x => x.name === c.name && x.status === 'running');
      return ct ? { ok: true, detail: `container ${c.name} đang chạy` } : { ok: false, detail: `container ${c.name} không chạy` };
    }
    case 'dockerContainerAbsent': {
      const ct = sh.docker.containers.find(x => x.name === c.name);
      return !ct ? { ok: true, detail: `container ${c.name} đã được xóa` } : { ok: false, detail: `container ${c.name} vẫn tồn tại (${ct.status})` };
    }
  }
}

function truncate(s: string, n = 32): string {
  return s.length > n ? s.slice(0, n) + '…' : s;
}

// ---------- help text ----------
const HELP_MAIN = `Agent Engineering Academy — VIRTUAL CLI (mô phỏng, không phải shell thật)

Điều hướng:    pwd  ls [-l -a -R]  cd <dir>  tree [dir]
File:          cat  touch  mkdir [-p]  echo  cp [-r]  mv  rm [-r]  find <dir> [-name p] [-type f|d]
Nội dung:      grep [-n -i -r -v] <pat> [file]   head [-n N]   tail [-n N]   wc [-l -w -c]
Môi trường:    env  export K=V  echo $K  echo $?  whoami  uname [-a]  chmod <mode> <file>
Process (mô phỏng): ps [aux]  kill <pid>
Docker (mô phỏng):  docker images|build|run|ps|logs|stop|rm|inspect
HTTP (mock):        curl [-i] [-X M] [-d 'json'] <url>
Khác:          clear  history  help [lệnh]  man <lệnh>  bash|python3 <script>  exit

Cú pháp hỗ trợ: đường dẫn tuyệt đối/tương đối, ~, ., .., quotes ' " ,
redirect > và >>, pipe |, biến $NAME và $?.
Kết quả in ra stdout; lỗi in ra stderr; mã lỗi cuối ở $?.`;

const HELP_TOPICS: Record<string, string> = {
  ls: `ls [tuỳ chọn] [đường dẫn] — liệt kê nội dung thư mục.
  -l   dạng dài: quyền, owner, size, tên
  -a   hiện cả file ẩn (bắt đầu bằng .)
  -R   đệ quy vào thư mục con`,
  cd: `cd [đường dẫn] — đổi thư mục làm việc (working directory).
  cd           về thư mục home (~)
  cd ..        lên một cấp
  cd /a/b      đường dẫn tuyệt đối; cd a/b  đường dẫn tương đối`,
  grep: `grep [-n] [-i] [-r] [-v] <mẫu> [file...] — tìm dòng chứa mẫu.
  -n   kèm số dòng   -i  không phân biệt hoa thường
  -r   tìm đệ quy trong thư mục   -v  đảo ngược (dòng KHÔNG khớp)
Không có file → đọc từ stdin (dùng sau pipe).`,
  docker: `docker — MÔ PHỎNG container workflow (không tạo container thật).
  docker build -t <name> <ctx>   build image từ Dockerfile trong ctx
  docker images                  liệt kê image
  docker run [--name n] [-d] [-e K=V] [-p h:c] <img>   chạy container giả lập
  docker ps [-a]                 liệt kê container (đang chạy / tất cả)
  docker logs <c>                xem log   docker stop <c>   docker rm <c>
  docker inspect <c|image>       metadata JSON`,
  curl: `curl — HTTP client MÔ PHỎNG, chỉ gọi mock endpoints của bài tập.
  curl <url>             GET, in body
  curl -i <url>          kèm status + headers
  curl -X POST -d '<json>' <url>   gửi body (JSON sai → 400)
Không có request mạng thật nào được gửi.`,
  chmod: `chmod <mode> <file> — đổi quyền file (mô phỏng).
  mode dạng octal: 755 (rwxr-xr-x), 644 (rw-r--r--), 600 (rw-------)
  hoặc +x / -x để thêm/bỏ quyền thực thi.`,
  export: `export K=V — đặt biến môi trường cho phiên shell hiện tại.
Biến chỉ tồn tại trong process shell (và con của nó). Xem bằng 'env' hoặc 'echo $K'.`,
};
