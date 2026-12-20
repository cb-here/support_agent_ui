import { getCookie, removeCookie, setCookie } from '@/lib/cookies'

type TokenType = 'agent' | 'customer'

type TokenPayload = { exp?: number; sub?: string; token_type?: string }

type StoredSession = {
  token: string
  email: string
  subjectId: number
}

const cookieNames: Record<TokenType, { token: string; email: string }> = {
  agent: { token: 'agent_token', email: 'agent_email' },
  customer: { token: 'customer_token', email: 'customer_email' },
}

function readTokenPayload(token: string): TokenPayload | null {
  try {
    const payload = token.split('.')[1]
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(json) as TokenPayload
  } catch {
    return null
  }
}

function readSubjectId(payload: TokenPayload): number | null {
  const subjectId = Number(payload.sub)
  return Number.isInteger(subjectId) && subjectId > 0 ? subjectId : null
}

function readStoredSession(type: TokenType): StoredSession | null {
  const names = cookieNames[type]
  const token = getCookie(names.token)
  const email = getCookie(names.email)
  if (!token || !email) return null

  const payload = readTokenPayload(token)
  const subjectId = payload ? readSubjectId(payload) : null
  const expiresAt = typeof payload?.exp === 'number' ? payload.exp * 1000 : null
  if (!payload || payload.token_type !== type || !subjectId || !expiresAt || expiresAt <= Date.now()) {
    clearStoredSession(type)
    return null
  }
  return { token, email: decodeURIComponent(email), subjectId }
}

function saveStoredSession(type: TokenType, token: string, email: string): void {
  const payload = readTokenPayload(token)
  if (!payload || payload.token_type !== type || typeof payload.exp !== 'number') return
  const maxAge = Math.floor((payload.exp * 1000 - Date.now()) / 1000)
  if (maxAge <= 0) return
  const names = cookieNames[type]
  setCookie(names.token, token, maxAge)
  setCookie(names.email, encodeURIComponent(email), maxAge)
}

function clearStoredSession(type: TokenType): void {
  const names = cookieNames[type]
  removeCookie(names.token)
  removeCookie(names.email)
}

export type Session = {
  token: string
  email: string
  agentId: number
}

export function getSession(): Session | null {
  const session = readStoredSession('agent')
  return session ? { token: session.token, email: session.email, agentId: session.subjectId } : null
}

export function saveSession(session: Omit<Session, 'agentId'>): void {
  saveStoredSession('agent', session.token, session.email)
}

export function clearSession(): void {
  clearStoredSession('agent')
}

export type CustomerSession = {
  token: string
  email: string
  customerId: number
}

export function getCustomerSession(): CustomerSession | null {
  const session = readStoredSession('customer')
  return session ? { token: session.token, email: session.email, customerId: session.subjectId } : null
}

export function saveCustomerSession(session: Omit<CustomerSession, 'customerId'>): void {
  saveStoredSession('customer', session.token, session.email)
}

export function clearCustomerSession(): void {
  clearStoredSession('customer')
}

export function safeRedirect(target: string | null): string {
  if (!target || !target.startsWith('/') || target.startsWith('//')) return '/'
  if (target.startsWith('/sign-in')) return '/'
  return target
}
