import { findFeature } from '@/content/quote-catalog'
import { quoteSchema } from '@/lib/quote-schema'
import type { QuoteInput } from '@/types/quote'

/**
 * "Código do pedido": o orçamento inteiro num texto só (JSON → Base64 URL-safe).
 * Vai no e-mail do pedido e é colado no painel. Assim o pedido chega ao admin mesmo sem
 * banco de dados (modo demonstração guarda tudo só no navegador de quem preencheu).
 */
const PREFIX = 'ORC1.'

export function encodeQuote(input: QuoteInput): string {
  const bytes = new TextEncoder().encode(JSON.stringify(input))
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  const base64 = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return `${PREFIX}${base64}`
}

/** null quando o código é inválido ou foi alterado. Espaços e quebras de linha são ignorados. */
export function decodeQuote(code: string): QuoteInput | null {
  const compact = code.replace(/\s+/g, '')
  if (!compact.startsWith(PREFIX)) return null
  try {
    const base64 = compact.slice(PREFIX.length).replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0))
    const parsed = quoteSchema.safeParse(JSON.parse(new TextDecoder().decode(bytes)))
    if (!parsed.success) return null
    const { website: _honeypot, ...input } = parsed.data
    return { ...input, features: input.features.filter((id) => findFeature(id)) }
  } catch {
    return null
  }
}
