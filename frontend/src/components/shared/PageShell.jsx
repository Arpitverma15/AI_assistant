import TopBar from './TopBar.jsx'

export default function PageShell({ title, subtitle, showStatus = true, actions, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <TopBar title={title} subtitle={subtitle} showStatus={showStatus} actions={actions} />
      <div style={{ flex: 1, padding: '28px 32px' }}>{children}</div>
    </div>
  )
}
