import { describe, expect, it } from 'vitest'
import { decodeQuote, encodeQuote } from '@/lib/quote-code'
import type { QuoteInput } from '@/types/quote'

const quote: QuoteInput = {
  name: 'Joana Araújo',
  company: 'Doceria Pão & Mel',
  email: 'joana@exemplo.com',
  phone: '(11) 99999-0000',
  segment: 'Confeitaria',
  kind: 'loja',
  features: ['catalogo', 'carrinho', 'ia-voz'],
  deadline: 'urgente',
  notes: 'Quero vender bolos por encomenda — com ação de Páscoa.',
}

describe('código do pedido', () => {
  it('ida e volta preserva o pedido, inclusive acentos e símbolos', () => {
    const code = encodeQuote(quote)

    expect(code.startsWith('ORC1.')).toBe(true)
    expect(code).not.toMatch(/[+/=]/)
    expect(decodeQuote(code)).toEqual(quote)
  })

  it('aceita o código quebrado em linhas (como chega no e-mail)', () => {
    const code = encodeQuote(quote)
    const wrapped = `${code.slice(0, 40)}\n${code.slice(40, 90)}\n  ${code.slice(90)}`

    expect(decodeQuote(wrapped)).toEqual(quote)
  })

  it('recusa código inválido ou adulterado', () => {
    expect(decodeQuote('qualquer coisa')).toBeNull()
    expect(decodeQuote('ORC1.%%%')).toBeNull()
    const tampered = encodeQuote({ ...quote, kind: 'foguete' } as unknown as QuoteInput)
    expect(decodeQuote(tampered)).toBeNull()
  })

  it('descarta funcionalidades que não existem no catálogo', () => {
    const code = encodeQuote({ ...quote, features: ['carrinho', 'teletransporte'] })
    expect(decodeQuote(code)?.features).toEqual(['carrinho'])
  })
})
