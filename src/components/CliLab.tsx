import { useEffect, useMemo, useRef, useState } from 'react';
import type { CliExercise, CliMode } from '../engine/types';
import { VirtualShell, evaluate, displayPath, HOME, USER, HOST, type EvalResult } from '../engine/cli';
import { cliScripts } from '../engine/cli-labs';
import { Md } from './Md';
import { Icon } from './Icon';
import { useProgress } from '../store/useProgress';
import { useLang } from '../store/useLang';
import { T } from '../engine/i18n';

interface Line { kind: 'cmd' | 'out' | 'err' | 'sys'; text: string }

const MODE_LABEL: Record<CliMode, string> = {
  guided: 'Guided', challenge: 'Challenge', exploration: 'Exploration',
};

export function CliLab({ labId, cliKey, exercise, canRecord }: {
  labId: string;
  cliKey: string;                  // key into cliScripts
  exercise: CliExercise;
  canRecord: boolean;              // lab unlocked → completion may be recorded
}) {
  const completeLab = useProgress(s => s.completeLab);
  const saveSession = useProgress(s => s.saveCliSession);
  const clearSession = useProgress(s => s.clearCliSession);
  const lang = useLang(s => s.lang);
  const t = (vi: string, en: string) => T(lang, vi, en);
  // restore an autosaved session INSIDE the memo: replay commands through the
  // deterministic engine — rebuilds VFS/cwd/env/process/docker state AND the
  // display lines. Doing it here (not in a useState initializer) keeps shell
  // state and lines in sync under StrictMode's double render, where useMemo
  // re-runs but state initializers don't — both shells get replayed and the
  // boot lines are identical either way.
  const [sh, bootLines] = useMemo(() => {
    const shell = new VirtualShell({ ...exercise.setup, scripts: cliScripts[cliKey] });
    const langNow = useLang.getState().lang;
    const boot: Line[] = [
      { kind: 'sys', text: T(langNow, 'Agent Engineering Academy — VIRTUAL CLI (mô phỏng; không có shell thật, không có container thật, không có request mạng thật)', 'Agent Engineering Academy — VIRTUAL CLI (simulated; no real shell, no real containers, no real network requests)') },
      { kind: 'sys', text: T(langNow, "Gõ 'help' để xem các lệnh được hỗ trợ. 'reset' không tồn tại như lệnh — dùng nút Reset.", "Type 'help' to see supported commands. 'reset' is not a command — use the Reset button.") },
    ];
    const saved = useProgress.getState().cliSessions[labId];
    if (saved?.cmds.length) {
      for (const cmd of saved.cmds) {
        const before = `${USER}@${HOST}:${displayPath(shell.cwd)}$`;
        const res = shell.exec(cmd);
        if (res.clear) { boot.length = 0; boot.push({ kind: 'sys', text: '(screen cleared)' }); continue; }
        boot.push({ kind: 'cmd', text: `${before} ${cmd}` });
        if (res.stdout) boot.push({ kind: 'out', text: res.stdout });
        if (res.stderr) boot.push({ kind: 'err', text: res.stderr });
      }
      boot.push({ kind: 'sys', text: T(langNow, `— Phiên làm việc trước đã được khôi phục (${saved.cmds.length} lệnh). Nhấn Reset để làm lại từ đầu.`, `— Previous session restored (${saved.cmds.length} commands). Press Reset to start over.`) });
    }
    return [shell, boot] as const;
  }, [cliKey, exercise, labId]);
  const [lines, setLines] = useState<Line[]>(bootLines);
  const [input, setInput] = useState('');
  const [histIdx, setHistIdx] = useState(-1);
  const [draft, setDraft] = useState('');
  const [evals, setEvals] = useState<EvalResult[]>([]);
  const [done, setDone] = useState(false);
  const [hintIdx, setHintIdx] = useState(() => useProgress.getState().cliSessions[labId]?.hintIdx ?? 0);
  const [mode, setMode] = useState<CliMode>(() => (useProgress.getState().cliSessions[labId]?.mode as CliMode) ?? exercise.modes[0]);
  const [, bump] = useState(0);
  const screenRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recordedRef = useRef(false);

  const refresh = () => {
    setEvals(evaluate(sh, exercise.criteria));
    bump(n => n + 1);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(refresh, [sh]);

  useEffect(() => {
    screenRef.current?.scrollTo({ top: screenRef.current.scrollHeight });
  }, [lines]);

  const allOk = evals.length > 0 && evals.every(e => e.ok);
  useEffect(() => {
    if (allOk && !done) setDone(true);
    if (allOk && canRecord && !recordedRef.current) {
      recordedRef.current = true;
      completeLab(labId, 100);
    }
  }, [allOk, done, canRecord, completeLab, labId]);

  const prompt = () => `${USER}@${HOST}:${displayPath(sh.cwd)}$`;

  // autosave: the command history IS the session — replaying it rebuilds state
  const persist = (h: number, m: CliMode) => {
    if (!sh.history.length && h === 0 && m === exercise.modes[0]) return; // nothing to save yet
    saveSession(labId, { cmds: [...sh.history], hintIdx: h, mode: m });
  };

  useEffect(() => { persist(hintIdx, mode); }, [hintIdx, mode]); // eslint-disable-line

  function submit() {
    const cmd = input;
    setInput('');
    setHistIdx(-1);
    if (!cmd.trim()) return;
    const before = prompt(); // echo the prompt as it was, not post-command cwd
    const res = sh.exec(cmd);
    setLines(ls => {
      if (res.clear) return [{ kind: 'sys', text: '(screen cleared)' }];
      const out: Line[] = [{ kind: 'cmd', text: `${before} ${cmd}` }];
      if (res.stdout) out.push({ kind: 'out', text: res.stdout });
      if (res.stderr) out.push({ kind: 'err', text: res.stderr });
      return [...ls, ...out];
    });
    refresh();
    persist(hintIdx, mode);
  }

  function reset() {
    sh.reset();
    recordedRef.current = false;
    setDone(false);
    setHintIdx(0);
    clearSession(labId);
    setLines([{ kind: 'sys', text: t('Môi trường đã reset về trạng thái ban đầu của bài tập.', 'Environment reset to the exercise\'s initial state.') }]);
    refresh();
    inputRef.current?.focus();
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter') { submit(); return; }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const h = sh.history;
      if (!h.length) return;
      const i = histIdx < 0 ? h.length - 1 : Math.max(0, histIdx - 1);
      if (histIdx < 0) setDraft(input);
      setHistIdx(i);
      setInput(h[i]);
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const h = sh.history;
      if (histIdx < 0) return;
      const i = histIdx + 1;
      if (i >= h.length) { setHistIdx(-1); setInput(draft); }
      else { setHistIdx(i); setInput(h[i]); }
    }
    if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); setLines([]); }
  }

  const fsTree = sh.treeSnapshot(HOME, 5).filter(e => e.path !== HOME);
  const envEntries = Object.entries(sh.env).filter(([k]) => !['PATH', 'LANG', 'TERM', 'SHELL', 'HOSTNAME', 'USER', 'HOME'].includes(k));
  const isGuided = mode === 'guided';
  const isChallenge = mode === 'challenge';

  return (
    <div className="cli-lab">
      <div className="callout">
        <div className="ttl"><Icon name="terminal" size={13} /> {t('Virtual CLI Environment — mô phỏng', 'Virtual CLI Environment — simulated')}</div>
        <div className="small">{t('Shell, filesystem, process, Docker và HTTP đều được MÔ PHỎNG deterministic trong browser. Không có lệnh nào chạy trên máy thật — nhưng state bạn thay đổi là thật và được chấm điểm thật.', 'Shell, filesystem, processes, Docker and HTTP are all SIMULATED deterministically in the browser. Nothing runs on a real machine — but the state you change is real and scored for real.')}</div>
      </div>

      {exercise.modes.length > 1 && (
        <div className="row" style={{ margin: '10px 0' }}>
          {exercise.modes.map(m => (
            <button key={m} className={mode === m ? 'primary small' : 'ghost small'} onClick={() => setMode(m)}>{MODE_LABEL[m]}</button>
          ))}
          <span className="dim small" style={{ marginLeft: 'auto' }}>
            {isGuided ? t('Hướng dẫn từng bước', 'Step-by-step guidance') : isChallenge ? t('Tự làm — chỉ có mục tiêu', 'On your own — goals only') : t('Khám phá tự do', 'Free exploration')}
          </span>
        </div>
      )}

      <div className="cli-grid">
        {/* LEFT: briefing */}
        <div className="cli-side">
          {isGuided && (
            <div className="card">
              <div className="lbl" style={{ marginBottom: 6 }}>Briefing</div>
              <Md text={exercise.description} />
              <div className="lbl" style={{ margin: '10px 0 6px' }}>{t('Nhiệm vụ', 'Tasks')}</div>
              {exercise.tasks.map((task, i) => (
                <div key={task.id} className="objective-chip" style={{ fontSize: 12.5 }}>
                  <span className="step-badge">{i + 1}</span><span><Md text={task.text} /></span>
                </div>
              ))}
            </div>
          )}
          {isChallenge && (
            <div className="card">
              <div className="lbl" style={{ marginBottom: 6 }}>Challenge</div>
              <Md text={exercise.challenge} />
              <p className="small muted" style={{ marginTop: 8 }}>{t('Không có chỉ dẫn từng bước — tự quyết định lệnh. Checklist bên phải vẫn chấm theo state thật.', 'No step-by-step instructions — choose the commands yourself. The checklist on the right still scores real state.')}</p>
            </div>
          )}
          {mode === 'exploration' && (
            <div className="card">
              <div className="lbl" style={{ marginBottom: 6 }}>Exploration</div>
              <Md text={exercise.description} />
              <p className="small muted">{t('Workspace tự do: thử lệnh, phá rồi Reset. Checklist vẫn hiển thị nếu bạn muốn hoàn thành mục tiêu.', 'Free workspace: try commands, break things, then Reset. The checklist stays visible if you want to complete the goals.')}</p>
            </div>
          )}
          <div className="card" style={{ marginTop: 12 }}>
            <div className="row between">
              <strong className="small">{t('Hints (lộ dần)', 'Hints (reveal gradually)')}</strong>
              <button className="ghost small" disabled={hintIdx >= exercise.hints.length} onClick={() => setHintIdx(h => h + 1)}>
                {t('Mở hint', 'Reveal hint')} {Math.min(hintIdx + 1, exercise.hints.length)}/{exercise.hints.length}
              </button>
            </div>
            {exercise.hints.slice(0, hintIdx).map((h, i) => (
              <p key={i} className="small muted"><Icon name="bulb" size={12} style={{ marginRight: 6, color: 'var(--warn)' }} /><Md text={h} /></p>
            ))}
          </div>
        </div>

        {/* CENTER: terminal */}
        <div className="cli-term-wrap">
          <div className="term-shell" onClick={() => inputRef.current?.focus()}>
            <div className="term-bar">
              <span className="term-dot" /><span className="term-dot" /><span className="term-dot" />
              <span className="term-title">vsh — {displayPath(sh.cwd)}</span>
              <button className="ghost small" onClick={(e) => { e.stopPropagation(); setLines([]); }}>Clear</button>
              <button className="ghost small" onClick={(e) => { e.stopPropagation(); reset(); }}><Icon name="reset" size={12} /> Reset</button>
            </div>
            <div className="term-screen" ref={screenRef}>
              {lines.map((l, i) => (
                <div key={i} className={`term-line ${l.kind}`}>{l.text.split('\n').map((s, j) => <div key={j}>{s || ' '}</div>)}</div>
              ))}
              <div className="term-line cmd">
                <span className="term-prompt">{prompt()}</span>
                <input
                  ref={inputRef}
                  className="term-input"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={onKey}
                  spellCheck={false}
                  autoComplete="off"
                  autoFocus
                  aria-label="command input"
                />
              </div>
            </div>
          </div>
          {done && (
            <div className="callout ok" style={{ marginTop: 10 }}>
              <div className="ttl"><Icon name="check" size={13} /> {t('Mọi tiêu chí đã đạt — lab hoàn thành', 'All criteria met — lab complete')}</div>
              <div className="small"><Md text={exercise.completionNote} /></div>
            </div>
          )}
        </div>

        {/* RIGHT: state inspector + criteria */}
        <div className="cli-side">
          <div className="card">
            <div className="lbl" style={{ marginBottom: 6 }}>{t('Tiêu chí nghiệm thu (tự động)', 'Acceptance criteria (automatic)')}</div>
            {evals.map(e => (
              <div key={e.id} className={`crit ${e.ok ? 'ok' : ''}`}>
                <Icon name={e.ok ? 'check' : 'target'} size={12} />
                <div>
                  <div className="small">{e.desc}</div>
                  {!e.ok && <div className="dim" style={{ fontSize: 11 }}>{e.detail}</div>}
                </div>
              </div>
            ))}
            {evals.length === 0 && <p className="small muted">{t('Bài tự do — không có tiêu chí.', 'Free-form exercise — no criteria.')}</p>}
          </div>

          <div className="card" style={{ marginTop: 12 }}>
            <div className="lbl" style={{ marginBottom: 6 }}>Filesystem ({HOME})</div>
            <div className="fs-tree">
              {fsTree.map(e => (
                <div key={e.path} className={`fs-item ${e.type}`} style={{ paddingLeft: 6 + (e.path.split('/').length - 3) * 12 }}>
                  {e.type === 'dir' ? '▸ ' : '  '}{e.name}{e.type === 'dir' ? '/' : ''}
                </div>
              ))}
            </div>
          </div>

          {(envEntries.length > 0 || sh.docker.images.length > 0 || sh.processes.length > 3) && (
            <div className="card" style={{ marginTop: 12 }}>
              <div className="lbl" style={{ marginBottom: 6 }}>{t('Môi trường', 'Environment')}</div>
              {envEntries.length > 0 && (
                <div className="sim-state" style={{ marginBottom: 8 }}>
                  {envEntries.map(([k, v]) => `${k}=${v}`).join('\n')}
                </div>
              )}
              {sh.processes.length > 3 && (
                <>
                  <div className="lbl">Processes (sim)</div>
                  <div className="sim-state" style={{ marginBottom: 8 }}>
                    {sh.processes.filter(p => p.pid > 137).map(p => `${p.pid} ${p.command}`).join('\n') || '—'}
                  </div>
                </>
              )}
              {sh.docker.images.length > 0 && (
                <>
                  <div className="lbl">Docker (sim)</div>
                  <div className="sim-state">
                    {sh.docker.images.map(i => `img ${i.name}`).join('\n')}
                    {sh.docker.containers.map(c => `\nctr ${c.name} [${c.status}]`).join('')}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
