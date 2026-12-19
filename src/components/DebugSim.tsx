import { useState } from 'react';
import type { DebugScenario } from '../engine/types';
import { debugScore } from '../engine/progress';
import { useProgress } from '../store/useProgress';
import { useLang } from '../store/useLang';
import { T } from '../engine/i18n';
import { Icon } from './Icon';

// Debugging simulator: inspect evidence → run diagnostics → hypothesize → fix.
// Score rewards evidence-first reasoning, not lucky guesses.

export function DebugSim({ labId, scenario, canRecord = true }: { labId: string; scenario: DebugScenario; canRecord?: boolean }) {
  const completeLab = useProgress(s => s.completeLab);
  const lang = useLang(s => s.lang);
  const t = (vi: string, en: string) => T(lang, vi, en);
  const [revealed, setRevealed] = useState<string[]>([]);
  const [diagLog, setDiagLog] = useState<{ label: string; info: string }[]>([]);
  const [hypothesisPicked, setHypothesisPicked] = useState<string | null>(null);
  const [hypCount, setHypCount] = useState(0);
  const [fixPicked, setFixPicked] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [finalScore, setFinalScore] = useState<number | null>(null);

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
      const s = debugScore(diagLog.length, diagLog.length === 0, true);
      setFinalScore(s);
      setDone(true);
      if (canRecord) completeLab(labId, s);
    }
  }

  return (
    <div>
      <div className="callout err">
        <div className="ttl">{t('Triệu chứng', 'Symptom')}</div>
        <div className="small">{scenario.symptom}</div>
      </div>

      <div className="grid c2" style={{ alignItems: 'start' }}>
        {/* evidence */}
        <div className="stack">
          <h3>{t('Bằng chứng quan sát được', 'Observable evidence')}</h3>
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
            <p className="dim small">{t('Còn bằng chứng chưa lộ — chạy chẩn đoán phù hợp để mở.', 'Some evidence is still hidden — run the right diagnostic to reveal it.')}</p>
          )}
        </div>

        {/* investigation */}
        <div className="stack">
          <h3>{t('Hành động chẩn đoán', 'Diagnostic actions')}</h3>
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
              <div className="lbl" style={{ marginBottom: 6 }}>{t('Kết quả chẩn đoán', 'Diagnostic results')}</div>
              {diagLog.map((l, i) => (
                <div key={i} className="small" style={{ marginBottom: 8 }}>
                  <strong>{l.label}</strong>
                  <div className="muted">{l.info}</div>
                </div>
              ))}
            </div>
          )}

          <h3>{t('Giả thuyết root cause', 'Root-cause hypothesis')}</h3>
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
              <h3>{t('Đề xuất sửa lỗi', 'Proposed fixes')}</h3>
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
          <div className="ttl"><Icon name="check" size={13} /> {t('Root cause found — điểm quá trình', 'Root cause found — process score')}: {finalScore}/100</div>
          <div className="small">{scenario.rootCause}</div>
          <div className="small dim" style={{ marginTop: 6 }}>
            {t('Chẩn đoán đã dùng', 'Diagnostics used')}: {diagLog.length} — {t('Giả thuyết đã thử', 'Hypotheses tried')}: {hypCount}
            {diagLog.length === 0 && t(' — lưu ý: chọn đúng giả thuyết mà không chạy chẩn đoán nào là đoán may, không phải kỹ năng debug.', ' — note: picking the right hypothesis with zero diagnostics is luck, not debugging skill.')}
          </div>
        </div>
      )}
    </div>
  );
}
