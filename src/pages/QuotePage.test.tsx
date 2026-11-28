import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CONTACT_INBOX } from '@/content/contact-inbox'
import { decodeQuote } from '@/lib/quote-code'
import { DEMO_KEYS, readStored } from '@/test/demo-backend'
import { jsonResponse, mockFetch } from '@/test/github-fixtures'
import { renderRoute } from '@/test/render-route'
import type { QuoteRequest } from '@/types/quote'

async function openForm() {
  const user = userEvent.setup()
  const view = renderRoute('/orcamento')
  await screen.findByRole('heading', { level: 1, name: 'Monte o seu projeto' })
  return { user, ...view }
}

async function fillAboutYou(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Seu nome'), 'Joana Araújo')
  await user.type(screen.getByLabelText('Empresa ou projeto'), 'Doceria Pão & Mel')
  await user.type(screen.getByLabelText('E-mail'), 'joana@exemplo.com')
}

const submit = () => screen.getByRole('button', { name: /enviar e ver o roteiro|enviando/i })
const storedQuotes = () => readStored<QuoteRequest[]>(DEMO_KEYS.quotes) ?? []

describe('QuotePage — formulário', () => {
  it('exige dados de contato, tipo de projeto e prazo', async () => {
    const { user } = await openForm()

    await user.click(submit())

    expect(await screen.findByText('Informe seu nome (mínimo 2 letras)')).toBeInTheDocument()
    expect(screen.getByText('Informe o nome da empresa ou do projeto')).toBeInTheDocument()
    expect(screen.getByText('Escolha o tipo de projeto')).toBeInTheDocument()
    expect(screen.getByText('Escolha o prazo desejado')).toBeInTheDocument()
    expect(storedQuotes()).toHaveLength(0)
  })

  it('conta as funcionalidades marcadas', async () => {
    const { user } = await openForm()

    await user.click(screen.getByRole('checkbox', { name: /Carrinho persistente/ }))
    await user.click(screen.getByRole('checkbox', { name: /Atendente com IA por voz/ }))

    expect(screen.getByText('2 funcionalidades marcadas')).toBeInTheDocument()
  })
})

describe('QuotePage — envio e próximo passo', () => {
  it('envia o pedido e mostra o roteiro com materiais, fases e planos', async () => {
    const fetchMock = mockFetch([
      { match: /formsubmit/, respond: () => jsonResponse({ success: 'true' }) },
    ])
    const { user, router } = await openForm()
    await fillAboutYou(user)
    await user.click(screen.getByRole('radio', { name: /Loja virtual/ }))
    await user.click(screen.getByRole('checkbox', { name: /Carrinho persistente/ }))
    await user.click(screen.getByRole('checkbox', { name: /Atendente com IA por voz/ }))
    await user.click(screen.getByRole('radio', { name: 'O quanto antes' }))

    await user.click(submit())

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Roteiro do projeto Doceria Pão & Mel',
      }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/orcamento/roteiro')

    // Materiais pedidos de acordo com as escolhas
    const materials = screen.getByRole('region', { name: 'O que vou precisar de você' })
    expect(within(materials).getByText('Lista de produtos ou serviços')).toBeInTheDocument()
    expect(within(materials).getByText('Base de conhecimento para a IA')).toBeInTheDocument()
    expect(within(materials).getByText('Cores dominantes da marca')).toBeInTheDocument()

    // Fases, prazos e a recomendação de etapas para quem tem pressa
    expect(screen.getByText('Publicação e treinamento')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Entrega em etapas' })).toBeInTheDocument()
    expect(screen.getByText(/recomendo a entrega em etapas/)).toBeInTheDocument()

    // E-mail com o código do pedido + cópia no painel
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe(`https://formsubmit.co/ajax/${encodeURIComponent(CONTACT_INBOX)}`)
    const body = JSON.parse(String(init.body))
    expect(body._subject).toBe('[Orçamento] Doceria Pão & Mel — Loja virtual')
    expect(decodeQuote(body.codigo_do_pedido)?.features).toEqual(['carrinho', 'ia-voz'])
    expect(storedQuotes()[0]).toMatchObject({ company: 'Doceria Pão & Mel', kind: 'loja' })
  })

  it('roteiro sem pedido anterior convida a montar um', async () => {
    renderRoute('/orcamento/roteiro')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Nenhum pedido por aqui' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Montar orçamento' })).toHaveAttribute(
      'href',
      '/orcamento',
    )
  })
})
