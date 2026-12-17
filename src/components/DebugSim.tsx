import { useState } from 'react';
import type { DebugScenario } from '../engine/types';
import { debugScore } from '../engine/progress';
import { useProgress } from '../store/useProgress';
import { Icon } from './Icon';

// Debugging simulator: inspect evidence → run diagnostics → hypothesize → fix.
// Score rewards evidence-first reasoning, not lucky guesses.

export function DebugSim({ labId, scenario, canRecord = true }: { labId: string; scenario: DebugScenario; canRecord?: boolean }) {
  const completeLab = useProgress(s => s.completeLab);
  const [revealed, setRevealed] = useState<string[]>([]);
  const [diagLog, setDiagLog] = useState<{ label: string; info: string }[]>([]);
  const [hypothesisPicked, setHypothesisPicked] = useState<string | null>(null);
  const [hypCount, setHypCount] = useState(0);
  const [fixPicked, setFixPicked] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const visibleArtifacts = scenario.artifacts.filter(a => !a.hidden || revealed.includes(a.id));
  const hypothesisOk = scenario.hypotheses.find(h => h.id === hypothesisPicked)?.correct;
  const canPickFix = hypothesisOk === true;

  function runDiagnostic(id: string) {
    const d = scenario.diagnostics.find(x => x.id === id);
    if (!d || diagLog.some(l => l.label === d.label)) return;
    setDiagLog(l => [...l, { label: d.label, info: d.revealsInfo }]);
    if (d.revealsArtifactIds) setRevealed(r => [...new Set([...r, ...d.revealsArtifactIds!])]);
  }

  function pickHypothesis(id: string) {
    if (done) return;
    setHypothesisPicked(id);
    setHypCount(c => c + 1);
  }

  function pickFix(id: string) {
    if (done) return;
    setFixPicked(id);
    const fix = scenario.fixes.find(f => f.id === id);
    if (fix?.correct && hypothesisOk) {
      const score = debugScore(diagLog.length, diagLog.length === 0, true);
      setDone(true);
      if (canRecord) completeLab(labId, score);
    }
  }

  const score = done ? debugScore(diagLog.length, false, true) : null;

  return (
    <div>
      <div className="callout err">
        <div className="ttl">Triệu chứng</div>
        <div className="small">{scenario.symptom}</div>
      </div>

      <div className="grid c2" style={{ alignItems: 'start' }}>
        {/* evidence */}
        <div className="stack">
          <h3>Bằng chứng quan sát được</h3>
          {visibleArtifacts.map(a => (
            <div key={a.id} className="card">
              <div className="row between">
                <strong className="small">{a.title}</strong>
                <span className="pill">{a.kind}</span>
              </div>
              <pre className="small" style={{ marginBottom: 0 }}>{a.content}</pre>
            </div>
          ))}
          {scenario.artifacts.some(a => a.hidden && !revealed.includes(a.id)) && (
            <p className="dim small">Còn bằng chứng chưa lộ — chạy chẩn đoán phù hợp để mở.</p>
          )}
        </div>

        {/* investigation */}
        <div className="stack">
          <h3>Hành động chẩn đoán</h3>
          <div className="card stack">
            {scenario.diagnostics.map(d => {
              const used = diagLog.some(l => l.label === d.label);
              return (
                <div key={d.id}>
                  <button className="opt" disabled={used || done} onClick={() => runDiagnostic(d.id)}>
                    {used && <Icon name="check" size={12} style={{ marginRight: 6 }} />}{d.label}
                  </button>
                </div>
              );
            })}
          </div>

          {diagLog.length > 0 && (
            <div className="card">
              <div className="lbl" style={{ marginBottom: 6 }}>Kết quả chẩn đoán</div>
              {diagLog.map((l, i) => (
                <div key={i} className="small" style={{ marginBottom: 8 }}>
                  <strong>{l.label}</strong>
                  <div className="muted">{l.info}</div>
                </div>
              ))}
            </div>
          )}

          <h3>Giả thuyết root cause</h3>
          <div className="card stack">
            {scenario.hypotheses.map(h => {
              const picked = hypothesisPicked === h.id;
              const cls = picked ? (h.correct ? 'opt correct' : 'opt wrong') : 'opt';
              return (
                <div key={h.id}>
                  <button className={cls} disabled={done} onClick={() => pickHypothesis(h.id)}>{h.label}</button>
                  {picked && <div className={`callout ${h.correct ? 'ok' : 'err'} small`} style={{ marginTop: 4 }}>{h.feedback}</div>}
                </div>
              );
            })}
          </div>

          {canPickFix && (
            <>
              <h3>Đề xuất sửa lỗi</h3>
              <div className="card stack">
                {scenario.fixes.map(f => {
                  const picked = fixPicked === f.id;
                  const cls = picked ? (f.correct ? 'opt correct' : 'opt wrong') : 'opt';
                  return (
                    <div key={f.id}>
                      <button className={cls} disabled={done} onClick={() => pickFix(f.id)}>{f.label}</button>
                      {picked && <div className={`callout ${f.correct ? 'ok' : 'err'} small`} style={{ marginTop: 4 }}>{f.feedback}</div>}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {done && (
        <div className="callout ok" style={{ marginTop: 14 }}>
          <div className="ttl"><Icon name="check" size={13} /> Root cause found — điểm quá trình: {score}/100</div>
          <div className="small">{scenario.rootCause}</div>
          <div className="small dim" style={{ marginTop: 6 }}>
            Chẩn đoán đã dùng: {diagLog.length} — Giả thuyết đã thử: {hypCount}
            {diagLog.length === 0 && ' — lưu ý: chọn đúng giả thuyết mà không chạy chẩn đoán nào là đoán may, không phải kỹ năng debug.'}
          </div>
        </div>
      )}
    </div>
  );
}
