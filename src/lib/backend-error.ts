/** Erro tipado do backend (Supabase ou demo). Em lib/ porque páginas também o inspecionam. */
export class BackendError extends Error {
  readonly kind: 'invalid-credentials' | 'unauthorized' | 'request-failed' | 'not-configured'

  constructor(kind: BackendError['kind'], message: string, options?: { cause?: unknown }) {
    super(message, options)
    this.name = 'BackendError'
    this.kind = kind
  }
}
