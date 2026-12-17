import { useProgress, progressSnapshot } from '../store/useProgress';
import { useLang } from '../store/useLang';
import { curriculum } from '../engine/curriculum';
import { lessonMastery, moduleCompletion, isModuleUnlocked } from '../engine/progress';
import { labsForModule } from '../engine/labs';
import { locModule, locLab } from '../engine/i18n';
import { Icon } from '../components/Icon';

const LEVELS = ['—', 'L1 Recognition', 'L2 Understanding', 'L3 Application', 'L4 Engineering'];
const LEVEL_DESC = [
  'Chưa mở',
  'Nhận biết & giải thích khái niệm',
  'Mô tả được cơ chế hoạt động',
  'Vận dụng vào thực hành (lab)',
  'Phân tích, debug, quyết định kỹ thuật',
];

export function ProgressPage() {
  const snap = useProgress(progressSnapshot);
  const lang = useLang(s => s.lang);
  const resetAll = useProgress(s => s.resetAll);

  return (
    <div className="page">
      <h1>Progress & Mastery</h1>
      <p className="muted">Mastery suy ra từ bằng chứng: mở bài → L1, quiz ≥70% → L2, lab xong → L3, debug/L4 evidence → L4.</p>

      <div className="card" style={{ marginTop: 14 }}>
        <table className="tbl">
          <thead><tr><th>Level</th><th>Nghĩa</th></tr></thead>
          <tbody>{LEVELS.map((l, i) => i > 0 && <tr key={i}><td><strong>{l}</strong></td><td className="small muted">{LEVEL_DESC[i]}</td></tr>)}</tbody>
        </table>
      </div>

      {curriculum.map(rawM => {
        const m = locModule(rawM, lang);
        const unlocked = isModuleUnlocked(m, snap);
        const done = moduleCompletion(m, snap);
        const authored = m.lessons.filter(l => l.hasContent);
        return (
          <div key={m.id} className="card" style={{ marginTop: 12 }}>
            <div className="row between">
              <strong>Module {m.index} — {m.title}</strong>
              <span className={`pill ${done === 1 ? 'ok' : unlocked ? 'accent' : 'locked'}`}>
                {unlocked ? `${Math.round(done * 100)}%` : <Icon name="lock" size={11} />}
              </span>
            </div>
            <div className="bar" style={{ margin: '10px 0' }}><i style={{ width: `${done * 100}%` }} /></div>
            {authored.length > 0 ? (
              <table className="tbl">
                <thead><tr><th>Lesson</th><th>Quiz best</th><th>Labs</th><th>Mastery</th></tr></thead>
                <tbody>
                  {authored.map(l => {
                    const lv = lessonMastery(l, snap);
                    const lp = snap.lessons[l.id];
                    const labTxt = l.labIds.length === 0 ? '—'
                      : l.labIds.map(id => snap.labs[id]?.completed ? 'xong' : 'chưa').join(', ');
                    return (
                      <tr key={l.id}>
                        <td className="small">{l.title}</td>
                        <td className="small">{lp?.visited ? `${Math.round(lp.quizBest * 100)}%` : 'chưa mở'}</td>
                        <td className="small">{labTxt}</td>
                        <td><span className={`pill ${lv >= 3 ? 'ok' : lv >= 1 ? 'accent' : ''}`}>{LEVELS[lv]}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : <p className="small dim">Nội dung chưa được viết.</p>}
            {labsForModule(m.id).length > 0 && (
              <div className="small dim">Labs: {labsForModule(m.id).map(l => `${locLab(l, lang).title} — ${snap.labs[l.id]?.completed ? 'xong' : 'chưa'}`).join('; ')}</div>
            )}
          </div>
        );
      })}

      <div className="card" style={{ marginTop: 16 }}>
        <div className="row between">
          <div>
            <strong>Reset toàn bộ tiến độ</strong>
            <div className="small muted">Xóa localStorage — dùng khi muốn học lại từ đầu.</div>
          </div>
          <button className="ghost" onClick={() => { if (confirm('Xóa toàn bộ tiến độ?')) resetAll(); }}>Reset</button>
        </div>
      </div>
    </div>
  );
}
