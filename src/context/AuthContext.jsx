import { createContext, useContext, useState } from 'react'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getSession())

  const login = async (creds) => {
    const session = await authService.login(creds)
    setUser(session)
    authService.saveSession(session)
    return session
  }
  const register = async (creds) => {
    const session = await authService.register(creds)
    setUser(session)
    authService.saveSession(session)
    return session
  }
  const logout = () => { authService.clearSession(); setUser(null) }

  return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>
}
export const useAuth = () => useContext(AuthContext)
