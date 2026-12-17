import { useEffect, useRef, useState } from 'react';
import type { SimScenario } from '../engine/types';
import { diagrams } from '../engine/diagrams';
import { DiagramExplorer } from './DiagramExplorer';
import { useProgress } from '../store/useProgress';
import { Icon } from './Icon';

// Step-through simulation: deterministic scripted trace, real state snapshots.
// Controls: start/pause/next/prev/reset + per-step explanation.

export function SimRunner({ labId, scenario, canRecord = true }: { labId: string; scenario: SimScenario; canRecord?: boolean }) {
  const spec = diagrams[scenario.diagramId];
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const completeLab = useProgress(s => s.completeLab);
  const timer = useRef<number | null>(null);

  const step = scenario.steps[idx];
  const last = idx === scenario.steps.length - 1;

  useEffect(() => {
    if (playing) {
      timer.current = window.setInterval(() => {
        setIdx(i => {
          if (i >= scenario.steps.length - 1) { setPlaying(false); return i; }
          return i + 1;
        });
      }, 2200);
      return () => { if (timer.current) clearInterval(timer.current); };
    }
  }, [playing, scenario.steps.length]);

  useEffect(() => {
    if (last && !finished) {
      setFinished(true);
      if (canRecord) completeLab(labId, 100);
    }
  }, [last, finished, labId, completeLab, canRecord]);

  if (!spec) return <p className="muted">Thiếu diagram spec.</p>;

  return (
    <div>
      <div className="card" style={{ marginBottom: 12 }}>
        <div className="sim-controls">
          <button className="primary" onClick={() => setPlaying(p => !p)}>{playing ? 'Pause' : 'Start'}</button>
          <button disabled={idx === 0} onClick={() => setIdx(i => i - 1)}><Icon name="back" size={12} /> Prev</button>
          <button disabled={last} onClick={() => setIdx(i => i + 1)}>Next <Icon name="next" size={12} /></button>
          <button className="ghost" onClick={() => { setIdx(0); setPlaying(false); }}><Icon name="reset" size={12} /> Reset</button>
          <span className="pill accent" style={{ marginLeft: 'auto' }}>Bước {idx + 1}/{scenario.steps.length}</span>
          <span className="pill">{step.phase}</span>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 300px', alignItems: 'start' }}>
        <div>
          <DiagramExplorer spec={spec} activeNodes={step.activeNodes ?? []} activeEdges={step.activeEdges ?? []} compact />
          <div className="card" style={{ marginTop: 12 }}>
            <div className="row"><strong>{step.title}</strong></div>
            <p className="small muted" style={{ marginTop: 6 }}>{step.explanation}</p>
          </div>
        </div>
        <div>
          <div className="card">
            <div className="lbl" style={{ marginBottom: 6 }}>Current state</div>
            <div className="sim-state">{JSON.stringify(step.state, null, 2)}</div>
          </div>
          <div className="card" style={{ marginTop: 12 }}>
            <div className="lbl" style={{ marginBottom: 6 }}>Timeline</div>
            {scenario.steps.map((s, i) => (
              <div key={s.id} className="row small" style={{ padding: '3px 0', cursor: 'pointer' }} onClick={() => setIdx(i)}>
                <span className={`step-badge ${i === idx ? 'cur' : ''}`}>{i + 1}</span>
                <span className={i === idx ? '' : 'muted'}>{s.phase} — {s.title}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {finished && (
        <div className="callout ok" style={{ marginTop: 12 }}>
          <div className="ttl"><Icon name="check" size={13} /> Simulation hoàn tất — lab được ghi nhận</div>
          <div className="small">Bạn đã step qua toàn bộ trace. Thử reset và chạy lại, lần này tự dự đoán state ở mỗi bước trước khi nhấn Next.</div>
        </div>
      )}
    </div>
  );
}
