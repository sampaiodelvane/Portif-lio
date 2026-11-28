import { PORTFOLIO_PROJECTS } from '@/content/projects'
import { DEADLINES } from '@/content/quote-catalog'
import { buildRoadmap, formatWeeks, suggestReferences } from '@/lib/quote-plan'
import type { QuoteInput } from '@/types/quote'

export interface PromptOptions {
  /** Slugs dos projetos do portfólio que servem de base. */
  referenceSlugs: string[]
  brandColors: string
  /** Ids de ClientAsset já entregues pelo cliente. */
  receivedAssets: string[]
  extraDirectives: string
}

/**
 * Monta o prompt para criar o projeto do cliente com o Claude Code, partindo de um projeto
 * do portfólio. Não leva nome de contato, e-mail nem telefone do cliente: só o necessário
 * para construir.
 */
export function buildProjectPrompt(quote: QuoteInput, options: PromptOptions): string {
  const roadmap = buildRoadmap(quote)
  const suggestions = suggestReferences(quote)
  const deadline = DEADLINES.find((d) => d.id === quote.deadline)?.label ?? 'não informado'
  const references = options.referenceSlugs
    .map((slug) => PORTFOLIO_PROJECTS.find((project) => project.slug === slug))
    .filter((project) => project !== undefined)
  const received = new Set(options.receivedAssets)
  const createsIdentity = roadmap.features.some((feature) => feature.id === 'identidade')

  const lines: string[] = [
    `# Novo projeto: ${quote.company} — ${roadmap.kind.label}`,
    '',
    'Você vai criar um projeto novo partindo de projetos meus que já existem. Trabalhe em fases e só execute cada fase depois da minha aprovação.',
    '',
    '## Cliente',
    `- Empresa: ${quote.company}`,
    `- Segmento: ${quote.segment || 'não informado'}`,
    `- Prazo desejado: ${deadline}`,
    `- Observações do cliente: ${quote.notes || 'nenhuma'}`,
    '',
    '## Projeto-base para copiar e adaptar',
  ]

  if (references.length === 0) {
    lines.push('- Nenhum: começar do zero com Vite, React e TypeScript.')
  } else {
    for (const project of references) {
      const reasons = suggestions.find((s) => s.project.slug === project.slug)?.reasons ?? []
      const origin =
        project.visibility === 'private'
          ? 'projeto privado: use a cópia local e peça o caminho se não encontrar'
          : `repositório \`${project.repoName}\``
      lines.push(
        `- **${project.title}** (${origin}; stack: ${project.stack.join(', ')}): ${project.summary}`,
      )
      if (reasons.length > 0) lines.push(`  - Reaproveitar: ${reasons.join('; ')}.`)
    }
    lines.push(
      '',
      'Copie a estrutura do projeto-base para um repositório novo, remova textos, dados e marca do cliente anterior e mantenha só o que serve ao escopo abaixo.',
    )
  }

  lines.push('', '## Escopo', `- ${roadmap.kind.label}: ${roadmap.kind.directive}`)
  for (const feature of roadmap.features) {
    lines.push(`- ${feature.label}: ${feature.directive}`)
  }

  lines.push(
    '',
    '## Identidade visual',
    `- Cores da marca: ${options.brandColors.trim() || 'pendentes (aguardar o cliente)'}`,
  )
  if (createsIdentity) lines.push('- Logotipo: será criado na fase de identidade visual.')
  lines.push(
    '- Visual sóbrio e profissional: nada de neon, brilho colorido, gradiente roxo/azul ou cara de template de IA.',
    '- Contraste AA, foco visível e layout pensado primeiro para o celular.',
    '',
    '## Materiais do cliente',
  )
  for (const asset of roadmap.assets) {
    lines.push(
      received.has(asset.id)
        ? `- [x] ${asset.label} — recebido`
        : `- [ ] ${asset.label} — pendente (${asset.detail})`,
    )
  }
  lines.push(
    'Onde faltar material, use marcadores como [FOTO: fachada] ou [TEXTO: sobre a empresa]. Nunca invente textos, preços ou depoimentos.',
    '',
    '## Diretrizes de engenharia (harness)',
    '- Crie um CLAUDE.md com stack, camadas, nomes de arquivo, identidade visual e regras de segurança deste projeto, e siga-o em toda sessão.',
    '- Nunca versione .env: só um .env.example com as chaves vazias.',
    '- Conventional Commits e uma branch por funcionalidade; merge na main só com lint, typecheck, testes e build verdes.',
    '- Testes automáticos para as regras de negócio (validações, cálculos e permissões).',
    '- Com login ou dados de clientes: regras de acesso no banco (RLS) e política de privacidade (LGPD).',
    '- Meta de desempenho: Lighthouse mobile acima de 80.',
    '',
    '## Roadmap',
  )
  roadmap.phases.forEach((phase, index) => {
    lines.push(`${index + 1}. ${phase.title} — ${formatWeeks(phase.weeks)}`)
  })
  lines.push(`Total estimado: ${roadmap.minWeeks} a ${roadmap.maxWeeks} semanas.`)

  const extra = options.extraDirectives.trim()
  if (extra) lines.push('', '## Diretrizes extras', extra)

  lines.push(
    '',
    '## Primeira tarefa',
    'Leia o projeto-base, liste o que será reaproveitado, adaptado e criado do zero, e proponha o plano da fase 1. Não escreva código antes da minha aprovação.',
  )
  return lines.join('\n')
}
