import customerAxios, { CUSTOMER_LOGIN_URL, CUSTOMER_SIGN_IN_PATH } from '@/lib/customerAxios'
import { clearCustomerSession, getCustomerSession } from '@/lib/session'
import { readSse } from '@/lib/sse'
import type { LoginInput, TokenResponse } from '@/features/auth/types'
import type { ChatMessagesResponse, ChatSendInput, ChatStreamEvent } from './type'

export class ChatStreamError extends Error {
  status: number

  constructor(status: number) {
    super(`Chat stream failed with status ${status}`)
    this.status = status
  }
}

export const customerLogin = async (data: LoginInput): Promise<TokenResponse> => {
  const response = await customerAxios.post<TokenResponse>(CUSTOMER_LOGIN_URL, data)
  return response.data
}

export const streamChatMessage = async (
  data: ChatSendInput,
  onEvent: (event: ChatStreamEvent) => void,
  signal?: AbortSignal
): Promise<void> => {
  const session = getCustomerSession()
  const response = await fetch(`${customerAxios.defaults.baseURL}/chat/stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(session && { Authorization: `Bearer ${session.token}` }),
    },
    body: JSON.stringify(data),
    signal,
  })

  if (response.status === 401) {
    clearCustomerSession()
    window.location.href = CUSTOMER_SIGN_IN_PATH
  }

  if (!response.ok || !response.body) throw new ChatStreamError(response.status)

  await readSse(response.body, (message) => {
    onEvent({ event: message.event, data: JSON.parse(message.data) } as ChatStreamEvent)
  })
}

export const fetchChatMessages = async (threadId: string): Promise<ChatMessagesResponse> => {
  const response = await customerAxios.get<ChatMessagesResponse>(`/thread/${threadId}/messages`)
  return response.data
}
