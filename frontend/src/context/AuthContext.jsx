import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import * as api from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)

  // Hydrate user from an existing token on first load
  useEffect(() => {
    const existingToken = localStorage.getItem('token')
    if (!existingToken) {
      setLoading(false)
      return
    }
    api
      .getMe()
      .then((res) => {
        setUser(res.data.user ?? res.data)
        setToken(existingToken)
      })
      .catch(() => {
        localStorage.removeItem('token')
        setToken(null)
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await api.login(email, password)
    const { token: newToken, user: loggedInUser } = res.data
    localStorage.setItem('token', newToken)
    setToken(newToken)
    setUser(loggedInUser)
    return loggedInUser
  }, [])

  const register = useCallback(async (name, email, password) => {
    const res = await api.register(name, email, password)
    const { token: newToken, user: newUser } = res.data
    localStorage.setItem('token', newToken)
    setToken(newToken)
    setUser(newUser)
    return newUser
  }, [])

  const loginWithGoogle = useCallback(async (credential) => {
    const res = await api.googleLogin(credential)
    const { token: newToken, user: loggedInUser } = res.data
    localStorage.setItem('token', newToken)
    setToken(newToken)
    setUser(loggedInUser)
    return loggedInUser
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }, [])

  const value = { user, token, login, register, loginWithGoogle, logout, loading, setUser }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
