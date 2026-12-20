import axios, { type AxiosInstance } from 'axios'
import { clearCustomerSession, getCustomerSession } from '@/lib/session'

const baseUrl = import.meta.env.VITE_API_URL || '/api'

export const CUSTOMER_LOGIN_URL = '/auth/login'
export const CUSTOMER_SIGN_IN_PATH = '/chat/sign-in'

const instance: AxiosInstance = axios.create({
  baseURL: baseUrl,
})

instance.interceptors.request.use((config) => {
  const session = getCustomerSession()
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
    const onSignIn = window.location.pathname === CUSTOMER_SIGN_IN_PATH

    if (status === 401 && url !== CUSTOMER_LOGIN_URL && !onSignIn) {
      clearCustomerSession()
      window.location.href = CUSTOMER_SIGN_IN_PATH
    }

    return Promise.reject(error)
  }
)

export default instance
