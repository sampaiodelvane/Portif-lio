import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { encodeQuote } from '@/lib/quote-code'
import { resetAdminBackendForTests } from '@/services/backend'
import { DEMO_KEYS, readStored, seedDemoSession } from '@/test/demo-backend'
import { renderRoute } from '@/test/render-route'
import type { QuoteInput, QuoteRequest } from '@/types/quote'

const quote: QuoteInput = {
  name: 'Carlos Lima',
  company: 'Segura Já Alarmes',
  email: 'carlos@seguraja.com',
  phone: '',
  segment: 'Segurança eletrônica',
  kind: 'sistema',
  features: ['ia-voz', 'relatorios'],
  deadline: 'normal',
  notes: 'Hoje usamos planilhas.',
}

function seedQuotes(quotes: QuoteRequest[]) {
  localStorage.setItem(DEMO_KEYS.quotes, JSON.stringify(quotes))
}

async function openPage() {
  resetAdminBackendForTests()
  seedDemoSession()
  const user = userEvent.setup()
  const view = renderRoute('/admin/orcamentos')
  await screen.findByRole('heading', { level: 1, name: 'Orçamentos' })
  return { user, ...view }
}

const promptText = () =>
  (screen.getByRole('textbox', { name: 'Prompt para o Claude Code' }) as HTMLTextAreaElement).value

describe('AdminQuotesPage', () => {
  it('é área restrita: sem sessão, vai para o login', async () => {
    resetAdminBackendForTests()
    const { router } = renderRoute('/admin/orcamentos')

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
  })

  it('abre um pedido salvo e monta o prompt com o projeto-base sugerido', async () => {
    seedQuotes([{ ...quote, id: 'q1', createdAt: '2026-11-20T12:00:00Z' }])
    const { user } = await openPage()

    await user.click(await screen.findByRole('button', { name: /^Segura Já Alarmes/ }))

    expect(screen.getByRole('heading', { level: 2, name: 'Segura Já Alarmes' })).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: /Gestão de Vendas e Serviços/ })).toBeChecked()
    expect(promptText()).toContain('projeto privado de cliente: use a cópia local')
    expect(promptText()).not.toContain('carlos@seguraja.com')
  })

  it('materiais recebidos, cores e diretrizes entram no prompt, que pode ser copiado', async () => {
    seedQuotes([{ ...quote, id: 'q1', createdAt: '2026-11-20T12:00:00Z' }])
    const { user } = await openPage()
    await user.click(await screen.findByRole('button', { name: /^Segura Já Alarmes/ }))

    const received = screen.getByRole('group', { name: 'Materiais recebidos' })
    await user.click(within(received).getByRole('checkbox', { name: 'Logotipo' }))
    await user.type(screen.getByLabelText('Cores da marca'), '#0F3D5E')
    await user.type(screen.getByLabelText('Diretrizes extras'), 'Usar Supabase.')

    expect(promptText()).toContain('- [x] Logotipo — recebido')
    expect(promptText()).toContain('Cores da marca: #0F3D5E')
    expect(promptText()).toContain('Usar Supabase.')

    await user.click(screen.getByRole('button', { name: 'Copiar prompt' }))

    expect(await screen.findByText(/Prompt copiado/)).toBeInTheDocument()
    expect(await navigator.clipboard.readText()).toContain('# Novo projeto: Segura Já Alarmes')
  })

  it('abre o pedido pelo código do e-mail e recusa código inválido', async () => {
    const { user } = await openPage()
    const field = screen.getByLabelText('Abrir pelo código do e-mail')

    await user.type(field, 'ORC1.invalido')
    await user.click(screen.getByRole('button', { name: 'Abrir pedido' }))
    expect(screen.getByText(/Código inválido/)).toBeInTheDocument()

    await user.clear(field)
    await user.click(field)
    await user.paste(encodeQuote(quote))
    await user.click(screen.getByRole('button', { name: 'Abrir pedido' }))

    expect(screen.getByRole('heading', { level: 2, name: 'Segura Já Alarmes' })).toBeInTheDocument()
  })

  it('exclui um pedido depois de confirmar', async () => {
    seedQuotes([{ ...quote, id: 'q1', createdAt: '2026-11-20T12:00:00Z' }])
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const { user } = await openPage()

    await user.click(
      await screen.findByRole('button', { name: 'Excluir pedido de Segura Já Alarmes' }),
    )

    await waitFor(() => expect(readStored<QuoteRequest[]>(DEMO_KEYS.quotes)).toEqual([]))
    expect(screen.queryByRole('button', { name: /^Segura Já Alarmes/ })).not.toBeInTheDocument()
  })
})
