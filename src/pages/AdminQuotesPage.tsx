import { Trash2 } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { AdminNav } from '@/components/dashboard/AdminNav'
import { PromptBuilder } from '@/components/dashboard/PromptBuilder'
import { PageHeading } from '@/components/PageHeading'
import { inputClass } from '@/components/ui/FormField'
import { findKind } from '@/content/quote-catalog'
import { useAdminQuotes, useDeleteQuote } from '@/hooks/useAdmin'
import { useAuth } from '@/hooks/useAuth'
import { decodeQuote } from '@/lib/quote-code'
import type { QuoteInput } from '@/types/quote'

interface Selection {
  /** Muda a cada pedido aberto: recria o montador do zero. */
  key: string
  quote: QuoteInput
}

const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

export default function AdminQuotesPage() {
  const { mode } = useAuth()
  const quotes = useAdminQuotes()
  const deleteQuote = useDeleteQuote()
  const [selection, setSelection] = useState<Selection | null>(null)
  const [code, setCode] = useState('')
  const [codeInvalid, setCodeInvalid] = useState(false)

  function openCode(event: FormEvent) {
    event.preventDefault()
    const quote = decodeQuote(code)
    setCodeInvalid(!quote)
    if (quote) {
      setSelection({ key: `codigo-${Date.now()}`, quote })
      setCode('')
    }
  }

  function remove(id: string, company: string) {
    if (!window.confirm(`Excluir o pedido de ${company}?`)) return
    deleteQuote.mutate(id)
    if (selection?.key === id) setSelection(null)
  }

  const list = quotes.data ?? []

  return (
    <>
      <title>Orçamentos · Painel · Portfólio</title>
      <meta name="robots" content="noindex" />
      <PageHeading
        eyebrow={mode === 'local' ? 'Painel · modo demonstração' : 'Painel'}
        title="Orçamentos"
      >
        Abra um pedido, escolha os projetos-base e copie o prompt pronto para o Claude Code.
      </PageHeading>
      <AdminNav />

      <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
        <aside className="flex flex-col gap-8">
          <section aria-labelledby="lista-pedidos" className="flex flex-col gap-3">
            <h2 id="lista-pedidos" className="font-serif text-2xl">
              Pedidos
            </h2>
            {quotes.isPending && <p className="text-sm text-muted">Carregando pedidos…</p>}
            {quotes.isError && (
              <p role="alert" className="text-sm text-accent">
                Não foi possível carregar os pedidos.
              </p>
            )}
            {quotes.isSuccess && list.length === 0 && (
              <p className="text-sm text-muted">
                Nenhum pedido salvo aqui. Os pedidos também chegam por e-mail, com um código para
                colar abaixo.
              </p>
            )}
            <ul className="flex flex-col gap-2">
              {list.map((quote) => (
                <li
                  key={quote.id}
                  className={`flex items-start justify-between gap-2 rounded-md border p-3 ${
                    selection?.key === quote.id ? 'border-ink' : 'border-line'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelection({ key: quote.id, quote })}
                    className="flex flex-1 flex-col items-start gap-0.5 text-left"
                  >
                    <span className="font-medium">{quote.company}</span>
                    <span className="text-sm text-muted">
                      {findKind(quote.kind)?.label} · {dateFormat.format(new Date(quote.createdAt))}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(quote.id, quote.company)}
                    aria-label={`Excluir pedido de ${quote.company}`}
                    className="rounded-md p-1.5 text-muted hover:bg-surface hover:text-ink"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <form onSubmit={openCode} className="flex flex-col gap-3">
            <label htmlFor="codigo-pedido" className="font-serif text-xl">
              Abrir pelo código do e-mail
            </label>
            <textarea
              id="codigo-pedido"
              rows={4}
              value={code}
              onChange={(event) => {
                setCode(event.target.value)
                setCodeInvalid(false)
              }}
              placeholder="ORC1.eyJuYW1lIjoi..."
              aria-invalid={codeInvalid || undefined}
              aria-describedby={codeInvalid ? 'codigo-erro' : undefined}
              className={`${inputClass} font-mono text-sm`}
            />
            {codeInvalid && (
              <p id="codigo-erro" className="text-sm text-accent">
                Código inválido. Copie o campo “codigo_do_pedido” inteiro do e-mail.
              </p>
            )}
            <button
              type="submit"
              disabled={!code.trim()}
              className="self-start rounded-md border border-line px-4 py-2 text-sm hover:bg-surface disabled:opacity-50"
            >
              Abrir pedido
            </button>
          </form>
        </aside>

        <div>
          {selection ? (
            <PromptBuilder key={selection.key} quote={selection.quote} />
          ) : (
            <p className="rounded-md border border-dashed border-line p-8 text-muted">
              Escolha um pedido na lista ou cole o código que chegou por e-mail.
            </p>
          )}
        </div>
      </div>
    </>
  )
}
