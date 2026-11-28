export type ProjectKindId = 'landing' | 'site' | 'loja' | 'sistema' | 'app'

export type DeadlineId = 'flexivel' | 'normal' | 'urgente'

/** Pedido de orçamento preenchido pelo cliente (sem preços). */
export interface QuoteInput {
  name: string
  company: string
  email: string
  /** WhatsApp ou telefone; vazio quando não informado. */
  phone: string
  segment: string
  kind: ProjectKindId
  /** Ids de QuoteFeature (src/content/quote-catalog.ts). */
  features: string[]
  deadline: DeadlineId
  notes: string
}

export interface QuoteRequest extends QuoteInput {
  id: string
  createdAt: string
}

/** Material que o cliente precisa entregar para o projeto começar. */
export interface ClientAsset {
  id: string
  label: string
  detail: string
}

interface QuoteOption {
  id: string
  label: string
  /** Frase curta mostrada ao cliente. */
  description: string
  /** Semanas de desenvolvimento estimadas. */
  weeks: number
  /** Ids de ClientAsset que esta escolha exige. */
  assets: string[]
  /** Slugs de projetos do portfólio que já resolvem algo parecido. */
  references: string[]
  /** Diretriz técnica que entra no prompt de criação (só no painel). */
  directive: string
}

export interface ProjectKind extends QuoteOption {}

export interface QuoteFeature extends QuoteOption {
  /** 1 = entra na primeira versão; 2 = pode vir numa segunda etapa. */
  stage: 1 | 2
}

export interface FeatureGroup {
  id: string
  label: string
  features: QuoteFeature[]
}
