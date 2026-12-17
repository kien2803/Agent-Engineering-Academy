import { Link } from 'react-router-dom';
import { useProgress, progressSnapshot } from '../store/useProgress';
import { useLang } from '../store/useLang';
import { curriculum } from '../engine/curriculum';
import { isModuleUnlocked, moduleCompletion, lessonPassed } from '../engine/progress';
import { locModule } from '../engine/i18n';
import { Icon } from '../components/Icon';

export function LearningPath() {
  const snap = useProgress(progressSnapshot);
  const lang = useLang(s => s.lang);

  return (
    <div className="page">
      <h1>Learning Path</h1>
      <p className="muted">8 modules theo thứ tự phụ thuộc kiến thức. Module mở khóa khi module trước hoàn tất (quiz ≥70% + labs xong).</p>

      <div className="stack" style={{ marginTop: 16 }}>
        {curriculum.map(rawM => {
          const m = locModule(rawM, lang);
          const unlocked = isModuleUnlocked(m, snap);
          const done = moduleCompletion(m, snap);
          const cls = unlocked ? (done === 1 ? 'mod-card done' : 'mod-card current') : 'mod-card locked';
          return (
            <div key={m.id} className={`card ${cls}`}>
              <div className="row between">
                <div>
                  <strong style={{ fontSize: 15 }}>Module {m.index} — {m.title}</strong>
                  {!unlocked && <span className="pill locked" style={{ marginLeft: 8 }}><Icon name="lock" size={11} /> hoàn thành module {m.index - 1} để mở</span>}
                  {unlocked && done === 1 && <span className="pill ok" style={{ marginLeft: 8 }}><Icon name="check" size={11} /> hoàn tất</span>}
                </div>
                {unlocked && <Link to={`/module/${m.id}`}><button className="ghost">Mở</button></Link>}
              </div>
              <p className="small muted" style={{ marginTop: 6 }}>{m.overview}</p>
              <div className="bar" style={{ margin: '10px 0' }}><i style={{ width: `${done * 100}%` }} /></div>
              <div className="row wrap small">
                {m.lessons.map(l => {
                  const passed = lessonPassed(l, snap);
                  return (
                    <span key={l.id} className={`pill ${!l.hasContent ? 'locked' : passed ? 'ok' : unlocked ? 'accent' : 'locked'}`}>
                      {passed && <Icon name="check" size={11} />}{l.title.split(':')[0].slice(0, 34)}
                    </span>
                  );
                })}
              </div>
              <div className="small" style={{ marginTop: 8 }}>
                <span className="dim">Milestone:</span> {m.milestone.title} — {m.milestone.description}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
