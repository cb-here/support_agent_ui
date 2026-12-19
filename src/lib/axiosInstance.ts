import axios, { type AxiosInstance } from 'axios'
import { clearSession, getSession } from '@/lib/session'

const baseUrl = import.meta.env.VITE_API_URL || '/api'

export const LOGIN_URL = '/agent/auth/login'

const instance: AxiosInstance = axios.create({
  baseURL: baseUrl,
})

instance.interceptors.request.use((config) => {
  const session = getSession()
  if (session) {
    config.headers.Authorization = `Bearer ${session.token}`
  }
  return config
})

instance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const url: string = error.config?.url ?? ''
    const onSignIn = window.location.pathname === '/sign-in'

    if (status === 401 && url !== LOGIN_URL && !onSignIn) {
      clearSession()
      const redirect = encodeURIComponent(window.location.pathname + window.location.search)
      window.location.href = `/sign-in?redirect=${redirect}`
    }

    return Promise.reject(error)
  }
)

export default instance
