import { describe, expect, it } from 'vitest'
import { PORTFOLIO_PROJECTS } from '@/content/projects'
import { ALL_FEATURES, BASE_ASSETS, CLIENT_ASSETS, PROJECT_KINDS } from '@/content/quote-catalog'

const options = [...PROJECT_KINDS, ...ALL_FEATURES]
const slugs = new Set(PORTFOLIO_PROJECTS.map((project) => project.slug))

describe('catálogo do orçamento', () => {
  it('não repete ids entre tipos e funcionalidades', () => {
    const ids = options.map((option) => option.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('só pede materiais que existem na lista de materiais', () => {
    for (const id of [...BASE_ASSETS, ...options.flatMap((option) => option.assets)]) {
      expect(CLIENT_ASSETS[id], `material "${id}"`).toBeDefined()
      expect(CLIENT_ASSETS[id]?.id).toBe(id)
    }
  })

  it('só aponta para projetos que estão no portfólio', () => {
    for (const option of options) {
      for (const slug of option.references) {
        expect(slugs.has(slug), `${option.id} → ${slug}`).toBe(true)
      }
    }
  })

  it('tem prazo positivo, descrição e diretriz em toda opção', () => {
    for (const option of options) {
      expect(option.weeks, option.id).toBeGreaterThan(0)
      expect(option.description.length, option.id).toBeGreaterThan(10)
      expect(option.directive.length, option.id).toBeGreaterThan(10)
    }
  })
})
