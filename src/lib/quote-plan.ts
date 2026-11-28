import { PORTFOLIO_PROJECTS } from '@/content/projects'
import { ALL_FEATURES, BASE_ASSETS, CLIENT_ASSETS, findKind } from '@/content/quote-catalog'
import type { PortfolioProject } from '@/types/portfolio'
import type { ClientAsset, ProjectKind, QuoteFeature, QuoteInput } from '@/types/quote'

export interface RoadmapPhase {
  id: string
  title: string
  description: string
  weeks: number
}

export interface DeliveryStep {
  label: string
  weeks: number
  items: string[]
}

export interface DeliveryPlan {
  id: 'completa' | 'etapas'
  title: string
  description: string
  steps: DeliveryStep[]
  totalWeeks: number
}

export interface Roadmap {
  kind: ProjectKind
  features: QuoteFeature[]
  assets: ClientAsset[]
  phases: RoadmapPhase[]
  plans: DeliveryPlan[]
  /** Estimativa (arredondada para cima) e teto com 25% de folga. */
  minWeeks: number
  maxWeeks: number
  urgent: boolean
}

export interface ReferenceSuggestion {
  project: PortfolioProject
  /** O que o projeto já resolve deste pedido (tipo e funcionalidades). */
  reasons: string[]
  score: number
}

type RoadmapInput = Pick<QuoteInput, 'kind' | 'features' | 'deadline'>

/** Arredonda para cima em meias semanas (1,2 → 1,5). */
const roundUpHalf = (weeks: number) => Math.ceil(weeks * 2) / 2
const sumWeeks = (features: QuoteFeature[]) => features.reduce((total, f) => total + f.weeks, 0)
/** Testes ≈ 20% do desenvolvimento, nunca menos de 1 semana. */
const testWeeks = (devWeeks: number) => Math.max(1, roundUpHalf(devWeeks * 0.2))

export function formatWeeks(weeks: number): string {
  const value = weeks.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
  return `${value} ${weeks <= 1 ? 'semana' : 'semanas'}`
}

/** Funcionalidades escolhidas na ordem do catálogo (ids desconhecidos são ignorados). */
export function selectFeatures(ids: string[]): QuoteFeature[] {
  const chosen = new Set(ids)
  return ALL_FEATURES.filter((feature) => chosen.has(feature.id))
}

/** O que pedir ao cliente: base + tipo de projeto + funcionalidades, sem repetição. */
export function collectAssets(kind: ProjectKind, features: QuoteFeature[]): ClientAsset[] {
  const createsIdentity = features.some((feature) => feature.id === 'identidade')
  const ids = new Set<string>([
    ...BASE_ASSETS,
    ...kind.assets,
    ...features.flatMap((f) => f.assets),
  ])
  // Logo e cores serão criados no projeto: não faz sentido pedir ao cliente.
  if (createsIdentity) {
    ids.delete('logo')
    ids.delete('cores')
  }
  return [...ids].map((id) => CLIENT_ASSETS[id]).filter((asset) => asset !== undefined)
}

function requireKind(id: string): ProjectKind {
  const kind = findKind(id)
  // Entrada sempre validada pelo quoteSchema; chegar aqui é erro de programação.
  if (!kind) throw new Error(`Tipo de projeto desconhecido: ${id}`)
  return kind
}

export function buildRoadmap(input: RoadmapInput): Roadmap {
  const kind = requireKind(input.kind)
  const features = selectFeatures(input.features)
  const identity = features.find((feature) => feature.id === 'identidade')
  const buildable = features.filter((feature) => feature.id !== 'identidade')

  const designWeeks = 1 + (identity?.weeks ?? 0)
  const devWeeks = roundUpHalf(kind.weeks + sumWeeks(buildable))
  const phases: RoadmapPhase[] = [
    {
      id: 'materiais',
      title: 'Materiais e alinhamento',
      description:
        'Você envia os materiais do checklist e alinhamos objetivo, público e prioridades.',
      weeks: 1,
    },
    {
      id: 'prototipo',
      title: identity ? 'Identidade visual e protótipo' : 'Protótipo das telas',
      description: identity
        ? 'Criação do logotipo e das cores, depois o desenho das telas principais para sua aprovação.'
        : 'Desenho das telas principais com a sua marca, para aprovar o visual antes de programar.',
      weeks: designWeeks,
    },
    {
      id: 'desenvolvimento',
      title: 'Desenvolvimento',
      description:
        buildable.length > 0
          ? `${kind.label} com ${buildable.length} ${buildable.length === 1 ? 'funcionalidade' : 'funcionalidades'}, com entregas parciais para você acompanhar.`
          : `${kind.label}, com entregas parciais para você acompanhar.`,
      weeks: devWeeks,
    },
    {
      id: 'testes',
      title: 'Testes e ajustes',
      description: 'Testes no celular e no computador, correções e a sua revisão final.',
      weeks: testWeeks(devWeeks),
    },
    {
      id: 'publicacao',
      title: 'Publicação e treinamento',
      description: 'Projeto no ar no seu domínio e treinamento para você usar no dia a dia.',
      weeks: 1,
    },
  ]
  const total = phases.reduce((sum, phase) => sum + phase.weeks, 0)

  const plans: DeliveryPlan[] = [
    {
      id: 'completa',
      title: 'Entrega completa',
      description: 'Tudo o que foi escolhido vai ao ar de uma vez.',
      steps: [
        {
          label: 'Lançamento',
          weeks: total,
          items: [kind.label, ...features.map((feature) => feature.label)],
        },
      ],
      totalWeeks: total,
    },
  ]

  const later = buildable.filter((feature) => feature.stage === 2)
  const first = features.filter((feature) => !later.includes(feature))
  if (later.length > 0) {
    const firstDev = roundUpHalf(kind.weeks + sumWeeks(first.filter((f) => f !== identity)))
    const firstWeeks = 1 + designWeeks + firstDev + testWeeks(firstDev) + 1
    const laterDev = roundUpHalf(sumWeeks(later))
    const laterWeeks = laterDev + testWeeks(laterDev)
    plans.push({
      id: 'etapas',
      title: 'Entrega em etapas',
      description: 'O essencial vai ao ar antes; o restante chega numa segunda etapa.',
      steps: [
        {
          label: 'Etapa 1 — primeira versão no ar',
          weeks: firstWeeks,
          items: [kind.label, ...first.map((feature) => feature.label)],
        },
        {
          label: 'Etapa 2 — evolução',
          weeks: laterWeeks,
          items: later.map((feature) => feature.label),
        },
      ],
      totalWeeks: firstWeeks + laterWeeks,
    })
  }

  return {
    kind,
    features,
    assets: collectAssets(kind, features),
    phases,
    plans,
    minWeeks: Math.ceil(total),
    maxWeeks: Math.ceil(total * 1.25),
    urgent: input.deadline === 'urgente',
  }
}

/** Projetos do portfólio que já resolvem partes do pedido, do mais útil ao menos útil. */
export function suggestReferences(
  input: Pick<QuoteInput, 'kind' | 'features'>,
  projects: PortfolioProject[] = PORTFOLIO_PROJECTS,
): ReferenceSuggestion[] {
  const kind = findKind(input.kind)
  const features = selectFeatures(input.features)

  return projects
    .map((project) => {
      const reasons: string[] = []
      let score = 0
      if (kind?.references.includes(project.slug)) {
        score += 2
        reasons.push(`base de ${kind.label.toLowerCase()}`)
      }
      for (const feature of features) {
        if (feature.references.includes(project.slug)) {
          score += 1
          reasons.push(feature.label.toLowerCase())
        }
      }
      return { project, reasons, score }
    })
    .filter((suggestion) => suggestion.score > 0)
    .sort((a, b) => b.score - a.score)
}

/**
 * Pré-seleção do painel: o melhor projeto e, depois, só os que cobrem algo que os anteriores
 * ainda não cobrem (ex.: a IA por voz que só existe em um projeto). Evita bases repetidas.
 */
export function pickReferences(suggestions: ReferenceSuggestion[]): string[] {
  const covered = new Set<string>()
  const picked: string[] = []
  for (const suggestion of suggestions) {
    const adds = suggestion.reasons.filter((reason) => !covered.has(reason))
    if (picked.length === 0 || adds.length > 0) {
      picked.push(suggestion.project.slug)
      for (const reason of suggestion.reasons) covered.add(reason)
    }
  }
  return picked
}
