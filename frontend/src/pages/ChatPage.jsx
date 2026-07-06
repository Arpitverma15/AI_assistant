import { MessageCircle } from 'lucide-react'
import PageShell from '../components/shared/PageShell.jsx'

export default function ChatPage() {
  return (
    <PageShell title="AI Chat" subtitle="Your intelligent study assistant">
      <div
        style={{
          border: '1px solid var(--border)',
          borderRadius: 3,
          padding: '56px 24px',
          textAlign: 'center',
          color: 'var(--text-muted)',
        }}
      >
        <MessageCircle size={28} style={{ marginBottom: 14, opacity: 0.6 }} />
        <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>
          General chat isn't available yet
        </div>
        <p style={{ fontSize: 14, maxWidth: 380, margin: '0 auto' }}>
          Open a document and use its Chat tab to ask questions grounded in that PDF.
        </p>
      </div>
    </PageShell>
  )
}
