import { useEffect, useState } from 'react'
import PageShell from '../components/shared/PageShell.jsx'
import FlashcardsTab from '../components/document/FlashcardsTab.jsx'
import { getDocs } from '../api'

export default function FlashcardsPage() {
  const [docs, setDocs] = useState([])
  const [selectedId, setSelectedId] = useState('')

  useEffect(() => {
    getDocs({ page: 1, limit: 100 })
      .then((res) => setDocs(res.data?.documents || []))
      .catch(() => setDocs([]))
  }, [])

  return (
    <PageShell title="Flashcards" subtitle="Study flashcards generated from your documents">
      <div className="field" style={{ maxWidth: 320, marginBottom: 28 }}>
        <label htmlFor="doc-select">Document</label>
        <select
          id="doc-select"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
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
          <option value="">Select a document</option>
          {docs.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name || 'Untitled document'}
            </option>
          ))}
        </select>
      </div>

      {selectedId ? (
        <FlashcardsTab docId={selectedId} />
      ) : (
        <div style={{ border: '1px solid var(--border)', borderRadius: 3, padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
          Choose a document to view or generate flashcards.
        </div>
      )}
    </PageShell>
  )
}
