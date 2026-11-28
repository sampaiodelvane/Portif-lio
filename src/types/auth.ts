export interface AuthUser {
  id: string
  email: string
}

export type AuthState =
  | { status: 'loading'; user: null }
  | { status: 'authenticated'; user: AuthUser }
  | { status: 'unauthenticated'; user: null }

export interface AuthContextValue {
  state: AuthState
  /** 'local' = modo demonstração (localStorage); 'supabase' = backend real. */
  mode: 'local' | 'supabase'
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

/** Acesso ao painel no modo local: só o hash PBKDF2-SHA256 da senha, nunca a senha. */
export interface AdminAccess {
  email: string
  /** Sal aleatório em Base64. */
  salt: string
  iterations: number
  /** Hash em Base64 (32 bytes). */
  hash: string
}
