export type AuthUser = {
  id: number
  name: string
  email: string
}

export type AgentMe = {
  id: number
  name: string
  email: string
}

export type LoginInput = {
  email: string
  password: string
}

export type TokenResponse = {
  access_token: string
  token_type: string
}
