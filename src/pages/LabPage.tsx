import { useState } from 'react';
import { Link } from 'react-router-dom';
import { labs } from '../engine/labs';
import { isLabUnlocked } from '../engine/progress';
import { useProgress, progressSnapshot } from '../store/useProgress';
import { useLang } from '../store/useLang';
import { locLab } from '../engine/i18n';
import { Icon, type IconName } from '../components/Icon';
import { curriculum } from '../engine/curriculum';

const KIND_LABEL: Record<string, string> = {
  simulation: 'Simulation', debug: 'Debug', predict: 'Predict output', python: 'Python (WASM)', cli: 'Virtual CLI',
};
const KIND_ICON: Record<string, IconName> = {
  simulation: 'play', debug: 'target', predict: 'bulb', python: 'lab', cli: 'terminal',
};

export function LabPage() {
  const snap = useProgress(progressSnapshot);
  const lang = useLang(s => s.lang);
  const all = Object.values(labs).map(l => locLab(l, lang));
  const [mod, setMod] = useState<string>('all');
  const [kind, setKind] = useState<string>('all');

  const kinds = [...new Set(all.map(l => l.kind))];
  const filtered = all.filter(l => (mod === 'all' || l.moduleId === mod) && (kind === 'all' || l.kind === kind));

  return (
    <div className="page">
      <h1>Engineering Lab</h1>
      <p className="muted">Phòng lab: mô phỏng execution, điều tra bug, dự đoán output, chạy Python thật (WASM), và luyện terminal trong <strong>Virtual CLI</strong> (shell mô phỏng — không chạy lệnh thật).</p>

      <div className="row wrap" style={{ marginTop: 14 }}>
        <span className="lbl">Module:</span>
        {['all', ...curriculum.map(m => m.id)].map(m => (
          <button key={m} className={`ghost small ${mod === m ? 'pill accent' : ''}`} onClick={() => setMod(m)}>
            {m === 'all' ? 'Tất cả' : m.toUpperCase()}
          </button>
        ))}
        <span className="lbl" style={{ marginLeft: 12 }}>Loại:</span>
        {['all', ...kinds].map(k => (
          <button key={k} className={`ghost small ${kind === k ? 'pill accent' : ''}`} onClick={() => setKind(k)}>
            {k === 'all' ? 'Tất cả' : KIND_LABEL[k]}
          </button>
        ))}
      </div>

      <div className="grid c2" style={{ marginTop: 16 }}>
        {filtered.map(l => {
          const unlocked = isLabUnlocked(l.id, snap);
          const done = snap.labs[l.id]?.completed;
          return (
            <div key={l.id} className={`card ${!unlocked ? 'mod-card locked' : ''}`}>
              <div className="row between">
                <strong>{l.title}</strong>
                <span className="pill"><Icon name={KIND_ICON[l.kind]} size={11} /> {KIND_LABEL[l.kind]}</span>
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
      {filtered.length === 0 && <p className="muted" style={{ marginTop: 20 }}>Không có lab nào khớp bộ lọc.</p>}
    </div>
  );
}
