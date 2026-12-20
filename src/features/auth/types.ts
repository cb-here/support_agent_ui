export type AuthUser = {
  id: number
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
