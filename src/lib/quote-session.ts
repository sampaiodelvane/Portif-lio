import { decodeQuote, encodeQuote } from '@/lib/quote-code'
import type { QuoteInput } from '@/types/quote'

// Último pedido do visitante, para a página do roteiro sobreviver a um recarregamento.
// sessionStorage: some ao fechar a aba (o pedido tem dados pessoais do próprio visitante).
const KEY = 'portfolio-quote:last'

export function saveLastQuote(input: QuoteInput): void {
  try {
    sessionStorage.setItem(KEY, encodeQuote(input))
  } catch {
    // Navegação privada ou armazenamento bloqueado: o roteiro só não sobrevive ao F5.
  }
}

/** Reaproveita a validação do código do pedido: dado alterado à mão vira null. */
export function loadLastQuote(): QuoteInput | null {
  try {
    const code = sessionStorage.getItem(KEY)
    return code ? decodeQuote(code) : null
  } catch {
    return null
  }
}
