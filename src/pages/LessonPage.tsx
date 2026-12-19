import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getLesson, getModule } from '../engine/curriculum';
import { diagrams } from '../engine/diagrams';
import { getLab } from '../engine/labs';
import { isLessonUnlocked, lessonMastery } from '../engine/progress';
import { useProgress, progressSnapshot } from '../store/useProgress';
import { useLang } from '../store/useLang';
import { locLesson, locModule, locLab, T } from '../engine/i18n';
import { Md } from '../components/Md';
import { MermaidBlock } from '../components/MermaidBlock';
import { DiagramExplorer } from '../components/DiagramExplorer';
import { Quiz } from '../components/Quiz';
import { TutorPanel } from '../components/TutorPanel';
import { Icon } from '../components/Icon';

const LV_VI = ['Chưa bắt đầu', 'L1 Recognition', 'L2 Understanding', 'L3 Application', 'L4 Engineering'];
const LV_EN = ['Not started', 'L1 Recognition', 'L2 Understanding', 'L3 Application', 'L4 Engineering'];

export function LessonPage() {
  const { lessonId } = useParams();
  const snap = useProgress(progressSnapshot);
  const lang = useLang(s => s.lang);
  const visit = useProgress(s => s.visitLesson);
  const rawLesson = getLesson(lessonId ?? '');
  const lesson = rawLesson ? locLesson(rawLesson, lang) : undefined;

  useEffect(() => { if (lesson?.hasContent) visit(lesson.id); }, [lesson?.id]); // eslint-disable-line

  if (!lesson) return <div className="page"><p>{T(lang, 'Lesson không tồn tại.', 'Lesson not found.')}</p></div>;
  const rawModule = getModule(lesson.moduleId);
  const module = rawModule ? locModule(rawModule, lang) : undefined;
  const lv = lessonMastery(lesson, snap);
  const LV = lang === 'en' ? LV_EN : LV_VI;
  const unlocked = isLessonUnlocked(lesson, snap);
  const prev = module?.lessons.find(l => l.index === lesson.index - 1);
  const nextL = module?.lessons.find(l => l.index === lesson.index + 1 && l.hasContent);

  return (
    <div className="lesson-layout">
      <div className="lesson-content">
        <div className="lesson-nav row between">
          <div className="row">
            <Link to={`/module/${lesson.moduleId}`}><button className="ghost small"><Icon name="back" size={13} /> {module?.title}</button></Link>
            <span className="pill accent">{LV[lv]}</span>
          </div>
          <div className="row">
            {prev?.hasContent && <Link to={`/lesson/${prev.id}`}><button className="ghost small"><Icon name="back" size={13} /> {T(lang, 'Bài trước', 'Previous')}</button></Link>}
            {nextL && <Link to={`/lesson/${nextL.id}`}><button className="ghost small">{T(lang, 'Bài sau', 'Next')} <Icon name="next" size={13} /></button></Link>}
          </div>
        </div>

        <div className="page">
          {!unlocked && (
            <div className="callout warn"><div className="ttl">{T(lang, 'Bài học bị khóa', 'Lesson locked')}</div>
              <div className="small">{T(lang, `Module ${lesson.moduleId.toUpperCase()} chưa mở — bạn vẫn đọc được nhưng quiz không được ghi nhận. Hoàn thành module trước để mở khóa.`, `Module ${lesson.moduleId.toUpperCase()} is locked — you can still read but quiz results won't be recorded. Complete the previous module to unlock.`)}</div></div>
          )}
          <h1>{lesson.title}</h1>
          <div className="meta">
            <span className="it"><Icon name="clock" size={12} />~{lesson.minutes} {T(lang, 'phút', 'min')}</span>
            <span className="it">{lesson.quiz.length} {T(lang, 'câu check', 'check questions')}</span>
            <span className="it">{lesson.labIds.length} {T(lang, 'lab liên quan', 'linked labs')}</span>
          </div>

          <div className="card" style={{ marginTop: 14 }}>
            <div className="lbl" style={{ marginBottom: 8 }}>{T(lang, 'Mục tiêu — sau bài này bạn sẽ:', 'Objectives — after this lesson you will:')}</div>
            {lesson.objectives.map((o, i) => <div key={i} className="objective-chip"><Icon name="target" size={13} /><span>{o}</span></div>)}
          </div>

          {lesson.sections.map((s, i) => (
            <section key={i} className="lesson-sec">
              {s.heading && <h2>{s.heading}</h2>}
              {s.type === 'text' && s.body && <Md text={s.body} />}
              {s.type === 'callout' && (
                <div className={`callout ${s.calloutKind === 'err' ? 'err' : s.calloutKind === 'warn' ? 'warn' : s.calloutKind === 'ok' ? 'ok' : ''}`}>
                  {s.body && <Md text={s.body} />}
                </div>
              )}
              {s.type === 'code' && s.code && (
                <>
                  {s.body && <p className="muted small">{s.body}</p>}
                  <pre><code>{s.code.source}</code></pre>
                </>
              )}
              {s.type === 'mermaid' && s.mermaid && (
                <>
                  {s.body && <p className="muted small">{s.body}</p>}
                  <MermaidBlock source={s.mermaid} />
                </>
              )}
              {s.type === 'diagram' && s.diagramId && diagrams[s.diagramId] && (
                <>
                  {s.body && <p className="muted small">{s.body}</p>}
                  <DiagramExplorer spec={diagrams[s.diagramId]} />
                </>
              )}
              {s.type === 'table' && s.table && (
                <table className="tbl">
                  <thead><tr>{s.table.header.map((h, j) => <th key={j}>{h}</th>)}</tr></thead>
                  <tbody>{s.table.rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody>
                </table>
              )}
            </section>
          ))}

          <h2>{T(lang, 'Liên hệ với dự án Agent Harness', 'Connection to the Agent Harness project')}</h2>
          <div className="callout ok"><Md text={lesson.projectConnection} /></div>

          {lesson.labIds.length > 0 && (
            <>
              <h2>{T(lang, 'Thực hành', 'Practice')}</h2>
              <div className="grid c2">
                {lesson.labIds.map(id => {
                  const rawLab = getLab(id);
                  if (!rawLab) return null;
                  const lab = locLab(rawLab, lang);
                  const done = snap.labs[id]?.completed;
                  return (
                    <div key={id} className="card">
                      <div className="row between">
                        <strong className="small">{lab.title}</strong>
                        {done && <span className="pill ok"><Icon name="check" size={11} /> {snap.labs[id].score}đ</span>}
                      </div>
                      <p className="small muted">{lab.brief.slice(0, 100)}…</p>
                      <Link to={`/lab/${id}`}><button className={done ? 'ghost' : 'primary'}>{done ? T(lang, 'Làm lại', 'Redo') : T(lang, 'Vào lab', 'Open lab')}</button></Link>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <h2>Knowledge check</h2>
          <p className="small muted">{T(lang, 'Trả lời bằng lời của bạn — câu sai sẽ hiện feedback về misconception, không chỉ "sai".', 'Answer in your own words — wrong answers show misconception feedback, not just "wrong".')}</p>
          <Quiz lesson={lesson} canRecord={unlocked} />
        </div>
      </div>
      <TutorPanel ctx={{ page: 'lesson', lessonId: lesson.id }} />
    </div>
  );
}
