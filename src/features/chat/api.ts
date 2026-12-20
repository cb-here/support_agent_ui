import customerAxios, { CUSTOMER_LOGIN_URL } from '@/lib/customerAxios'
import type { LoginInput, TokenResponse } from '@/features/auth/types'
import type { ChatMessagesResponse, ChatSendInput, ChatSendResponse } from './type'

export const customerLogin = async (data: LoginInput): Promise<TokenResponse> => {
  const response = await customerAxios.post<TokenResponse>(CUSTOMER_LOGIN_URL, data)
  return response.data
}

export const sendChatMessage = async (data: ChatSendInput): Promise<ChatSendResponse> => {
  const response = await customerAxios.post<ChatSendResponse>('/chat', data)
  return response.data
}

export const fetchChatMessages = async (threadId: string): Promise<ChatMessagesResponse> => {
  const response = await customerAxios.get<ChatMessagesResponse>(`/thread/${threadId}/messages`)
  return response.data
}
