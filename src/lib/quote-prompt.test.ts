import { describe, expect, it } from 'vitest'
import { buildProjectPrompt, type PromptOptions } from '@/lib/quote-prompt'
import type { QuoteInput } from '@/types/quote'

const quote: QuoteInput = {
  name: 'Carlos Lima',
  company: 'Segura Já Alarmes',
  email: 'carlos@seguraja.com',
  phone: '11988887777',
  segment: 'Segurança eletrônica',
  kind: 'sistema',
  features: ['ia-voz', 'pdf', 'identidade'],
  deadline: 'normal',
  notes: '',
}

const options: PromptOptions = {
  referenceSlugs: ['gestao-vendas-monitoramento'],
  brandColors: '#0F3D5E e #F2B705',
  receivedAssets: ['textos'],
  extraDirectives: 'Usar Supabase.',
}

describe('buildProjectPrompt', () => {
  const prompt = buildProjectPrompt(quote, options)

  it('parte do projeto do portfólio escolhido, com repositório e o que reaproveitar', () => {
    expect(prompt).toContain('# Novo projeto: Segura Já Alarmes — Sistema web')
    expect(prompt).toContain('projeto privado de cliente: use a cópia local')
    expect(prompt).toContain('Reaproveitar: base de sistema web; atendente com ia por voz')
  })

  it('traz o escopo, as cores, os materiais e o roadmap', () => {
    expect(prompt).toContain('- Atendente com IA por voz: Interface por voz com IA')
    expect(prompt).toContain('Cores da marca: #0F3D5E e #F2B705')
    expect(prompt).toContain('Logotipo: será criado na fase de identidade visual.')
    expect(prompt).toContain('- [x] Textos sobre a empresa — recebido')
    expect(prompt).toContain('- [ ] Perfis de acesso — pendente')
    expect(prompt).toMatch(/1\. Materiais e alinhamento — 1 semana/)
    expect(prompt).toContain('## Diretrizes extras\nUsar Supabase.')
  })

  it('carrega as regras do harness e pede plano antes de código', () => {
    expect(prompt).toContain('Crie um CLAUDE.md')
    expect(prompt).toContain('Nunca versione .env')
    expect(prompt).toContain('Não escreva código antes da minha aprovação.')
  })

  it('não expõe dados pessoais do contato', () => {
    expect(prompt).not.toContain('Carlos')
    expect(prompt).not.toContain('carlos@seguraja.com')
    expect(prompt).not.toContain('11988887777')
  })

  it('sem projeto-base, manda começar do zero e omite seções vazias', () => {
    const blank = buildProjectPrompt(
      { ...quote, features: [] },
      { referenceSlugs: [], brandColors: '', receivedAssets: [], extraDirectives: '' },
    )
    expect(blank).toContain('Nenhum: começar do zero')
    expect(blank).toContain('Cores da marca: pendentes')
    expect(blank).not.toContain('Diretrizes extras')
  })
})
