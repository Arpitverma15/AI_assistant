import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getDoc, renameDoc } from '../api'
import ChatTab from '../components/document/ChatTab.jsx'
import SummaryTab from '../components/document/SummaryTab.jsx'
import FlashcardsTab from '../components/document/FlashcardsTab.jsx'
import QuizTab from '../components/document/QuizTab.jsx'

const TABS = [
  { key: 'chat', label: 'Chat' },
  { key: 'summary', label: 'Summary' },
  { key: 'flashcards', label: 'Flashcards' },
  { key: 'quizzes', label: 'Quizzes' },
]

export default function DocumentWorkspacePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [doc, setDoc] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('chat')
  const [renaming, setRenaming] = useState(false)
  const [titleInput, setTitleInput] = useState('')

  useEffect(() => {
    setLoading(true)
    getDoc(id)
      .then((res) => {
        const d = res.data?.document
        setDoc(d)
        setTitleInput(d?.name || '')
      })
      .catch(() => setDoc(null))
      .finally(() => setLoading(false))
  }, [id])

  const commitRename = async () => {
    setRenaming(false)
    const trimmed = titleInput.trim()
    if (!trimmed || trimmed === doc?.name) return
    try {
      await renameDoc(id, trimmed)
      setDoc((prev) => ({ ...prev, name: trimmed }))
    } catch {
      setTitleInput(doc?.name || '')
    }
  }

  return (
    <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <button
        onClick={() => navigate('/documents')}
        className="back-link"
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--text-muted)',
          fontSize: 13,
          alignSelf: 'flex-start',
          marginBottom: 18,
          padding: 0,
        }}
      >
        &lt; Back to documents
      </button>
      <style>{`.back-link:hover { text-decoration: underline; color: var(--text-primary); }`}</style>

      {loading && <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading document…</div>}

      {!loading && !doc && (
        <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>Document not found.</div>
      )}

      {!loading && doc && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4, flexWrap: 'wrap' }}>
            {renaming ? (
              <input
                autoFocus
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                onBlur={commitRename}
                onKeyDown={(e) => e.key === 'Enter' && commitRename()}
                className="font-serif"
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  border: 'none',
                  borderBottom: '1px solid var(--text-primary)',
                  background: 'transparent',
                  outline: 'none',
                  padding: '2px 0',
                  minWidth: 240,
                }}
              />
            ) : (
              <h1 className="font-serif" style={{ fontSize: 28, fontWeight: 700 }}>
                {doc.name || 'Untitled document'}
              </h1>
            )}
            {!renaming && (
              <span
                onClick={() => setRenaming(true)}
                style={{ fontSize: 13, fontStyle: 'italic', color: 'var(--text-muted)', cursor: 'pointer', textDecoration: 'underline' }}
              >
                rename
              </span>
            )}
          </div>

          {/* Tab bar */}
          <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid var(--border)', marginTop: 20, marginBottom: 24 }}>
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '10px 2px',
                  fontSize: 14,
                  fontWeight: activeTab === t.key ? 700 : 400,
                  color: activeTab === t.key ? 'var(--text-primary)' : 'var(--text-secondary)',
                  borderBottom: activeTab === t.key ? '2px solid var(--text-primary)' : '2px solid transparent',
                  marginBottom: -1,
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div style={{ flex: 1 }}>
            {activeTab === 'chat' && (
              <ChatTab
                docId={id}
                initialHistory={doc.chatHistory || []}
                onHistoryChange={(chatHistory) => setDoc((prev) => ({ ...prev, chatHistory }))}
              />
            )}
            {activeTab === 'summary' && <SummaryTab docId={id} />}
            {activeTab === 'flashcards' && <FlashcardsTab docId={id} />}
            {activeTab === 'quizzes' && <QuizTab docId={id} />}
          </div>
        </>
      )}
    </div>
  )
}
