import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, clearSession, getUser, setSession } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getUser())
  const [profile, setProfile] = useState(null)

  const refreshProfile = useCallback(async () => {
    try {
      const p = await api.getProfile()
      setProfile(p)
      return p
    } catch {
      return null
    }
  }, [])

  useEffect(() => {
    if (user) refreshProfile()
  }, [user, refreshProfile])

  useEffect(() => {
    const onLogout = () => {
      setUser(null)
      setProfile(null)
    }
    window.addEventListener('lifecare-logout', onLogout)
    return () => window.removeEventListener('lifecare-logout', onLogout)
  }, [])

  const login = async (email, password) => {
    const res = await api.login({ email, password })
    setSession(res.token, res.user)
    setUser(res.user)
    return res.user
  }

  const signup = async (data) => {
    const res = await api.signup(data)
    setSession(res.token, res.user)
    setUser(res.user)
    return res.user
  }

  const logout = () => {
    clearSession()
    setUser(null)
    setProfile(null)
  }

  return (
    <AuthContext.Provider value={{ user, profile, login, signup, logout, refreshProfile, setProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
