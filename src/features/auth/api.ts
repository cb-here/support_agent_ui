import axios, { LOGIN_URL } from '@/lib/axiosInstance'
import type { LoginInput, TokenResponse } from './types'

export const login = async (data: LoginInput): Promise<TokenResponse> => {
  const response = await axios.post<TokenResponse>(LOGIN_URL, data)
  return response.data
}
