import { useRef, useState } from 'react';
import { getTutor, type TutorContext } from '../engine/tutor';
import { Md } from './Md';

interface Msg { role: 'user' | 'tutor'; text: string }

// Side-panel tutor. Demo provider is honest about being rule-based.
export function TutorPanel({ ctx }: { ctx: TutorContext }) {
  const tutor = getTutor();
  const [msgs, setMsgs] = useState<Msg[]>([{
    role: 'tutor',
    text: 'Tôi là tutor của bạn. Hỏi về khái niệm trong bài, xin gợi ý khi kẹt ("gợi ý"), hoặc nhờ phân tích lỗi ("debug"). Tôi sẽ không đưa đáp án thẳng — tôi gợi ý theo tầng.',
  }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    setInput('');
    setMsgs(m => [...m, { role: 'user', text }]);
    setBusy(true);
    const reply = await tutor.respond(text, ctx);
    setMsgs(m => [...m, { role: 'tutor', text: reply.text }]);
    setBusy(false);
    setTimeout(() => boxRef.current?.scrollTo({ top: 1e6, behavior: 'smooth' }), 50);
  }

  return (
    <aside className="tutor-panel">
      <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)' }}>
        <div className="row between">
          <strong>AI Tutor</strong>
          {tutor.isDemo && <span className="pill warn">Demo mode</span>}
        </div>
        <div className="dim small">{tutor.name} — câu trả lời theo quy tắc, không phải model thật.</div>
      </div>
      <div className="tutor-msgs" ref={boxRef}>
        {msgs.map((m, i) => (
          <div key={i} className={`tmsg ${m.role}`}><Md text={m.text} /></div>
        ))}
        {busy && <div className="tmsg tutor dim">đang soạn…</div>}
      </div>
      <div className="tutor-input">
        <input type="text" placeholder="Hỏi về bài học…" value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()} />
        <button className="primary" onClick={send} disabled={busy}>Gửi</button>
      </div>
    </aside>
  );
}
