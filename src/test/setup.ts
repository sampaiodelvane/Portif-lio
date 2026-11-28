import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

// findBy*/waitFor esperam 1 s por padrão: com cobertura ligada ou a máquina ocupada, páginas
// lazy passavam disso e o teste falhava sem bug nenhum. 4 s não esconde erro real (o teste
// continua falhando se o elemento nunca aparecer).
configure({ asyncUtilTimeout: 4000 })

// Testes não dependem da senha real do painel: usam TEST_ADMIN com um hash próprio (poucas
// iterações, para ser rápido). Mesma derivação do script npm run admin:senha.
vi.mock('@/content/admin-access', async () => {
  const { pbkdf2Sync } = await import('node:crypto')
  const { TEST_ADMIN } = await import('@/test/demo-backend')
  const salt = Buffer.from('sal-dos-testes').toString('base64')
  const iterations = 1000
  const hash = pbkdf2Sync(
    TEST_ADMIN.password,
    Buffer.from(salt, 'base64'),
    iterations,
    32,
    'sha256',
  )
  return {
    ADMIN_ACCESS: { email: TEST_ADMIN.email, salt, iterations, hash: hash.toString('base64') },
  }
})

// jsdom não implementa scrollTo (usado pelo <ScrollRestoration />).
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo

beforeEach(() => {
  // Isola os testes do .env.local da máquina: cada teste declara o que precisa.
  vi.stubEnv('VITE_GITHUB_USERNAME', '')
  // Nenhum teste pode bater na API real. Quem precisa de rede usa mockFetch().
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.reject(new Error('fetch não mockado neste teste'))),
  )
})

// Sem `globals: true`, a limpeza automática do Testing Library não roda — fazemos explicitamente.
afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
  document.documentElement.className = ''
  document.documentElement.removeAttribute('style')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})
