import { ADMIN_ACCESS } from '@/content/admin-access'
import { BackendError } from '@/lib/backend-error'
import { isTest } from '@/lib/build-mode'
import { verifyAdminLogin } from '@/lib/password-hash'
import type { AdminBackend, PublicBackend } from '@/services/backend/backend-types'
import type { AuthUser } from '@/types/auth'
import type { ContactMessage, FeaturedProject } from '@/types/contact'
import type { QuoteRequest } from '@/types/quote'

/**
 * Backend LOCAL (sem Supabase): tudo fica no localStorage do próprio visitante.
 * A senha é conferida no navegador contra um hash PBKDF2 (content/admin-access.ts, gerado por
 * `npm run admin:senha`): barra o login, mas quem sabe programar consegue contornar. Não expõe
 * nada, porque cada pessoa só enxerga os dados do próprio navegador. Dados compartilhados entre
 * aparelhos e segurança de verdade: Supabase.
 */

const KEYS = {
  messages: 'portfolio-demo:messages',
  featured: 'portfolio-demo:featured',
  session: 'portfolio-demo:session',
  quotes: 'portfolio-demo:quotes',
}

const SESSION_TTL_MS = 8 * 60 * 60 * 1000

interface StoredSession {
  user: AuthUser
  expiresAt: number
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    throw new BackendError('request-failed', 'Armazenamento local indisponível')
  }
}

// Latência simulada para os estados de loading aparecerem na demo (zero nos testes).
const LATENCY_MS = isTest ? 0 : 350
const delay = () => new Promise((resolve) => setTimeout(resolve, LATENCY_MS))

function currentSession(): StoredSession | null {
  const session = read<StoredSession | null>(KEYS.session, null)
  if (!session || session.expiresAt <= Date.now()) return null
  return session
}

function requireSession(): void {
  if (!currentSession()) throw new BackendError('unauthorized', 'Sessão expirada')
}

const listeners = new Set<(user: AuthUser | null) => void>()
const notify = (user: AuthUser | null) => {
  for (const listener of listeners) listener(user)
}

export const localPublicBackend: PublicBackend = {
  async createMessage(input) {
    await delay()
    const messages = read<ContactMessage[]>(KEYS.messages, [])
    const message: ContactMessage = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      readAt: null,
    }
    write(KEYS.messages, [message, ...messages])
  },

  async listFeatured() {
    return read<FeaturedProject[]>(KEYS.featured, [])
  },

  async createQuote(input) {
    await delay()
    const quotes = read<QuoteRequest[]>(KEYS.quotes, [])
    const quote: QuoteRequest = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    write(KEYS.quotes, [quote, ...quotes])
  },
}

export const localAdminBackend: AdminBackend = {
  async getCurrentUser() {
    return currentSession()?.user ?? null
  },

  onAuthChange(callback) {
    listeners.add(callback)
    return () => listeners.delete(callback)
  },

  async signIn(email, password) {
    await delay()
    if (!ADMIN_ACCESS) {
      throw new BackendError('not-configured', 'Senha do painel não definida (npm run admin:senha)')
    }
    if (!(await verifyAdminLogin(ADMIN_ACCESS, email, password))) {
      throw new BackendError('invalid-credentials', 'E-mail ou senha inválidos')
    }
    const user: AuthUser = { id: 'admin', email: ADMIN_ACCESS.email }
    write(KEYS.session, { user, expiresAt: Date.now() + SESSION_TTL_MS })
    notify(user)
    return user
  },

  async signOut() {
    try {
      localStorage.removeItem(KEYS.session)
    } finally {
      notify(null)
    }
  },

  async listMessages() {
    requireSession()
    await delay()
    return read<ContactMessage[]>(KEYS.messages, [])
  },

  async setMessageRead(id, isRead) {
    requireSession()
    const messages = read<ContactMessage[]>(KEYS.messages, [])
    write(
      KEYS.messages,
      messages.map((m) =>
        m.id === id ? { ...m, readAt: isRead ? new Date().toISOString() : null } : m,
      ),
    )
  },

  async deleteMessage(id) {
    requireSession()
    const messages = read<ContactMessage[]>(KEYS.messages, [])
    write(
      KEYS.messages,
      messages.filter((m) => m.id !== id),
    )
  },

  async setFeatured(slugs) {
    requireSession()
    await delay()
    write(
      KEYS.featured,
      slugs.map((slug, position) => ({ slug, position })),
    )
  },

  async listQuotes() {
    requireSession()
    await delay()
    return read<QuoteRequest[]>(KEYS.quotes, [])
  },

  async deleteQuote(id) {
    requireSession()
    const quotes = read<QuoteRequest[]>(KEYS.quotes, [])
    write(
      KEYS.quotes,
      quotes.filter((q) => q.id !== id),
    )
  },
}
