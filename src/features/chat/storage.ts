import { getCookie, removeCookie, setCookie } from '@/lib/cookies'

const THIRTY_DAYS = 60 * 60 * 24 * 30
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const cookieName = (customerId: number) => `customer_thread_${customerId}`

export function getChatThreadId(customerId: number): string | null {
  const value = getCookie(cookieName(customerId))
  return value && UUID_PATTERN.test(value) ? value : null
}

export function saveChatThreadId(customerId: number, threadId: string): void {
  setCookie(cookieName(customerId), threadId, THIRTY_DAYS)
}

export function clearChatThreadId(customerId: number): void {
  removeCookie(cookieName(customerId))
}
