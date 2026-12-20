import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { fetchMe, login } from '@/features/auth/api'
import type { AuthUser, LoginInput } from '@/features/auth/types'
import { clearSession, getSession, saveSession, type Session } from '@/lib/session'

type AuthContextValue = {
  user: AuthUser | null
  signIn: (data: LoginInput) => Promise<AuthUser>
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function userFromSession(session: Session): AuthUser {
  return { id: session.agentId, name: session.email.split('@')[0], email: session.email }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const session = getSession()
    return session ? userFromSession(session) : null
  })

  const signIn = useCallback(async (data: LoginInput) => {
    const email = data.email.trim().toLowerCase()
    const { access_token } = await login({ email, password: data.password })
    saveSession({ token: access_token, email })
    const session = getSession()
    if (!session) throw new Error('Invalid session token')
    const nextUser = userFromSession(session)
    setUser(nextUser)
    return nextUser
  }, [])

  const userId = user?.id

  useEffect(() => {
    if (!userId) return
    let ignore = false
    fetchMe()
      .then((me) => {
        if (ignore) return
        setUser((prev) => (prev && prev.id === me.id ? { ...prev, name: me.name, email: me.email } : prev))
      })
      .catch(() => {})
    return () => {
      ignore = true
    }
  }, [userId])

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
