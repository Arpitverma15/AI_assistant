import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { getSummary } from '../../api'

export default function SummaryTab({ docId }) {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [regenerating, setRegenerating] = useState(false)

  useEffect(() => {
    setLoading(true)
    getSummary(docId)
      .then((res) => setSummary(res.data?.summary || null))
      .catch(() => setSummary(null))
      .finally(() => setLoading(false))
  }, [docId])

  const handleRegenerate = async () => {
    setRegenerating(true)
    try {
      const res = await getSummary(docId, true)
      setSummary(res.data?.summary || null)
    } catch {
      // no-op
    } finally {
      setRegenerating(false)
    }
  }

  const busy = loading || regenerating

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginBottom: 20 }}>
        <button
          className="btn-secondary"
          onClick={handleRegenerate}
          disabled={busy}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <RefreshCw size={14} />
          {regenerating ? 'Regenerating…' : 'Regenerate'}
        </button>
      </div>

      <div style={{ border: '1px solid var(--border)', borderRadius: 3, padding: 28, minHeight: 240 }}>
        {busy && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                style={{
                  height: 14,
                  width: i === 4 ? '60%' : '100%',
                  background: 'var(--row-divider)',
                  borderRadius: 2,
                }}
              />
            ))}
          </div>
        )}

        {!busy && summary?.generated && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            <div>
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', fontWeight: 700, marginBottom: 10 }}>
                Quick summary
              </div>
              <p className="font-serif" style={{ fontSize: 16, lineHeight: 1.85, whiteSpace: 'pre-wrap' }}>
                {summary.quick}
              </p>
            </div>
            <div>
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', fontWeight: 700, marginBottom: 10 }}>
                Detailed summary
              </div>
              <p className="font-serif" style={{ fontSize: 16, lineHeight: 1.85, whiteSpace: 'pre-wrap' }}>
                {summary.detailed}
              </p>
            </div>
          </div>
        )}

        {!busy && !summary?.generated && (
          <div style={{ color: 'var(--text-muted)', fontSize: 14, textAlign: 'center', padding: '40px 0' }}>
            No summary yet.
          </div>
        )}
      </div>
    </div>
  )
}
