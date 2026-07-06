import { useEffect, useRef, useState } from 'react'
import { ArrowDown, Send } from 'lucide-react'
import { sendDocMessage } from '../../api'

export default function ChatTab({ docId, initialHistory = [], onHistoryChange }) {
  const [messages, setMessages] = useState(initialHistory)
  const [answerMode, setAnswerMode] = useState('document') // 'document' | 'document_internet'
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [showScrollBtn, setShowScrollBtn] = useState(false)

  const scrollRef = useRef(null)
  const textareaRef = useRef(null)

  // Reset local thread when switching documents
  useEffect(() => {
    setMessages(initialHistory)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docId])

  const scrollToBottom = () => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, sending])

  const handleScroll = () => {
    const el = scrollRef.current
    if (!el) return
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40
    setShowScrollBtn(!atBottom)
  }

  const handleSend = async () => {
    const text = input.trim()
    if (!text || sending) return
    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
    setMessages((prev) => [...prev, { role: 'user', content: text }])
    setSending(true)
    try {
      const res = await sendDocMessage(docId, text, answerMode)
      const updatedHistory = res.data?.chatHistory || []
      setMessages(updatedHistory)
      onHistoryChange?.(updatedHistory)
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Something went wrong answering that. Try again.' },
      ])
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const autoResize = (e) => {
    setInput(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Answer source toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Answer source</span>
        <div style={{ display: 'inline-flex', border: '1px solid var(--border)', borderRadius: 2, overflow: 'hidden' }}>
          {[
            { key: 'document', label: 'Document' },
            { key: 'document_internet', label: 'Document + internet' },
          ].map((m) => (
            <button
              key={m.key}
              onClick={() => setAnswerMode(m.key)}
              style={{
                padding: '6px 14px',
                fontSize: 13,
                fontWeight: 600,
                border: 'none',
                background: answerMode === m.key ? 'var(--active)' : 'transparent',
                color: answerMode === m.key ? 'var(--bg-page)' : 'var(--text-secondary)',
              }}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        style={{
          flex: 1,
          overflowY: 'auto',
          position: 'relative',
          border: '1px solid var(--border)',
          borderRadius: 3,
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          minHeight: 320,
        }}
      >
        {messages.length === 0 && (
          <div style={{ margin: 'auto', color: 'var(--text-muted)', fontSize: 14 }}>
            Ask a question about this document
          </div>
        )}
        {messages.map((m, i) => {
          const isUser = m.role === 'user'
          return (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start' }}>
              {!isUser && (
                <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 4 }}>
                  RANKUP AI
                </span>
              )}
              <div
                style={{
                  maxWidth: '75%',
                  padding: '10px 14px',
                  fontSize: 14,
                  lineHeight: 1.5,
                  background: isUser ? 'var(--active)' : 'var(--bg-sidebar)',
                  color: isUser ? 'var(--bg-page)' : 'var(--text-primary)',
                  borderRadius: isUser ? '8px 8px 2px 8px' : '8px 8px 8px 2px',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {m.content}
              </div>
            </div>
          )
        })}
        {sending && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 4 }}>
              RANKUP AI
            </span>
            <div
              style={{
                padding: '10px 14px',
                fontSize: 14,
                background: 'var(--bg-sidebar)',
                color: 'var(--text-muted)',
                borderRadius: '8px 8px 8px 2px',
              }}
            >
              Thinking…
            </div>
          </div>
        )}

        {showScrollBtn && (
          <button
            onClick={scrollToBottom}
            style={{
              position: 'sticky',
              bottom: 8,
              left: '100%',
              marginLeft: 'auto',
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: 'var(--active)',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
            }}
          >
            <ArrowDown size={16} color="var(--bg-page)" />
          </button>
        )}
      </div>

      {/* Input row */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', marginTop: 14 }}>
        <textarea
          ref={textareaRef}
          value={input}
          onChange={autoResize}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question…"
          rows={1}
          style={{
            flex: 1,
            resize: 'none',
            border: 'none',
            borderBottom: '1px solid var(--border)',
            background: 'transparent',
            padding: '10px 2px',
            fontSize: 14,
            fontFamily: 'inherit',
            color: 'var(--text-primary)',
            outline: 'none',
            maxHeight: 160,
          }}
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || sending}
          className="btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 16px' }}
        >
          <Send size={14} />
          Send
        </button>
      </div>
    </div>
  )
}
