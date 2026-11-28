import type { AdminAccess } from '@/types/auth'

// GERADO por `npm run admin:senha`. Não edite à mão.
// Só o hash PBKDF2-SHA256 (com sal aleatório) da senha do painel, nunca a senha.
export const ADMIN_ACCESS: AdminAccess | null = {
  email: 'sampaiodelvane@gmail.com',
  salt: 'gNwTxVmvxYbDyP7jaLegRg==',
  iterations: 600000,
  hash: 'NoTn7Y2fgI06I6G5UmBlYkzD+w6mB7XyKCH4YaSVXDA=',
}
