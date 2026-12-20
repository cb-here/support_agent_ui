import axios from '@/lib/axiosInstance'
import type { Thread, ThreadListParams, ThreadMessage, ThreadMessagesResponse } from './type'

export const fetchThreads = async ({ page, limit, search, status }: ThreadListParams): Promise<Thread[]> => {
  const response = await axios.get<Thread[]>('/thread', {
    params: {
      limit,
      offset: (page - 1) * limit,
      search: search.trim() || undefined,
      status: status === 'all' ? undefined : status,
    },
  })
  return response.data
}

export const fetchThread = async (threadId: string): Promise<Thread> => {
  const response = await axios.get<Thread>(`/thread/${threadId}`)
  return response.data
}

export const fetchThreadMessages = async (threadId: string): Promise<ThreadMessage[]> => {
  const response = await axios.get<ThreadMessagesResponse>(`/thread/agent/${threadId}/messages`)
  return response.data.messages
}

export const claimThread = async (threadId: string): Promise<Thread> => {
  const response = await axios.post<Thread>(`/thread/${threadId}/claim`)
  return response.data
}

export const replyToThread = async (threadId: string, message: string): Promise<Thread> => {
  const response = await axios.post<Thread>(`/thread/${threadId}/reply`, { message })
  return response.data
}

export const releaseThread = async (threadId: string, message: string): Promise<Thread> => {
  const response = await axios.post<Thread>(`/thread/${threadId}/release`, { message: message.trim() || null })
  return response.data
}
