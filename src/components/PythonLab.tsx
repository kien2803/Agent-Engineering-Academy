import { useEffect, useRef, useState } from 'react';
import type { PythonExercise } from '../engine/types';
import { Md } from './Md';
import { useProgress } from '../store/useProgress';
import { useLang } from '../store/useLang';
import { T } from '../engine/i18n';
import { Icon } from './Icon';

// Real Python execution via Pyodide (WebAssembly) loaded from CDN.
// Runs fully client-side in a WASM sandbox — no server executes learner code.
// If the runtime can't load (offline), exercises degrade gracefully and are
// clearly labelled as unavailable rather than faked.

declare global { interface Window { loadPyodide?: (cfg: { indexURL: string }) => Promise<PyodideApi> } }
interface PyodideApi {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (o: { batched: (s: string) => void }) => void;
  setStderr: (o: { batched: (s: string) => void }) => void;
}
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';

export function PythonLab({ labId, exercise, canRecord = true }: { labId: string; exercise: PythonExercise; canRecord?: boolean }) {
  const completeLab = useProgress(s => s.completeLab);
  const savePyDraft = useProgress(s => s.savePyDraft);
  const [code, setCode] = useState(() => useProgress.getState().pyDrafts[labId]?.code ?? exercise.starterCode);
  const [out, setOut] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'running' | 'pass' | 'fail' | 'unavailable'>('idle');
  const [hintLevel, setHintLevel] = useState(0);
  const lang = useLang(s => s.lang);
  const t = (vi: string, en: string) => T(lang, vi, en);
  const pyRef = useRef<PyodideApi | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // debounce draft persistence — zustand/persist hits localStorage on every write
  function saveDraft(c: string) {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => savePyDraft(labId, c), 400);
  }
  useEffect(() => () => { if (saveTimer.current) clearTimeout(saveTimer.current); }, []);

  async function ensurePyodide(): Promise<PyodideApi | null> {
    if (pyRef.current) return pyRef.current;
    setStatus('loading');
    try {
      if (!window.loadPyodide) {
        await new Promise<void>((res, rej) => {
          const s = document.createElement('script');
          s.src = PYODIDE_URL + 'pyodide.js';
          s.onload = () => res();
          s.onerror = () => rej(new Error('cdn'));
          document.head.appendChild(s);
        });
      }
      pyRef.current = await window.loadPyodide!({ indexURL: PYODIDE_URL });
      return pyRef.current;
    } catch {
      setStatus('unavailable');
      return null;
    }
  }

  async function run() {
    const py = await ensurePyodide();
    if (!py) return;
    setStatus('running');
    setOut('');
    const buf: string[] = [];
    py.setStdout({ batched: s => buf.push(s) });
    py.setStderr({ batched: s => buf.push('stderr: ' + s) });
    try {
      await py.runPythonAsync(code);
      // run assert-based tests separately
      buf.push('\n--- tests ---');
      await py.runPythonAsync(exercise.tests);
      const text = buf.join('\n');
      setOut(text);
      const pass = text.includes('ALL_TESTS_PASSED');
      setStatus(pass ? 'pass' : 'fail');
      if (pass && canRecord) completeLab(labId, 100);
    } catch (e) {
      buf.push(String(e));
      setOut(buf.join('\n'));
      setStatus('fail');
    }
  }

  return (
    <div>
      <div className="callout">
        <div className="ttl">{t('Chế độ thực thi', 'Execution mode')}</div>
        <div className="small">{t('Python 3 thật chạy trong WebAssembly sandbox (Pyodide) ngay trong browser. Không có code nào được gửi lên server.', 'Real Python 3 running in a WebAssembly sandbox (Pyodide) right in your browser. No code is sent to any server.')}</div>
      </div>

      <div className="card"><Md text={exercise.prompt} /></div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', alignItems: 'start', marginTop: 12 }}>
        <div>
          <div className="lbl" style={{ marginBottom: 4 }}>Code</div>
          <textarea rows={20} value={code} onChange={e => { setCode(e.target.value); saveDraft(e.target.value); }} spellCheck={false} />
          <div className="row" style={{ marginTop: 8 }}>
            <button className="primary" disabled={status === 'loading' || status === 'running'} onClick={run}>
              {status === 'loading' ? t('Đang tải Python runtime…', 'Loading Python runtime…') : status === 'running' ? t('Đang chạy…', 'Running…') : 'Run + Test'}
            </button>
            <button className="ghost" onClick={() => { setCode(exercise.starterCode); savePyDraft(labId, exercise.starterCode); }}><Icon name="reset" size={12} /> {t('Reset code', 'Reset code')}</button>
          </div>
          {useProgress.getState().pyDrafts[labId] && code !== exercise.starterCode && (
            <div className="dim small" style={{ marginTop: 6 }}>{t('Draft đã lưu tự động — quay lại bất cứ lúc nào.', 'Draft auto-saved — come back any time.')}</div>
          )}
        </div>
        <div>
          <div className="lbl" style={{ marginBottom: 4 }}>Output</div>
          <pre style={{ minHeight: 200, margin: 0 }}>{out || '—'}</pre>
          {status === 'pass' && (
            <div className="callout ok"><div className="ttl"><Icon name="check" size={13} /> {t('ALL TESTS PASSED — milestone hoàn thành', 'ALL TESTS PASSED — milestone complete')}</div>
              <div className="small">{exercise.explanation}</div></div>
          )}
          {status === 'fail' && (
            <div className="callout err"><div className="ttl">{t('Test chưa pass', 'Tests not passing')}</div>
              <div className="small">{t('Đọc kỹ traceback: dòng đầu cho biết assert nào sai. Giả thuyết trước, sửa sau.', 'Read the traceback carefully: the first lines show which assert failed. Hypothesize first, fix second.')}</div></div>
          )}
          {status === 'unavailable' && (
            <div className="callout warn"><div className="ttl">{t('Runtime không khả dụng', 'Runtime unavailable')}</div>
              <div className="small">{t('Không tải được Pyodide từ CDN (kiểm tra mạng). Bạn vẫn có thể chạy code này local — hỏi tutor nếu cần.', 'Could not load Pyodide from the CDN (check your network). You can still run this code locally — ask the tutor if needed.')}</div></div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="row between">
          <strong className="small">{t('Hints (lộ dần — mở khi thật sự kẹt)', 'Hints (reveal gradually — open only when truly stuck)')}</strong>
          <button className="ghost small" disabled={hintLevel >= exercise.hints.length} onClick={() => setHintLevel(h => h + 1)}>
            {t('Mở hint', 'Reveal hint')} {hintLevel + 1}/{exercise.hints.length}
          </button>
        </div>
        {exercise.hints.slice(0, hintLevel).map((h, i) => (
          <p key={i} className="small muted"><Icon name="bulb" size={12} style={{ marginRight: 6, color: 'var(--warn)' }} />{h}</p>
        ))}
      </div>
    </div>
  );
}
