import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getLab } from '../engine/labs';
import { isLabUnlocked } from '../engine/progress';
import { useProgress, progressSnapshot } from '../store/useProgress';
import { useLang } from '../store/useLang';
import { locLab, T } from '../engine/i18n';
import { SimRunner } from '../components/SimRunner';
import { DebugSim } from '../components/DebugSim';
import { PythonLab } from '../components/PythonLab';
import { CliLab } from '../components/CliLab';
import type { PredictExercise } from '../engine/types';
import { Icon } from '../components/Icon';

function PredictLab({ labId, ex, canRecord = true }: { labId: string; ex: PredictExercise; canRecord?: boolean }) {
  const completeLab = useProgress(s => s.completeLab);
  const lang = useLang(s => s.lang);
  const t = (vi: string, en: string) => T(lang, vi, en);
  const [sel, setSel] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  function submit() {
    setSubmitted(true);
    if (sel === ex.answer && canRecord) completeLab(labId, 100);
  }

  return (
    <div>
      <pre><code>{ex.code.source}</code></pre>
      <h3>{ex.question}</h3>
      {ex.options.map((o, i) => {
        const cls = submitted
          ? i === ex.answer ? 'opt correct' : i === sel ? 'opt wrong' : 'opt'
          : i === sel ? 'opt sel' : 'opt';
        return <button key={i} className={cls} disabled={submitted} onClick={() => setSel(i)}><pre style={{ margin: 0, background: 'none', border: 'none', padding: 0 }}>{o}</pre></button>;
      })}
      {!submitted
        ? <button className="primary" disabled={sel === null} onClick={submit} style={{ marginTop: 8 }}>{t('Kiểm tra', 'Check')}</button>
        : <div className={`callout ${sel === ex.answer ? 'ok' : 'err'}`} style={{ marginTop: 10 }}>
            <div className="ttl">{sel === ex.answer ? <><Icon name="check" size={13} /> {t('Chính xác — lab hoàn thành', 'Correct — lab complete')}</> : <><Icon name="warn" size={13} /> {t('Chưa đúng', 'Not correct')}</>}</div>
            <div className="small">{ex.explanation}</div>
          </div>}
    </div>
  );
}

export function LabRunnerPage() {
  const { labId } = useParams();
  const snap = useProgress(progressSnapshot);
  const lang = useLang(s => s.lang);
  const rawLab = getLab(labId ?? '');
  if (!rawLab) return <div className="page"><p>{T(lang, 'Lab không tồn tại.', 'Lab not found.')}</p></div>;
  const lab = locLab(rawLab, lang);
  const unlocked = isLabUnlocked(lab.id, snap);

  return (
    <div className="page wide">
      <div className="dim small"><Link to="/lab">Engineering Lab</Link> / {lab.title}</div>
      <h1>{lab.title}</h1>
      <p className="muted">{lab.brief}</p>
      {!unlocked && (
        <div className="callout warn"><div className="ttl">{T(lang, 'Lab bị khóa', 'Lab locked')}</div>
          <div className="small">{T(lang, `Module ${lab.moduleId.toUpperCase()} chưa mở — bạn vẫn xem được nhưng kết quả không được ghi nhận.`, `Module ${lab.moduleId.toUpperCase()} is locked — you can still look around but results won't be recorded.`)}</div></div>
      )}
      {lab.kind === 'simulation' && lab.scenario && <SimRunner labId={lab.id} scenario={lab.scenario} canRecord={unlocked} />}
      {lab.kind === 'debug' && lab.debug && <DebugSim labId={lab.id} scenario={lab.debug} canRecord={unlocked} />}
      {lab.kind === 'predict' && lab.predict && <PredictLab labId={lab.id} ex={lab.predict} canRecord={unlocked} />}
      {lab.kind === 'python' && lab.python && <PythonLab labId={lab.id} exercise={lab.python} canRecord={unlocked} />}
      {lab.kind === 'cli' && lab.cli && <CliLab key={lab.id} labId={lab.id} cliKey={lab.id} exercise={lab.cli} canRecord={unlocked} />}
    </div>
  );
}
