import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileText, Clock } from 'lucide-react'
import PageShell from '../components/shared/PageShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getDashboard } from '../api'

const STAT_LABELS = [
  { key: 'totalDocuments', label: 'Documents' },
  { key: 'totalFlashcards', label: 'Flashcards' },
  { key: 'totalQuizzes', label: 'Quiz attempts' },
  { key: 'learningStreak', label: 'Day streak' },
]

const ACTIVITY_LABELS = {
  accessed_document: 'Opened document',
  generated_summary: 'Generated summary',
  generated_flashcards: 'Generated flashcards',
  attempted_quiz: 'Attempted quiz',
}

const ACTIVITY_DOT_COLOR = {
  accessed_document: '#5C9E6A',
  generated_summary: '#1C1B1A',
  generated_flashcards: '#1C1B1A',
  attempted_quiz: '#1C1B1A',
}

function formatTimestamp(ts) {
  if (!ts) return ''
  const date = new Date(ts)
  const diffMs = Date.now() - date.getTime()
  const diffMin = Math.round(diffMs / 60000)
  if (diffMin < 1) return 'just now'
  if (diffMin < 60) return `${diffMin} min ago`
  const diffHr = Math.round(diffMin / 60)
  if (diffHr < 24) return `${diffHr} hr ago`
  const diffDay = Math.round(diffHr / 24)
  return `${diffDay}d ago`
}

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDashboard()
      .then((res) => setData(res.data))
      .catch(() => setData({ totalDocuments: 0, totalFlashcards: 0, totalQuizzes: 0, learningStreak: 0, recentActivity: [] }))
      .finally(() => setLoading(false))
  }, [])

  const activity = data?.recentActivity || []

  return (
    <PageShell title="Dashboard" subtitle="Your learning at a glance">
      {/* Hero banner */}
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          background: 'var(--active)',
          color: 'var(--bg-page)',
          borderRadius: 3,
          padding: '36px 40px',
          marginBottom: 28,
        }}
      >
        <div
          className="font-serif"
          style={{
            position: 'absolute',
            top: -10,
            right: 24,
            fontSize: 120,
            fontWeight: 700,
            color: 'rgba(255,255,255,0.06)',
            lineHeight: 1,
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          Rk
        </div>
        <h2 className="font-serif" style={{ fontSize: 30, fontWeight: 700, marginBottom: 10, position: 'relative' }}>
          Welcome back, {user?.name?.split(' ')[0] || user?.name || 'there'}.
        </h2>
        <p style={{ fontSize: 14, opacity: 0.85, maxWidth: 480, marginBottom: 22, position: 'relative' }}>
          Upload PDFs, chat with your documents, generate summaries, flashcards, and quizzes —
          all powered by AI.
        </p>
        <button
          onClick={() => navigate('/documents')}
          style={{
            position: 'relative',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: 'var(--bg-page)',
            color: 'var(--text-primary)',
            border: 'none',
            borderRadius: 2,
            padding: '11px 18px',
            fontSize: 14,
            fontWeight: 600,
            transition: 'background 120ms ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#EDEAE5')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--bg-page)')}
        >
          <FileText size={15} />
          Go to documents
        </button>
      </div>

      {/* Stats grid — single joined border */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${STAT_LABELS.length}, 1fr)`,
          border: '1px solid var(--border)',
          borderRadius: 3,
          marginBottom: 28,
          overflow: 'hidden',
        }}
      >
        {STAT_LABELS.map(({ key, label }, i) => (
          <div
            key={key}
            style={{
              padding: '20px 24px',
              borderLeft: i === 0 ? 'none' : '1px solid var(--border)',
            }}
          >
            <div
              style={{
                fontSize: 10,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--text-muted)',
                fontWeight: 600,
                marginBottom: 8,
              }}
            >
              {label}
            </div>
            <div className="font-serif" style={{ fontSize: 28, fontWeight: 700 }}>
              {loading ? '—' : data?.[key] ?? 0}
            </div>
          </div>
        ))}
      </div>

      {/* Recent activity */}
      <div style={{ border: '1px solid var(--border)', borderRadius: 3 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '14px 20px',
            borderBottom: '1px solid var(--border)',
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.06em',
            color: 'var(--text-secondary)',
          }}
        >
          <Clock size={14} />
          RECENT ACTIVITY
        </div>

        {loading && (
          <div style={{ padding: '24px 20px', color: 'var(--text-muted)', fontSize: 13 }}>
            Loading activity…
          </div>
        )}

        {!loading && activity.length === 0 && (
          <div style={{ padding: '24px 20px', color: 'var(--text-muted)', fontSize: 13 }}>
            Nothing here yet — upload a document to get started.
          </div>
        )}

        {!loading &&
          activity.map((item, i) => (
            <div
              key={item._id || i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '16px 20px',
                borderBottom: i === activity.length - 1 ? 'none' : '1px solid var(--row-divider)',
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  minWidth: 7,
                  borderRadius: '50%',
                  background: ACTIVITY_DOT_COLOR[item.type] || 'var(--text-primary)',
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 500 }}>
                  {ACTIVITY_LABELS[item.type] || item.type}
                  {item.documentName ? ` — ${item.documentName}` : ''}
                </div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                {formatTimestamp(item.createdAt)}
              </div>
              {item.documentId && (
                <button
                  onClick={() => navigate(`/documents/${item.documentId}`)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-primary)',
                    fontSize: 13,
                    fontWeight: 600,
                    textDecoration: 'underline',
                    whiteSpace: 'nowrap',
                  }}
                >
                  View →
                </button>
              )}
            </div>
          ))}
      </div>
    </PageShell>
  )
}
