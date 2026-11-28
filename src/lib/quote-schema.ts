import * as z from 'zod/mini'
import { requiredEmail } from '@/lib/contact-schema'

// Mesmos limites da tabela quote_requests (supabase/migrations).
export const QUOTE_LIMITS = {
  name: { min: 2, max: 80 },
  company: { min: 2, max: 100 },
  phone: { max: 20 },
  segment: { max: 80 },
  notes: { max: 1500 },
} as const

const KIND_IDS = ['landing', 'site', 'loja', 'sistema', 'app'] as const
const DEADLINE_IDS = ['flexivel', 'normal', 'urgente'] as const

const text = (max: number, tooLong: string) => z.string().check(z.trim(), z.maxLength(max, tooLong))

export const quoteSchema = z.object({
  name: z
    .string()
    .check(
      z.trim(),
      z.minLength(QUOTE_LIMITS.name.min, 'Informe seu nome (mínimo 2 letras)'),
      z.maxLength(QUOTE_LIMITS.name.max, 'Nome muito longo (máximo 80 caracteres)'),
    ),
  company: z
    .string()
    .check(
      z.trim(),
      z.minLength(QUOTE_LIMITS.company.min, 'Informe o nome da empresa ou do projeto'),
      z.maxLength(QUOTE_LIMITS.company.max, 'Nome muito longo (máximo 100 caracteres)'),
    ),
  email: requiredEmail('Informe seu e-mail'),
  phone: text(QUOTE_LIMITS.phone.max, 'Telefone muito longo'),
  segment: text(QUOTE_LIMITS.segment.max, 'Segmento muito longo (máximo 80 caracteres)'),
  kind: z.enum(KIND_IDS, { error: 'Escolha o tipo de projeto' }),
  features: z.array(z.string()),
  deadline: z.enum(DEADLINE_IDS, { error: 'Escolha o prazo desejado' }),
  notes: text(QUOTE_LIMITS.notes.max, 'Texto muito longo (máximo 1500 caracteres)'),
  // Honeypot: invisível para pessoas; bots preenchem.
  website: z.optional(z.string()),
})

export type QuoteFormInput = z.input<typeof quoteSchema>
export type QuoteFormValues = z.output<typeof quoteSchema>
