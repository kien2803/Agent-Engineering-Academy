import { Link } from 'react-router-dom';
import { diagrams } from '../engine/diagrams';
import { DiagramExplorer } from '../components/DiagramExplorer';
import { projectComponents, projectMilestones } from '../engine/project';
import { getLesson } from '../engine/curriculum';
import { lessonPassed } from '../engine/progress';
import { useProgress, progressSnapshot } from '../store/useProgress';
import { useLang } from '../store/useLang';
import { locComponent, locProjectMilestone } from '../engine/i18n';
import { Icon } from '../components/Icon';

// Project Workspace: the real Agent Harness. Component status is DERIVED
// from evidence (linked lessons passed) — never hardcoded.

export function ProjectPage() {
  const snap = useProgress(progressSnapshot);
  const lang = useLang(s => s.lang);
  const comps = projectComponents.map(c => locComponent(c, lang));
  const milestones = projectMilestones.map(m => locProjectMilestone(m, lang));

  const compStatus = (id: string) => {
    const c = projectComponents.find(x => x.id === id)!;
    const taught = c.lessonIds.filter(l => getLesson(l)?.hasContent);
    if (taught.length === 0) return 'planned';
    const done = taught.filter(l => lessonPassed(getLesson(l)!, snap)).length;
    return done === taught.length ? 'built' : done > 0 ? 'learning' : 'taught';
  };
  const statusPill = (s: string) =>
    s === 'built' ? <span className="pill ok"><Icon name="check" size={11} /> evidence xong</span>
    : s === 'learning' ? <span className="pill accent">đang học</span>
    : s === 'taught' ? <span className="pill">đã có bài dạy</span>
    : <span className="pill locked">chưa tới</span>;

  return (
    <div className="page wide">
      <h1>Project Workspace — AI Agent Harness</h1>
      <p className="muted">Dự án thật xuyên suốt khóa học. Mọi bài học đóng góp vào một component ở đây. Trạng thái component được suy ra từ bằng chứng học tập, không fake.</p>

      <h2>Architecture map</h2>
      <DiagramExplorer spec={diagrams['harness-arch']} />

      <h2>Components</h2>
      <table className="tbl card" style={{ display: 'block', padding: '4px 8px' }}>
        <thead><tr><th>Component</th><th>Trách nhiệm</th><th>Inputs → Outputs</th><th>Bài dạy</th><th>Trạng thái</th></tr></thead>
        <tbody>
          {comps.map(c => (
            <tr key={c.id}>
              <td><strong>{c.name}</strong></td>
              <td className="small muted">{c.responsibility}</td>
              <td className="small mono">{c.inputs.join(', ') || '—'} → {c.outputs.join(', ') || '—'}</td>
              <td className="small">{c.lessonIds.map(l => getLesson(l)?.hasContent
                ? <Link key={l} to={`/lesson/${l}`} className="pill accent" style={{ marginRight: 4 }}>{l}</Link>
                : <span key={l} className="pill locked" style={{ marginRight: 4 }}>{l}</span>)}</td>
              <td>{statusPill(compStatus(c.id))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Milestones</h2>
      <div className="grid c2">
        {milestones.map(ms => {
          const compNames = ms.componentIds.map(id => comps.find(c => c.id === id)!.name);
          const built = ms.componentIds.every(id => compStatus(id) === 'built');
          return (
            <div key={ms.id} className={`card mod-card ${built ? 'done' : ''}`}>
              <div className="row between">
                <strong className="small">{ms.title}</strong>
                <span className="pill">{ms.moduleId.toUpperCase()}</span>
              </div>
              <p className="small muted">{ms.description}</p>
              <div className="small dim">Components: {compNames.join(', ')}</div>
            </div>
          );
        })}
      </div>

      <h2>Technical decisions</h2>
      <div className="card">
        <p className="small muted">Khi bạn bắt đầu build harness (Module 3+), các quyết định kiến trúc sẽ được ghi ở đây — format ADR: context → options → decision → consequences. Hiện tại chưa có decision nào (đúng sự thật: chưa build).</p>
      </div>
    </div>
  );
}
