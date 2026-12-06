export interface User {
  id: string
  email: string
  password?: string
}

export interface RegisterPayload {
  email?: string | null
  password?: string | null
  confirmPassword?: string | null
}

export interface LoginPayload {
  email?: string | null
  password?: string | null
}

export type AuthResult =
  { ok: true; user?: User } | { ok: false; error: string }
