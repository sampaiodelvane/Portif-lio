import { describe, expect, it } from 'vitest'
import { buildRoadmap, formatWeeks, pickReferences, suggestReferences } from '@/lib/quote-plan'

const assetIds = (features: string[], kind: 'landing' | 'loja' = 'loja') =>
  buildRoadmap({ kind, features, deadline: 'normal' }).assets.map((asset) => asset.id)

describe('buildRoadmap — o que pedir ao cliente', () => {
  it('soma os materiais do tipo e das funcionalidades, sem repetir', () => {
    const ids = assetIds(['catalogo', 'carrinho', 'pedido-whatsapp'])

    expect(ids).toEqual(expect.arrayContaining(['logo', 'cores', 'produtos', 'fotos-produtos']))
    expect(ids).toContain('whatsapp')
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('pede base de conhecimento e tom de voz para a IA por voz', () => {
    expect(assetIds(['ia-voz'], 'landing')).toEqual(expect.arrayContaining(['base-ia', 'tom-voz']))
  })

  it('não pede logotipo nem cores quando a identidade visual será criada', () => {
    const ids = assetIds(['identidade'], 'landing')

    expect(ids).not.toContain('logo')
    expect(ids).not.toContain('cores')
    expect(ids).toContain('referencias')
  })
})

describe('buildRoadmap — prazos', () => {
  it('monta as 5 fases e uma estimativa com folga', () => {
    const roadmap = buildRoadmap({ kind: 'landing', features: [], deadline: 'flexivel' })

    expect(roadmap.phases.map((phase) => phase.id)).toEqual([
      'materiais',
      'prototipo',
      'desenvolvimento',
      'testes',
      'publicacao',
    ])
    // 1 + 1 + 1,5 + 1 + 1 = 5,5 → 6 a 7 semanas
    expect(roadmap.minWeeks).toBe(6)
    expect(roadmap.maxWeeks).toBe(7)
  })

  it('mais funcionalidades aumentam o desenvolvimento e os testes', () => {
    const simple = buildRoadmap({ kind: 'sistema', features: [], deadline: 'normal' })
    const full = buildRoadmap({
      kind: 'sistema',
      features: ['login', 'painel', 'relatorios', 'financeiro'],
      deadline: 'normal',
    })

    expect(full.minWeeks).toBeGreaterThan(simple.minWeeks)
    expect(full.phases[3]?.weeks).toBeGreaterThanOrEqual(simple.phases[3]?.weeks ?? 0)
  })

  it('oferece entrega em etapas só quando há funcionalidades de segunda etapa', () => {
    const onlyEssential = buildRoadmap({ kind: 'loja', features: ['carrinho'], deadline: 'normal' })
    const withLater = buildRoadmap({
      kind: 'loja',
      features: ['carrinho', 'ia-voz'],
      deadline: 'urgente',
    })

    expect(onlyEssential.plans.map((plan) => plan.id)).toEqual(['completa'])
    const staged = withLater.plans.find((plan) => plan.id === 'etapas')
    expect(staged?.steps[1]?.items).toEqual(['Atendente com IA por voz'])
    expect(staged?.steps[0]?.weeks).toBeLessThan(withLater.plans[0]?.totalWeeks ?? 0)
    expect(withLater.urgent).toBe(true)
  })

  it('ignora funcionalidades desconhecidas', () => {
    const roadmap = buildRoadmap({ kind: 'site', features: ['nao-existe'], deadline: 'normal' })
    expect(roadmap.features).toHaveLength(0)
  })
})

describe('suggestReferences', () => {
  it('prioriza o projeto que resolve o tipo e mais funcionalidades', () => {
    const [best] = suggestReferences({ kind: 'sistema', features: ['ia-voz', 'relatorios', 'pdf'] })

    expect(best?.project.slug).toBe('gestao-vendas-monitoramento')
    expect(best?.reasons).toContain('atendente com ia por voz')
  })

  it('não sugere projetos sem nenhuma relação com o pedido', () => {
    const slugs = suggestReferences({ kind: 'loja', features: ['carrinho'] }).map(
      (s) => s.project.slug,
    )
    expect(slugs).not.toContain('terravis')
  })
})

describe('pickReferences', () => {
  it('pega o melhor projeto e só acrescenta quem cobre algo novo', () => {
    const picked = pickReferences(
      suggestReferences({ kind: 'loja', features: ['carrinho', 'ia-voz'] }),
    )

    // Higienização cobre loja + carrinho; Adega Bordô repetiria isso; a IA por voz só existe na Gestão.
    expect(picked).toEqual(['empresa-de-higienizacao', 'gestao-vendas-monitoramento'])
  })

  it('sem nenhuma sugestão, não escolhe nada', () => {
    expect(pickReferences([])).toEqual([])
  })
})

describe('formatWeeks', () => {
  it('usa singular, plural e vírgula decimal', () => {
    expect(formatWeeks(1)).toBe('1 semana')
    expect(formatWeeks(2.5)).toBe('2,5 semanas')
  })
})

describe('opções novas do checklist', () => {
  it('avaliações reais pedem as avaliações que o cliente já tem', () => {
    expect(assetIds(['avaliacoes-reais'], 'landing')).toContain('avaliacoes')
  })

  it('dispositivo com sensor pede os requisitos e sugere o Elo Seguro como base', () => {
    expect(assetIds(['dispositivo-iot'], 'loja')).toContain('dispositivo')
    const [best] = suggestReferences({
      kind: 'app',
      features: ['qr-code', 'alertas', 'localizacao', 'dispositivo-iot'],
    })
    expect(best?.project.slug).toBe('elo-seguro')
  })
})
