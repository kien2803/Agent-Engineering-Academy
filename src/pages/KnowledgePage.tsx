import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProgress, progressSnapshot } from '../store/useProgress';
import { useLang } from '../store/useLang';
import { locLesson } from '../engine/i18n';
import { allLessons } from '../engine/curriculum';

// Knowledge Center: concepts unlocked by learning, mistakes recorded from
// wrong quiz answers, personal notes. Searchable/filterable.

export function KnowledgePage() {
  const snap = useProgress(progressSnapshot);
  const lang = useLang(s => s.lang);
  const mistakes = useProgress(s => s.mistakes);
  const notes = useProgress(s => s.notes);
  const addNote = useProgress(s => s.addNote);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<'concepts' | 'mistakes' | 'notes'>('concepts');
  const [draft, setDraft] = useState('');

  const learnedConcepts = useMemo(() => {
    const out: { term: string; definition: string; lessonId: string }[] = [];
    for (const l of allLessons()) {
      const visited = snap.lessons[l.id]?.visited;
      if (!visited) continue;
      for (const c of locLesson(l, lang).concepts) out.push({ ...c, lessonId: l.id });
    }
    return out;
  }, [snap, lang]);

  const filt = (s: string) => s.toLowerCase().includes(q.toLowerCase());
  const concepts = learnedConcepts.filter(c => filt(c.term) || filt(c.definition));
  const gaps = allLessons().filter(l => l.hasContent && snap.lessons[l.id]?.visited && (snap.lessons[l.id]?.quizBest ?? 0) < 0.7);

  return (
    <div className="page">
      <h1>Knowledge Center</h1>
      <p className="muted">Khái niệm đã học, lỗi sai đã mắc, ghi chú cá nhân. Chỉ hiện thứ bạn đã thực sự đi qua.</p>

      <div className="row" style={{ marginTop: 12 }}>
        <input type="text" placeholder="Tìm kiếm…" value={q} onChange={e => setQ(e.target.value)} style={{ maxWidth: 320 }} />
        <div className="row">
          {(['concepts', 'mistakes', 'notes'] as const).map(t => (
            <button key={t} className={tab === t ? 'primary' : 'ghost'} onClick={() => setTab(t)}>
              {t === 'concepts' ? `Concepts (${learnedConcepts.length})` : t === 'mistakes' ? `Mistakes (${mistakes.length})` : `Notes (${notes.length})`}
            </button>
          ))}
        </div>
      </div>

      {tab === 'concepts' && (
        <div style={{ marginTop: 14 }}>
          {concepts.length === 0 && <p className="muted">Chưa có concept nào — mở một bài học để bắt đầu tích lũy.</p>}
          {concepts.map((c, i) => (
            <div key={i} className="card" style={{ marginBottom: 8 }}>
              <div className="row between">
                <strong>{c.term}</strong>
                <Link to={`/lesson/${c.lessonId}`} className="dim small">{c.lessonId}</Link>
              </div>
              <p className="small muted" style={{ marginTop: 4 }}>{c.definition}</p>
            </div>
          ))}
          {gaps.length > 0 && (
            <>
              <h3 style={{ marginTop: 20 }}>Knowledge gaps (quiz chưa đạt)</h3>
              {gaps.map(l => (
                <div key={l.id} className="card" style={{ marginBottom: 8 }}>
                  <Link to={`/lesson/${l.id}`}><strong className="small">{locLesson(l, lang).title}</strong></Link>
                  <span className="pill warn" style={{ marginLeft: 8 }}>quiz {Math.round((snap.lessons[l.id]?.quizBest ?? 0) * 100)}%</span>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {tab === 'mistakes' && (
        <div style={{ marginTop: 14 }}>
          {mistakes.length === 0 && <p className="muted">Chưa có mistake nào được ghi — tốt, hoặc chưa làm quiz.</p>}
          {mistakes.map((m, i) => (
            <div key={i} className="card" style={{ marginBottom: 8 }}>
              <div className="small"><strong>Câu hỏi:</strong> {m.prompt}</div>
              <div className="small muted" style={{ marginTop: 4 }}><strong>Misconception:</strong> {m.feedback}</div>
              <div className="dim small" style={{ marginTop: 4 }}>{new Date(m.at).toLocaleString()}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'notes' && (
        <div style={{ marginTop: 14 }}>
          <div className="card" style={{ marginBottom: 12 }}>
            <textarea rows={3} placeholder="Ghi chú của bạn…" value={draft} onChange={e => setDraft(e.target.value)} />
            <button className="primary" style={{ marginTop: 8 }} disabled={!draft.trim()}
              onClick={() => { addNote(draft.trim()); setDraft(''); }}>Lưu note</button>
          </div>
          {notes.map(n => (
            <div key={n.id} className="card" style={{ marginBottom: 8 }}>
              <p className="small">{n.text}</p>
              <div className="dim small">{new Date(n.at).toLocaleString()}{n.lessonId && <> — <Link to={`/lesson/${n.lessonId}`}>{n.lessonId}</Link></>}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
