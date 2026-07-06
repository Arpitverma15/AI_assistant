import StatusBadge from './StatusBadge.jsx'

export default function TopBar({ title, subtitle, showStatus = true, actions = null }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        padding: '28px 32px',
        borderBottom: '1px solid var(--border)',
        gap: 16,
        flexWrap: 'wrap',
      }}
    >
      <div>
        <h1 style={{ fontSize: 26, fontWeight: 700 }}>{title}</h1>
        {subtitle && (
          <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: 14 }}>
            {subtitle}
          </p>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {actions}
        {showStatus && <StatusBadge />}
      </div>
    </div>
  )
}
