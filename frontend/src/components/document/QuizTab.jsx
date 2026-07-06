import { useState } from 'react'
import { generateQuiz, submitQuiz } from '../../api'

const DIFFICULTIES = ['easy', 'medium', 'hard']
const SOURCES = [
  { key: 'document', label: 'Document' },
  { key: 'document_internet', label: 'Document + internet' },
]
const TOTAL_OPTIONS = [5, 10, 15, 20]

export default function QuizTab({ docId }) {
  const [stage, setStage] = useState('config') // 'config' | 'quiz' | 'results'
  const [difficulty, setDifficulty] = useState('medium')
  const [sourceMode, setSourceMode] = useState('document')
  const [total, setTotal] = useState(10)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  const [questions, setQuestions] = useState([])
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState([]) // selectedIndex or null, by question order

  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  const handleGenerate = async () => {
    setGenerating(true)
    setError('')
    try {
      const res = await generateQuiz(docId, { difficulty, sourceMode, total })
      const qs = res.data?.quiz?.questions || []
      setQuestions(qs)
      setAnswers(new Array(qs.length).fill(null))
      setCurrent(0)
      setResult(null)
      setStage('quiz')
    } catch (err) {
      setError(err.response?.data?.error || 'Could not generate a quiz.')
    } finally {
      setGenerating(false)
    }
  }

  const selectAnswer = (questionIndex, optionIndex) => {
    setAnswers((prev) => {
      const next = [...prev]
      next[questionIndex] = optionIndex
      return next
    })
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const res = await submitQuiz(docId, answers)
      setResult(res.data)
      setStage('results')
    } catch {
      // no-op
    } finally {
      setSubmitting(false)
    }
  }

  const handleRetake = () => {
    setStage('config')
    setQuestions([])
    setAnswers([])
    setCurrent(0)
    setResult(null)
  }

  if (stage === 'config') {
    return (
      <div style={{ maxWidth: 460 }}>
        <div className="field" style={{ marginBottom: 20 }}>
          <label>Difficulty</label>
          <div style={{ display: 'inline-flex', border: '1px solid var(--border)', borderRadius: 2, overflow: 'hidden', marginTop: 6 }}>
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                style={{
                  padding: '8px 18px',
                  fontSize: 13,
                  fontWeight: 600,
                  textTransform: 'capitalize',
                  border: 'none',
                  background: difficulty === d ? 'var(--active)' : 'transparent',
                  color: difficulty === d ? 'var(--bg-page)' : 'var(--text-secondary)',
                }}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="field" style={{ marginBottom: 20 }}>
          <label>Source</label>
          <div style={{ display: 'inline-flex', border: '1px solid var(--border)', borderRadius: 2, overflow: 'hidden', marginTop: 6 }}>
            {SOURCES.map((s) => (
              <button
                key={s.key}
                onClick={() => setSourceMode(s.key)}
                style={{
                  padding: '8px 18px',
                  fontSize: 13,
                  fontWeight: 600,
                  border: 'none',
                  background: sourceMode === s.key ? 'var(--active)' : 'transparent',
                  color: sourceMode === s.key ? 'var(--bg-page)' : 'var(--text-secondary)',
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field" style={{ marginBottom: 26, maxWidth: 160 }}>
          <label htmlFor="q-total">Question count</label>
          <select
            id="q-total"
            value={total}
            onChange={(e) => setTotal(Number(e.target.value))}
            style={{
              border: 'none',
              borderBottom: '1px solid var(--border)',
              background: 'transparent',
              padding: '10px 2px',
              fontSize: 14,
              color: 'var(--text-primary)',
              outline: 'none',
            }}
          >
            {TOTAL_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n} questions
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 16 }}>{error}</div>
        )}

        <button className="btn-primary" onClick={handleGenerate} disabled={generating}>
          {generating ? 'Generating…' : 'Generate quiz'}
        </button>
      </div>
    )
  }

  if (stage === 'quiz') {
    const q = questions[current]
    const options = q.options || []
    const isLast = current === questions.length - 1

    return (
      <div style={{ maxWidth: 560 }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 10 }}>
          Question {current + 1} of {questions.length}
        </div>
        <p className="font-serif" style={{ fontSize: 16, lineHeight: 1.6, marginBottom: 20 }}>
          {q.question}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 26 }}>
          {options.map((opt, i) => {
            const selected = answers[current] === i
            return (
              <button
                key={i}
                onClick={() => selectAnswer(current, i)}
                className="quiz-option"
                style={{
                  textAlign: 'left',
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: 14,
                  border: '1px solid var(--border)',
                  borderRadius: 2,
                  background: selected ? 'var(--active)' : 'transparent',
                  color: selected ? 'var(--bg-page)' : 'var(--text-primary)',
                }}
              >
                <strong style={{ marginRight: 8 }}>{String.fromCharCode(65 + i)}.</strong>
                {opt}
              </button>
            )
          })}
        </div>
        <style>{`
          .quiz-option:hover { background: var(--hover-bg); }
        `}</style>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            onClick={() => setCurrent((c) => Math.max(0, c - 1))}
            disabled={current === 0}
            style={{ background: 'none', border: 'none', fontSize: 14, color: current === 0 ? 'var(--text-muted)' : 'var(--text-primary)' }}
          >
            ← Prev
          </button>
          {isLast ? (
            <button className="btn-primary" onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Submitting…' : 'Submit'}
            </button>
          ) : (
            <button
              onClick={() => setCurrent((c) => Math.min(questions.length - 1, c + 1))}
              style={{ background: 'none', border: 'none', fontSize: 14, color: 'var(--text-primary)' }}
            >
              Next →
            </button>
          )}
        </div>
      </div>
    )
  }

  // results
  const score = result?.score ?? 0
  const total_ = result?.total ?? questions.length
  const pct = total_ ? Math.round((score / total_) * 100) : 0
  const results = result?.results || []

  return (
    <div style={{ maxWidth: 640 }}>
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <div className="font-serif" style={{ fontSize: 44, fontWeight: 700 }}>
          {score} / {total_}
        </div>
        <span
          style={{
            display: 'inline-block',
            marginTop: 8,
            fontSize: 12,
            fontWeight: 700,
            padding: '5px 12px',
            borderRadius: 2,
            border: `1px solid ${pct >= 60 ? 'var(--success)' : 'var(--danger)'}`,
            color: pct >= 60 ? 'var(--success)' : 'var(--danger)',
          }}
        >
          {pct}%
        </span>
      </div>

      <div style={{ border: '1px solid var(--border)', borderRadius: 3, marginBottom: 24 }}>
        {results.map((r, i) => (
          <div
            key={i}
            style={{
              padding: '14px 18px',
              borderBottom: i === results.length - 1 ? 'none' : '1px solid var(--row-divider)',
            }}
          >
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 6 }}>{r.question}</div>
            <div style={{ fontSize: 13, color: r.correct ? 'var(--success)' : 'var(--danger)' }}>
              Your answer: {r.selected != null && r.selected >= 0 ? r.options[r.selected] : '—'}
            </div>
            {!r.correct && (
              <div style={{ fontSize: 13, color: 'var(--success)' }}>
                Correct answer: {r.options[r.correctIndex]}
              </div>
            )}
          </div>
        ))}
        {results.length === 0 && (
          <div style={{ padding: '16px 18px', color: 'var(--text-muted)', fontSize: 13 }}>
            No detailed breakdown available.
          </div>
        )}
      </div>

      <button className="btn-secondary" onClick={handleRetake}>
        Retake quiz
      </button>
    </div>
  )
}
