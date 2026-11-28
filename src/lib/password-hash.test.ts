import { pbkdf2Sync } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { verifyAdminLogin } from '@/lib/password-hash'
import type { AdminAccess } from '@/types/auth'

// Mesmo cálculo do script npm run admin:senha (Node), conferido pela versão do navegador.
function accessFor(email: string, password: string): AdminAccess {
  const salt = Buffer.from('um-sal-qualquer').toString('base64')
  const hash = pbkdf2Sync(password, Buffer.from(salt, 'base64'), 2000, 32, 'sha256')
  return { email, salt, iterations: 2000, hash: hash.toString('base64') }
}

describe('verifyAdminLogin', () => {
  const access = accessFor('admin@empresa.com', 'Senha-Forte-2026!')

  it('aceita e-mail e senha corretos (e-mail sem diferença de maiúsculas)', async () => {
    expect(await verifyAdminLogin(access, 'admin@empresa.com', 'Senha-Forte-2026!')).toBe(true)
    expect(await verifyAdminLogin(access, ' Admin@Empresa.com ', 'Senha-Forte-2026!')).toBe(true)
  })

  it('recusa senha errada, senha com outra caixa e e-mail errado', async () => {
    expect(await verifyAdminLogin(access, 'admin@empresa.com', 'senha-forte-2026!')).toBe(false)
    expect(await verifyAdminLogin(access, 'admin@empresa.com', '')).toBe(false)
    expect(await verifyAdminLogin(access, 'outro@empresa.com', 'Senha-Forte-2026!')).toBe(false)
  })
})
