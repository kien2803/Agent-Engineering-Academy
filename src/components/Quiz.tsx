import { useState } from 'react';
import type { Lesson, QuizQuestion } from '../engine/types';
import { isCorrect, scoreQuiz, type Answer } from '../engine/quiz';
import { useProgress } from '../store/useProgress';
import { useLang } from '../store/useLang';
import { T } from '../engine/i18n';
import { Icon } from './Icon';

// Interactive knowledge check: mcq / truefalse / order (arrange steps).
// Wrong answers surface misconception feedback and are recorded as mistakes.

export function Quiz({ lesson, canRecord = true }: { lesson: Lesson; canRecord?: boolean }) {
  const record = useProgress(s => s.recordQuizResult);
  const lang = useLang(s => s.lang);
  const t = (vi: string, en: string) => T(lang, vi, en);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [orderState, setOrderState] = useState<Record<string, number[]>>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof scoreQuiz> | null>(null);

  const questions = lesson.quiz;
  const allAnswered = questions.every(q => q.kind === 'order'
    ? (orderState[q.id]?.length ?? 0) === (q.options?.length ?? 0)
    : q.id in answers);

  function clickOrderItem(q: QuizQuestion, idx: number) {
    if (submitted) return;
    const cur = orderState[q.id] ?? [];
    if (cur.includes(idx)) return;
    const next = [...cur, idx];
    setOrderState(s => ({ ...s, [q.id]: next }));
    setAnswers(s => ({ ...s, [q.id]: next }));
  }
  function resetOrder(q: QuizQuestion) {
    if (submitted) return;
    setOrderState(s => ({ ...s, [q.id]: [] }));
    setAnswers(s => { const c = { ...s }; delete c[q.id]; return c; });
  }

  function submit() {
    const res = scoreQuiz(questions, answers);
    setResult(res);
    setSubmitted(true);
    const detail: Record<string, { correct: boolean; prompt: string; feedback?: string }> = {};
    for (const q of questions) {
      const ok = isCorrect(q, answers[q.id]);
      detail[q.id] = { correct: ok, prompt: q.prompt, feedback: ok ? undefined : (q.misconception ?? q.explanation) };
    }
    if (canRecord) record(lesson.id, res.fraction, detail);
  }

  function retry() {
    setAnswers({}); setOrderState({}); setSubmitted(false); setResult(null);
  }

  return (
    <div>
      {questions.map((q, qi) => {
        const userAns = answers[q.id];
        const correct = submitted && userAns !== undefined && isCorrect(q, userAns);
        return (
          <div key={q.id} className="card" style={{ marginBottom: 12 }}>
            <div className="row" style={{ marginBottom: 8 }}>
              <span className="step-badge">{qi + 1}</span>
              <div>
                <div style={{ fontWeight: 600 }}>{q.prompt}</div>
                <div className="dim small">{t('Mức', 'Level')} L{q.level} — {q.kind === 'order' ? t('sắp xếp thứ tự (click theo thứ tự đúng)', 'arrange in order (click in the correct sequence)') : q.kind === 'truefalse' ? t('đúng/sai', 'true/false') : t('chọn 1', 'pick one')}</div>
              </div>
            </div>

            {q.kind === 'order' ? (
              <div>
                <div className="row wrap" style={{ marginBottom: 8 }}>
                  {(orderState[q.id] ?? []).map((optIdx, pos) => (
                    <span key={pos} className="pill accent">{pos + 1}. {q.options![optIdx]}</span>
                  ))}
                </div>
                {q.options!.map((opt, idx) => {
                  const used = (orderState[q.id] ?? []).includes(idx);
                  return (
                    <button key={idx} className="opt" disabled={used || submitted}
                      onClick={() => clickOrderItem(q, idx)}>
                      {opt} {used && <Icon name="check" size={12} style={{ float: 'right' }} />}
                    </button>
                  );
                })}
                {!submitted && <button className="ghost small" onClick={() => resetOrder(q)}><Icon name="reset" size={12} /> {t('đặt lại', 'reset')}</button>}
              </div>
            ) : (
              (q.options ?? ['Đúng', 'Sai']).map((opt, idx) => {
                const val: Answer = q.kind === 'truefalse' ? idx === 0 : idx;
                const selected = userAns === val;
                const cls = submitted
                  ? (q.kind === 'truefalse' ? (val === q.answer) : (idx === q.answer)) ? 'opt correct'
                    : selected ? 'opt wrong' : 'opt'
                  : selected ? 'opt sel' : 'opt';
                return (
                  <button key={idx} className={cls} disabled={submitted}
                    onClick={() => setAnswers(s => ({ ...s, [q.id]: val }))}>
                    {q.kind === 'truefalse' ? (idx === 0 ? t('Đúng', 'True') : t('Sai', 'False')) : opt}
                  </button>
                );
              })
            )}

            {submitted && (
              <div className={`callout ${correct ? 'ok' : 'err'}`} style={{ marginTop: 10 }}>
                <div className="ttl">{correct ? <><Icon name="check" size={13} /> {t('Chính xác', 'Correct')}</> : <><Icon name="warn" size={13} /> {t('Chưa đúng', 'Not correct')}</>}</div>
                <div className="small">{correct ? q.explanation : (q.misconception ?? q.explanation)}</div>
              </div>
            )}
          </div>
        );
      })}

      {!submitted ? (
        <button className="primary" disabled={!allAnswered} onClick={submit}>
          {t('Nộp bài', 'Submit')} {allAnswered ? '' : `(${t('còn', 'left')} ${questions.length - Object.keys(answers).length})`}
        </button>
      ) : (
        <div className="card row between" style={{ borderColor: result?.passed ? 'var(--ok)' : 'var(--warn)' }}>
          <div>
            <strong>{t('Kết quả', 'Result')}: {result?.correct}/{result?.total} ({Math.round((result?.fraction ?? 0) * 100)}%)</strong>
            <div className="small muted">{result?.passed
              ? t('Đạt — bài học được ghi nhận.', 'Passed — lesson recorded.')
              : t('Cần ≥70% để pass. Đọc feedback rồi thử lại.', 'Need ≥70% to pass. Read the feedback and retry.')}</div>
          </div>
          <button onClick={retry}>{t('Làm lại', 'Retry')}</button>
        </div>
      )}
    </div>
  );
}
