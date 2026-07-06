import PageShell from '../components/shared/PageShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'

function getInitials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || '?'
  )
}

export default function ProfilePage() {
  const { user } = useAuth()

  return (
    <PageShell title="Profile" subtitle="Your account details">
      <div style={{ maxWidth: 460 }}>
        {/* Avatar section */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, paddingBottom: 28, borderBottom: '1px solid var(--border)', marginBottom: 28 }}>
          <div
            style={{
              width: 80,
              height: 80,
              minWidth: 80,
              borderRadius: '50%',
              background: 'var(--active)',
              color: 'var(--bg-page)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
              fontWeight: 700,
              overflow: 'hidden',
            }}
          >
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user?.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              getInitials(user?.name)
            )}
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{user?.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Photos come from your Google account when you sign in with Google.
            </div>
          </div>
        </div>

        {/* Fields (read-only — there's no backend support for editing yet) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingBottom: 28, borderBottom: '1px solid var(--border)', marginBottom: 28 }}>
          <div className="field">
            <label htmlFor="profile-name">Name</label>
            <input id="profile-name" value={user?.name || ''} readOnly style={{ color: 'var(--text-muted)' }} />
          </div>
          <div className="field">
            <label htmlFor="profile-email">Email</label>
            <input id="profile-email" value={user?.email || ''} readOnly style={{ color: 'var(--text-muted)' }} />
          </div>
          <div
            style={{
              fontSize: 13,
              padding: '9px 12px',
              borderRadius: 2,
              border: '1px solid var(--border)',
              color: 'var(--text-muted)',
              background: 'var(--bg-sidebar)',
            }}
          >
            Editing your profile, changing your photo, and deleting your account aren't
            available yet.
          </div>
        </div>
      </div>
    </PageShell>
  )
}
