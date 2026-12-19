import { Link } from 'react-router-dom';
import { useProgress, progressSnapshot } from '../store/useProgress';
import { useLang } from '../store/useLang';
import { curriculum, allLessons } from '../engine/curriculum';
import { nextRecommendedLesson, weakAreas, lessonMastery, moduleCompletion, isModuleUnlocked } from '../engine/progress';
import { locModule, locLesson } from '../engine/i18n';

const LEVELS = ['Chưa bắt đầu', 'L1 Recognition', 'L2 Understanding', 'L3 Application', 'L4 Engineering'];

export function Dashboard() {
  const snap = useProgress(progressSnapshot);
  const lang = useLang(s => s.lang);
  const activity = useProgress(s => s.activity);
  const next = nextRecommendedLesson(snap);
  const nextL = next ? locLesson(next, lang) : undefined;
  const lastId = useProgress(s => s.lastLessonId);
  const last = lastId ? allLessons().find(l => l.id === lastId) : undefined;
  const lastL = last ? locLesson(last, lang) : undefined;
  const weak = weakAreas(snap, lang);
  const lessons = allLessons().filter(l => l.hasContent).map(l => locLesson(l, lang));
  const mastered = lessons.filter(l => lessonMastery(l, snap) >= 3).length;
  // current module = first unlocked, not-fully-complete module (else the last one)
  const m1 = locModule(
    curriculum.find(m => isModuleUnlocked(m, snap) && moduleCompletion(m, snap) < 1)
    ?? curriculum[curriculum.length - 1],
    lang,
  );
  const m1Done = moduleCompletion(m1, snap);

  return (
    <div className="page">
      <h1>Dashboard</h1>
      <p className="muted">Dữ liệu thật từ tiến độ của bạn — không có thống kê giả.</p>

      <div className="grid c4" style={{ marginTop: 16 }}>
        <div className="card stat"><div className="v">{m1Done === 0 ? '0%' : Math.round(m1Done * 100) + '%'}</div><div className="k">Module {m1.index} progress</div><div className="bar" style={{ marginTop: 8 }}><i style={{ width: `${m1Done * 100}%` }} /></div></div>
        <div className="card stat"><div className="v">{lessons.filter(l => (snap.lessons[l.id]?.quizBest ?? 0) >= 0.7).length}/{lessons.length}</div><div className="k">Lessons passed</div></div>
        <div className="card stat"><div className="v">{Object.keys(snap.labs).length}</div><div className="k">Labs completed</div></div>
        <div className="card stat"><div className="v">{mastered}</div><div className="k">Lessons at L3+ mastery</div></div>
      </div>

      <div className="grid c2" style={{ marginTop: 16, alignItems: 'start' }}>
        <div className="stack">
          {lastL && lastL.id !== nextL?.id && (
            <>
              <h2>Tiếp tục học</h2>
              <div className="card">
                <span className="pill accent">ĐANG HỌC DỞ</span>
                <h3 style={{ marginTop: 8 }}>{lastL.title}</h3>
                <div className="row" style={{ marginTop: 10 }}>
                  <Link to={`/lesson/${lastL.id}`}><button className="primary">Quay lại bài</button></Link>
                  <span className="dim small">~{lastL.minutes} phút</span>
                </div>
              </div>
            </>
          )}

          <h2>Bước tiếp theo</h2>
          {nextL ? (
            <div className="card">
              <span className="pill accent">RECOMMENDED</span>
              <h3 style={{ marginTop: 8 }}>{nextL.title}</h3>
              <p className="small muted">{nextL.objectives[0]}</p>
              <div className="row" style={{ marginTop: 10 }}>
                <Link to={`/lesson/${nextL.id}`}><button className="primary">Vào bài</button></Link>
                <span className="dim small">~{nextL.minutes} phút</span>
              </div>
            </div>
          ) : (
            <div className="card"><p>Toàn bộ chương trình đã hoàn tất — tất cả bài học đạt quiz ≥70%.</p></div>
          )}

          <h2>Module hiện tại</h2>
          <Link to={`/module/${m1.id}`}>
            <div className="card mod-card current">
              <div className="row between"><strong>{m1.index}. {m1.title}</strong><span className="pill accent">đang học</span></div>
              <p className="small muted">{m1.overview}</p>
            </div>
          </Link>

          <h2>Milestone đang làm</h2>
          <div className="card">
            <strong>{m1.milestone.title}</strong>
            <p className="small muted">{m1.milestone.description}</p>
            <p className="small"><span className="dim">Deliverable:</span> {m1.milestone.deliverable}</p>
          </div>
        </div>

        <div className="stack">
          <h2>Lỗ hổng kiến thức</h2>
          {weak.length === 0 ? (
            <div className="card"><p className="small muted">Chưa có dữ liệu — hoàn thành quiz/lab để hệ thống phân tích.</p></div>
          ) : weak.map(w => {
            const wl = locLesson(w.lesson, lang);
            return (
              <div key={w.lesson.id} className="card">
                <div className="row between">
                  <Link to={`/lesson/${w.lesson.id}`}><strong className="small">{wl.title}</strong></Link>
                  <span className="pill warn">{w.reason}</span>
                </div>
              </div>
            );
          })}

          <h2>Hoạt động gần đây</h2>
          <div className="card">
            {activity.length === 0 ? <p className="small muted">Chưa có hoạt động nào.</p> :
              activity.slice(0, 8).map((a, i) => (
                <div key={i} className="row small" style={{ padding: '3px 0' }}>
                  <span className="dim mono">{new Date(a.at).toLocaleTimeString()}</span>
                  <span>{a.label}</span>
                </div>
              ))}
          </div>

          <h2>Mastery theo bài</h2>
          <div className="card">
            {lessons.map(l => {
              const lv = lessonMastery(l, snap);
              return (
                <div key={l.id} className="row small" style={{ padding: '4px 0' }}>
                  <span style={{ flex: 1 }}>{l.title.slice(0, 40)}</span>
                  <span className={`pill ${lv >= 3 ? 'ok' : lv >= 1 ? 'accent' : ''}`}>{LEVELS[lv]}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
