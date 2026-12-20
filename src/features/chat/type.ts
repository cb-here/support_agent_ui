import type { ThreadStatus } from '@/features/threads/type'

export type ChatStatus = ThreadStatus

export type ChatRole = 'customer' | 'bot' | 'human_agent'

export type ChatMessage = {
  role: ChatRole
  content: string
}

export type ChatMessagesResponse = {
  thread_id: string
  messages: ChatMessage[]
}

export type ChatSendInput = {
  message: string
  thread_id: string | null
}

export type ChatSendResponse = {
  reply: string | null
  status: ChatStatus
  thread_id: string
}

export type ChatStreamEvent =
  | { event: 'start'; data: { thread_id: string } }
  | { event: 'token'; data: { text: string } }
  | { event: 'done'; data: ChatSendResponse }
  | { event: 'error'; data: { detail: string } }
