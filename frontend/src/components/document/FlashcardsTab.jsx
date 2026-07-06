import { useEffect, useState } from 'react'
import { Download, Plus } from 'lucide-react'
import { getFlashcards, generateFlashcards, exportFlashcards } from '../../api'

export default function FlashcardsTab({ docId }) {
  const [cards, setCards] = useState([])
  const [max, setMax] = useState(30)
  const [loading, setLoading] = useState(true)
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    getFlashcards(docId)
      .then((res) => {
        setCards(res.data?.flashcards || [])
        setMax(res.data?.max ?? 30)
      })
      .catch(() => setCards([]))
      .finally(() => setLoading(false))
  }, [docId])

  const maxReached = cards.length >= max

  const handleGenerate = async () => {
    setGenerating(true)
    setError('')
    try {
      const res = await generateFlashcards(docId)
      setCards(res.data?.flashcards || [])
    } catch (err) {
      setError(err.response?.data?.error || 'Could not generate flashcards.')
    } finally {
      setGenerating(false)
    }
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const res = await exportFlashcards(docId)
      const url = URL.createObjectURL(res.data)
      const a = document.createElement('a')
      a.href = url
      a.download = 'flashcards.pdf'
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch {
      // no-op
    } finally {
      setExporting(false)
    }
  }

  const current = cards[index]

  const goPrev = () => {
    setFlipped(false)
    setIndex((i) => Math.max(0, i - 1))
  }
  const goNext = () => {
    setFlipped(false)
    setIndex((i) => Math.min(cards.length - 1, i + 1))
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <span
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: 'var(--text-muted)',
            border: '1px solid var(--border)',
            borderRadius: 2,
            padding: '5px 10px',
          }}
        >
          {cards.length} / {max} flashcards
        </span>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="btn-primary"
            onClick={handleGenerate}
            disabled={generating || maxReached}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            title={maxReached ? `Maximum of ${max} flashcards reached` : 'Add 5 more flashcards'}
          >
            <Plus size={14} />
            {generating ? 'Generating…' : maxReached ? 'Max reached' : 'Generate 5 more'}
          </button>
          <button
            className="btn-secondary"
            onClick={handleExport}
            disabled={exporting || cards.length === 0}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <Download size={14} />
            Export PDF
          </button>
        </div>
      </div>

      {error && (
        <div
          style={{
            marginBottom: 16,
            background: 'var(--danger-bg)',
            color: 'var(--danger)',
            border: '1px solid var(--danger)',
            borderRadius: 2,
            padding: '9px 12px',
            fontSize: 13,
          }}
        >
          {error}
        </div>
      )}

      {loading && <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading flashcards…</div>}

      {!loading && cards.length === 0 && (
        <div style={{ border: '1px solid var(--border)', borderRadius: 3, padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
          No flashcards yet. Generate a set to start studying.
        </div>
      )}

      {!loading && cards.length > 0 && current && (
        <div>
          <div
            onClick={() => setFlipped((f) => !f)}
            style={{
              perspective: 1200,
              maxWidth: 480,
              margin: '0 auto 18px',
              height: 260,
              cursor: 'pointer',
            }}
          >
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                transition: 'transform 500ms',
                transformStyle: 'preserve-3d',
                transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backfaceVisibility: 'hidden',
                  border: '1px solid var(--border)',
                  borderRadius: 3,
                  background: 'var(--bg-page)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 28,
                  textAlign: 'center',
                }}
              >
                <p className="font-serif" style={{ fontSize: 20, lineHeight: 1.5 }}>
                  {current.question}
                </p>
              </div>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                  border: '1px solid var(--border)',
                  borderRadius: 3,
                  background: 'var(--bg-sidebar)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 28,
                  textAlign: 'center',
                }}
              >
                <p className="font-serif" style={{ fontSize: 17, lineHeight: 1.5 }}>
                  {current.answer}
                </p>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, fontSize: 14 }}>
            <button
              onClick={goPrev}
              disabled={index === 0}
              style={{ background: 'none', border: 'none', color: index === 0 ? 'var(--text-muted)' : 'var(--text-primary)' }}
              className="link-btn"
            >
              ← Prev
            </button>
            <span style={{ color: 'var(--text-muted)' }}>
              {index + 1} / {cards.length}
            </span>
            <button
              onClick={goNext}
              disabled={index === cards.length - 1}
              style={{
                background: 'none',
                border: 'none',
                color: index === cards.length - 1 ? 'var(--text-muted)' : 'var(--text-primary)',
              }}
              className="link-btn"
            >
              Next →
            </button>
          </div>
          <style>{`.link-btn:not(:disabled):hover { text-decoration: underline; }`}</style>
        </div>
      )}
    </div>
  )
}
