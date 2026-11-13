import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { getMe, login as apiLogin, logout as apiLogout } from '../api/admin'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('zc_admin_token')
    if (!token) {
      setLoading(false)
      return
    }
    getMe()
      .then(setAdmin)
      .catch(() => localStorage.removeItem('zc_admin_token'))
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await apiLogin(email, password)
    localStorage.setItem('zc_admin_token', res.token)
    setAdmin(res.admin)
    return res
  }, [])

  const logout = useCallback(async () => {
    try {
      await apiLogout()
    } catch {
      // token déjà invalide : on déconnecte quand même côté client
    }
    localStorage.removeItem('zc_admin_token')
    setAdmin(null)
  }, [])

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout, isAuthenticated: !!admin }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
