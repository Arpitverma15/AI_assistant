import { useEffect, useState } from 'react'
import { checkHealth } from '../../api'

export default function StatusBadge() {
  const [status, setStatus] = useState('checking') // 'checking' | 'connected' | 'offline'

  useEffect(() => {
    let cancelled = false

    const poll = async () => {
      try {
        const res = await checkHealth()
        if (!cancelled) {
          setStatus(res.data?.status === 'ok' ? 'connected' : 'offline')
        }
      } catch {
        if (!cancelled) setStatus('offline')
      }
    }

    poll()
    const interval = setInterval(poll, 30000)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [])

  const config = {
    checking: { label: 'Checking…', dot: '#8A8480', border: '#DDD9D3', bg: 'transparent' },
    connected: { label: 'Connected', dot: '#5C9E6A', border: '#5C9E6A', bg: '#F1F7F2' },
    offline: { label: 'Offline', dot: '#B3413B', border: '#B3413B', bg: '#FBEAE8' },
  }[status]

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '5px 12px',
        border: `1px solid ${config.border}`,
        background: config.bg,
        borderRadius: 2,
        fontSize: 12,
        fontWeight: 600,
        color: 'var(--text-primary)',
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: config.dot,
          display: 'inline-block',
        }}
      />
      {config.label}
    </div>
  )
}
