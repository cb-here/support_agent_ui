import { getCookie, removeCookie, setCookie } from '@/lib/cookies'

const TOKEN_COOKIE = 'agent_token'
const EMAIL_COOKIE = 'agent_email'

export type Session = {
  token: string
  email: string
  agentId: number
}

type TokenPayload = { exp?: number; sub?: string }

function readTokenPayload(token: string): TokenPayload | null {
  try {
    const payload = token.split('.')[1]
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(json) as TokenPayload
  } catch {
    return null
  }
}

function readTokenExpiry(token: string): number | null {
  const exp = readTokenPayload(token)?.exp
  return typeof exp === 'number' ? exp * 1000 : null
}

function readAgentId(token: string): number | null {
  const agentId = Number(readTokenPayload(token)?.sub)
  return Number.isInteger(agentId) && agentId > 0 ? agentId : null
}

export function getSession(): Session | null {
  const token = getCookie(TOKEN_COOKIE)
  const email = getCookie(EMAIL_COOKIE)
  if (!token || !email) return null

  const expiresAt = readTokenExpiry(token)
  const agentId = readAgentId(token)
  if (!expiresAt || expiresAt <= Date.now() || !agentId) {
    clearSession()
    return null
  }
  return { token, email: decodeURIComponent(email), agentId }
}

export function saveSession(session: Omit<Session, 'agentId'>): void {
  const expiresAt = readTokenExpiry(session.token)
  if (!expiresAt) return
  const maxAge = Math.floor((expiresAt - Date.now()) / 1000)
  if (maxAge <= 0) return
  setCookie(TOKEN_COOKIE, session.token, maxAge)
  setCookie(EMAIL_COOKIE, encodeURIComponent(session.email), maxAge)
}

export function clearSession(): void {
  removeCookie(TOKEN_COOKIE)
  removeCookie(EMAIL_COOKIE)
}

export function safeRedirect(target: string | null): string {
  if (!target || !target.startsWith('/') || target.startsWith('//')) return '/'
  if (target.startsWith('/sign-in')) return '/'
  return target
}
