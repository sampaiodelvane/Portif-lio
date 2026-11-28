import type { AdminAccess } from '@/types/auth'

// Mesma derivação de scripts/set-admin-password.mjs: PBKDF2-SHA256, 32 bytes, em Base64.

const fromBase64 = (value: string) => Uint8Array.from(atob(value), (char) => char.charCodeAt(0))

async function derive(password: string, salt: string, iterations: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromBase64(salt), iterations },
    key,
    256,
  )
  return new Uint8Array(bits)
}

/** Compara todos os bytes, sem sair no primeiro diferente. */
function sameBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0)
  return diff === 0
}

export async function verifyAdminLogin(
  access: AdminAccess,
  email: string,
  password: string,
): Promise<boolean> {
  const derived = await derive(password, access.salt, access.iterations)
  const emailMatches = email.trim().toLowerCase() === access.email.toLowerCase()
  return sameBytes(derived, fromBase64(access.hash)) && emailMatches
}
