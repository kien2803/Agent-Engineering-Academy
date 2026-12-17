import { Link } from 'react-router-dom';
import { labs } from '../engine/labs';
import { isLabUnlocked } from '../engine/progress';
import { useProgress, progressSnapshot } from '../store/useProgress';
import { Icon } from '../components/Icon';

const KIND_LABEL: Record<string, string> = {
  simulation: 'Simulation', debug: 'Debug', predict: 'Predict output', python: 'Python (WASM)',
};

export function LabPage() {
  const snap = useProgress(progressSnapshot);
  const all = Object.values(labs);

  return (
    <div className="page">
      <h1>Engineering Lab</h1>
      <p className="muted">Phòng lab: mô phỏng execution, điều tra bug, dự đoán output, và chạy Python thật (WASM sandbox — không server).</p>

      <div className="grid c2" style={{ marginTop: 16 }}>
        {all.map(l => {
          const unlocked = isLabUnlocked(l.id, snap);
          const done = snap.labs[l.id]?.completed;
          return (
            <div key={l.id} className={`card ${!unlocked ? 'mod-card locked' : ''}`}>
              <div className="row between">
                <strong>{l.title}</strong>
                <span className="pill">{KIND_LABEL[l.kind]}</span>
              </div>
              <p className="small muted">{l.brief}</p>
              <div className="row between">
                <span className="dim small">{l.moduleId.toUpperCase()}</span>
                {unlocked
                  ? <Link to={`/lab/${l.id}`}><button className={done ? 'ghost' : 'primary'}>{done ? `Làm lại (${snap.labs[l.id].score}đ)` : 'Vào lab'}</button></Link>
                  : <span className="pill locked"><Icon name="lock" size={11} /> {l.moduleId}</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
