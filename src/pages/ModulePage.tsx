import { Link, useParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { getModule } from '../engine/curriculum';
import { labsForModule } from '../engine/labs';
import { isModuleUnlocked, lessonMastery, lessonPassed } from '../engine/progress';
import { useProgress, progressSnapshot } from '../store/useProgress';
import { useLang } from '../store/useLang';
import { locModule, locLab } from '../engine/i18n';

const LV = ['—', 'L1', 'L2', 'L3', 'L4'];

export function ModulePage() {
  const { moduleId } = useParams();
  const snap = useProgress(progressSnapshot);
  const lang = useLang(s => s.lang);
  const raw = getModule(moduleId ?? '');
  if (!raw) return <div className="page"><p>Module không tồn tại.</p></div>;
  const m = locModule(raw, lang);

  const unlocked = isModuleUnlocked(m, snap);
  const moduleLabs = labsForModule(m.id).map(l => locLab(l, lang));

  return (
    <div className="page">
      <div className="dim small"><Link to="/path">Learning Path</Link> / Module {m.index}</div>
      <h1>{m.title}</h1>
      <p className="muted">{m.overview}</p>

      {!unlocked && (
        <div className="callout warn"><div className="ttl"><Icon name="lock" size={14} /> Module bị khóa</div>
          <div className="small">Hoàn thành toàn bộ quiz (≥70%) và labs của Module {m.index - 1} để mở. Đây là prerequisite thật — nội dung sau dựa trên kiến thức trước.</div></div>
      )}

      <h2>Mục tiêu học tập</h2>
      <div className="card stack">
        {m.objectives.map((o, i) => <div key={i} className="objective-chip"><Icon name="target" size={13} /><span>{o}</span></div>)}
      </div>

      <h2>Lessons</h2>
      <div className="stack">
        {m.lessons.map(l => {
          const lv = lessonMastery(l, snap);
          const passed = lessonPassed(l, snap);
          const available = unlocked && l.hasContent;
          return (
            <div key={l.id} className={`lesson-row ${!available ? 'locked' : ''}`}>
              <span className={`num ${passed ? 'done' : ''}`}>{passed ? <Icon name="check" size={13} /> : l.index}</span>
              <div style={{ flex: 1 }}>
                <strong>{l.title}</strong>
                <div className="meta" style={{ marginTop: 2 }}>
                  {available
                    ? <><span className="it"><Icon name="clock" size={12} />~{l.minutes} phút</span><span className="it">{l.quiz.length} câu check</span><span className="it">{l.labIds.length} lab</span></>
                    : <span className="it">{l.hasContent ? 'bị khóa' : 'nội dung đang được viết'}</span>}
                </div>
              </div>
              {available && <span className={`pill ${lv >= 3 ? 'ok' : 'accent'}`}>{LV[lv]}</span>}
              {available
                ? <Link to={`/lesson/${l.id}`}><button className={passed ? 'ghost' : 'primary'}>{passed ? 'Ôn lại' : 'Học'}</button></Link>
                : <button disabled>{l.hasContent ? <Icon name="lock" size={13} /> : 'Soon'}</button>}
            </div>
          );
        })}
      </div>

      <h2>Project milestone</h2>
      <div className="card">
        <strong>{m.milestone.title}</strong>
        <p className="small muted">{m.milestone.description}</p>
        <p className="small"><span className="dim">Deliverable:</span> {m.milestone.deliverable}</p>
      </div>

      {moduleLabs.length > 0 && (
        <>
          <h2>Labs của module</h2>
          <div className="grid c2">
            {moduleLabs.map(lb => (
              <div key={lb.id} className="card">
                <div className="row between">
                  <strong className="small">{lb.title}</strong>
                  <span className="pill">{lb.kind}</span>
                </div>
                <p className="small muted">{lb.brief.slice(0, 110)}…</p>
                <Link to={`/lab/${lb.id}`}><button className="ghost" disabled={!unlocked}>Vào lab</button></Link>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
