import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

let gsiScriptPromise = null
function loadGsiScript() {
  if (window.google?.accounts?.id) return Promise.resolve()
  if (!gsiScriptPromise) {
    gsiScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      script.defer = true
      script.onload = resolve
      script.onerror = reject
      document.head.appendChild(script)
    })
  }
  return gsiScriptPromise
}

// Renders Google's own button and POSTs the returned ID token credential to
// /api/auth/google (Google Identity Services token flow) — no redirect link.
export default function GoogleSignInButton() {
  const { loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const divRef = useRef(null)

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return
    let cancelled = false

    loadGsiScript().then(() => {
      if (cancelled || !divRef.current || !window.google?.accounts?.id) return
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response) => {
          try {
            await loginWithGoogle(response.credential)
            navigate('/dashboard')
          } catch {
            // Sign-in failed silently; user can retry via the button.
          }
        },
      })
      window.google.accounts.id.renderButton(divRef.current, {
        theme: 'outline',
        size: 'large',
        width: 328,
      })
    })

    return () => {
      cancelled = true
    }
  }, [loginWithGoogle, navigate])

  if (!GOOGLE_CLIENT_ID) {
    return (
      <div
        className="btn-secondary"
        style={{ textAlign: 'center', opacity: 0.6, cursor: 'not-allowed' }}
        title="Google sign-in isn't configured (missing VITE_GOOGLE_CLIENT_ID)"
      >
        Continue with Google (not configured)
      </div>
    )
  }

  return <div ref={divRef} style={{ display: 'flex', justifyContent: 'center' }} />
}
