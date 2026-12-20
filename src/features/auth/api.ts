import axios, { LOGIN_URL } from '@/lib/axiosInstance'
import type { AgentMe, LoginInput, TokenResponse } from './types'

export const login = async (data: LoginInput): Promise<TokenResponse> => {
  const response = await axios.post<TokenResponse>(LOGIN_URL, data)
  return response.data
}

export const fetchMe = async (): Promise<AgentMe> => {
  const response = await axios.get<AgentMe>('/agent/auth/me')
  return response.data
}
