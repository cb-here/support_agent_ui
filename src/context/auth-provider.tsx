import { createContext, useCallback, useContext, useState } from 'react'
import { login } from '@/features/auth/api'
import type { AuthUser, LoginInput } from '@/features/auth/types'
import { clearSession, getSession, saveSession } from '@/lib/session'

type AuthContextValue = {
  user: AuthUser | null
  signIn: (data: LoginInput) => Promise<AuthUser>
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const session = getSession()
    return session ? { id: session.agentId, email: session.email } : null
  })

  const signIn = useCallback(async (data: LoginInput) => {
    const email = data.email.trim().toLowerCase()
    const { access_token } = await login({ email, password: data.password })
    saveSession({ token: access_token, email })
    const session = getSession()
    if (!session) throw new Error('Invalid session token')
    const nextUser = { id: session.agentId, email: session.email }
    setUser(nextUser)
    return nextUser
  }, [])

  const signOut = useCallback(() => {
    clearSession()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
