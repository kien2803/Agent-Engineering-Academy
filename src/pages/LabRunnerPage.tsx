import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getLab } from '../engine/labs';
import { isLabUnlocked } from '../engine/progress';
import { useProgress, progressSnapshot } from '../store/useProgress';
import { useLang } from '../store/useLang';
import { locLab } from '../engine/i18n';
import { SimRunner } from '../components/SimRunner';
import { DebugSim } from '../components/DebugSim';
import { PythonLab } from '../components/PythonLab';
import { CliLab } from '../components/CliLab';
import type { PredictExercise } from '../engine/types';
import { Icon } from '../components/Icon';

function PredictLab({ labId, ex, canRecord = true }: { labId: string; ex: PredictExercise; canRecord?: boolean }) {
  const completeLab = useProgress(s => s.completeLab);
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
        ? <button className="primary" disabled={sel === null} onClick={submit} style={{ marginTop: 8 }}>Kiểm tra</button>
        : <div className={`callout ${sel === ex.answer ? 'ok' : 'err'}`} style={{ marginTop: 10 }}>
            <div className="ttl">{sel === ex.answer ? <><Icon name="check" size={13} /> Chính xác — lab hoàn thành</> : <><Icon name="warn" size={13} /> Chưa đúng</>}</div>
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
  if (!rawLab) return <div className="page"><p>Lab không tồn tại.</p></div>;
  const lab = locLab(rawLab, lang);
  const unlocked = isLabUnlocked(lab.id, snap);

  return (
    <div className="page wide">
      <div className="dim small"><Link to="/lab">Engineering Lab</Link> / {lab.title}</div>
      <h1>{lab.title}</h1>
      <p className="muted">{lab.brief}</p>
      {!unlocked && (
        <div className="callout warn"><div className="ttl">Lab bị khóa</div>
          <div className="small">Module {lab.moduleId.toUpperCase()} chưa mở — bạn vẫn xem được nhưng kết quả không được ghi nhận trọng vọng.</div></div>
      )}
      {lab.kind === 'simulation' && lab.scenario && <SimRunner labId={lab.id} scenario={lab.scenario} canRecord={unlocked} />}
      {lab.kind === 'debug' && lab.debug && <DebugSim labId={lab.id} scenario={lab.debug} canRecord={unlocked} />}
      {lab.kind === 'predict' && lab.predict && <PredictLab labId={lab.id} ex={lab.predict} canRecord={unlocked} />}
      {lab.kind === 'python' && lab.python && <PythonLab labId={lab.id} exercise={lab.python} canRecord={unlocked} />}
      {lab.kind === 'cli' && lab.cli && <CliLab key={lab.id} labId={lab.id} cliKey={lab.id} exercise={lab.cli} canRecord={unlocked} />}
    </div>
  );
}
