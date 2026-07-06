import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  TrendingUp,
  LayoutGrid,
  FileText,
  MessageCircle,
  Layers,
  HelpCircle,
  ClipboardCheck,
  User,
  LogOut,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { to: '/documents', label: 'Documents', icon: FileText },
  { to: '/chat', label: 'AI Chat', icon: MessageCircle },
  { to: '/flashcards', label: 'Flashcards', icon: Layers },
  { to: '/quizzes', label: 'Quizzes', icon: HelpCircle },
  { to: '/tasks', label: 'Tasks', icon: ClipboardCheck },
  { to: '/profile', label: 'Profile', icon: User },
]

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || '?'
}

export default function SidebarLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <aside
        style={{
          width: 210,
          minWidth: 210,
          background: 'var(--bg-sidebar)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          {/* Logo */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '20px 18px',
              borderBottom: '1px solid var(--border)',
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                minWidth: 32,
                borderRadius: 3,
                background: 'var(--active)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <TrendingUp size={17} color="var(--bg-page)" strokeWidth={2.4} />
            </div>
            <div>
              <div className="font-serif" style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.1 }}>
                RankUp
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Smart learning assistant
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav style={{ padding: '14px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '9px 12px',
                  borderRadius: 2,
                  fontSize: 14,
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? 'var(--bg-page)' : 'var(--text-secondary)',
                  background: isActive ? 'var(--active)' : 'transparent',
                  textDecoration: 'none',
                  transition: 'background 120ms ease, color 120ms ease',
                })}
                onMouseEnter={(e) => {
                  if (!e.currentTarget.classList.contains('active-link')) {
                    e.currentTarget.style.background =
                      e.currentTarget.getAttribute('aria-current') === 'page'
                        ? 'var(--active)'
                        : 'var(--hover-bg)'
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background =
                    e.currentTarget.getAttribute('aria-current') === 'page'
                      ? 'var(--active)'
                      : 'transparent'
                }}
              >
                <Icon size={16} strokeWidth={2} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* User panel */}
        <div
          style={{
            borderTop: '1px solid var(--border)',
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              minWidth: 34,
              borderRadius: '50%',
              background: 'var(--active)',
              color: 'var(--bg-page)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {getInitials(user?.name)}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user?.name || 'Loading…'}
            </div>
            <div
              style={{
                fontSize: 11,
                color: 'var(--text-muted)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user?.email || ''}
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Log out"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              padding: 6,
              borderRadius: 2,
              display: 'flex',
              transition: 'color 120ms ease, background 120ms ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--hover-bg)'
              e.currentTarget.style.color = 'var(--text-primary)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent'
              e.currentTarget.style.color = 'var(--text-muted)'
            }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, overflowY: 'auto', background: 'var(--bg-page)' }}>
        <Outlet />
      </main>
    </div>
  )
}
