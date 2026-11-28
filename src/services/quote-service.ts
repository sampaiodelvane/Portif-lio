import { CONTACT_INBOX } from '@/content/contact-inbox'
import { DEADLINES, findKind } from '@/content/quote-catalog'
import { encodeQuote } from '@/lib/quote-code'
import { selectFeatures } from '@/lib/quote-plan'
import { getPublicBackend } from '@/services/backend'
import type { SubmitResult } from '@/services/contact-service'
import { postToInbox } from '@/services/email-service'
import type { QuoteInput } from '@/types/quote'

/** E-mail do pedido: um campo por linha, e o código para colar no painel. */
export function sendQuoteEmail(inbox: string, input: QuoteInput, code: string): Promise<void> {
  const kind = findKind(input.kind)?.label ?? input.kind
  const features = selectFeatures(input.features).map((feature) => feature.label)
  return postToInbox(inbox, {
    name: input.name,
    // O campo "email" vira o Reply-To: responder o e-mail responde ao cliente.
    email: input.email,
    telefone: input.phone || 'não informado',
    empresa: input.company,
    segmento: input.segment || 'não informado',
    tipo: kind,
    funcionalidades: features.length > 0 ? features.join(', ') : 'nenhuma marcada',
    prazo: DEADLINES.find((d) => d.id === input.deadline)?.label ?? input.deadline,
    observacoes: input.notes || 'nenhuma',
    codigo_do_pedido: code,
    _subject: `[Orçamento] ${input.company} — ${kind}`,
  })
}

/**
 * Mesmo padrão do contato: e-mail (com o código do pedido) e cópia no painel EM PARALELO.
 * Sucesso se pelo menos um canal funcionou.
 */
export async function submitQuote(input: QuoteInput): Promise<SubmitResult> {
  const [email, storage] = await Promise.allSettled([
    sendQuoteEmail(CONTACT_INBOX, input, encodeQuote(input)),
    getPublicBackend().createQuote(input),
  ])

  const result = { emailSent: email.status === 'fulfilled', stored: storage.status === 'fulfilled' }
  if (!result.emailSent && !result.stored) {
    throw new Error('Não foi possível enviar o pedido por nenhum canal')
  }
  return result
}
