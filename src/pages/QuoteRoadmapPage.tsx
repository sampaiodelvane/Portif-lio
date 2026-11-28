import { Printer } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { PageHeading } from '@/components/PageHeading'
import { RoadmapView } from '@/components/quote/RoadmapView'
import { loadLastQuote } from '@/lib/quote-session'
import { ROUTE_PATHS } from '@/routes/route-paths'

export default function QuoteRoadmapPage() {
  // Lido uma vez: o pedido vem do sessionStorage gravado ao enviar o formulário.
  const [quote] = useState(loadLastQuote)

  if (!quote) {
    return (
      <>
        <title>Roteiro do projeto · Portfólio</title>
        <PageHeading eyebrow="Orçamento" title="Nenhum pedido por aqui">
          O roteiro aparece depois que você monta o seu pedido.
        </PageHeading>
        <Link
          to={ROUTE_PATHS.quote}
          className="inline-flex rounded-md bg-brand px-5 py-3 text-on-brand hover:opacity-90"
        >
          Montar orçamento
        </Link>
      </>
    )
  }

  return (
    <>
      <title>{`Roteiro · ${quote.company} · Portfólio`}</title>
      <meta name="robots" content="noindex" />
      <PageHeading eyebrow="Próximo passo" title={`Roteiro do projeto ${quote.company}`}>
        Recebi o seu pedido e vou responder pelo e-mail {quote.email}. Enquanto isso, veja o que vou
        precisar de você, as etapas e os prazos estimados.
      </PageHeading>
      <RoadmapView quote={quote} />
      <div className="mt-12 flex flex-wrap gap-3 border-t border-line pt-8 print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-md bg-brand px-5 py-3 text-on-brand transition-opacity hover:opacity-90"
        >
          <Printer aria-hidden="true" className="size-4" />
          Imprimir ou salvar em PDF
        </button>
        <Link
          to={ROUTE_PATHS.quote}
          className="inline-flex items-center rounded-md border border-line px-5 py-3 transition-colors hover:bg-surface"
        >
          Fazer outro pedido
        </Link>
        <Link
          to={ROUTE_PATHS.contact}
          className="inline-flex items-center rounded-md border border-line px-5 py-3 transition-colors hover:bg-surface"
        >
          Tirar uma dúvida
        </Link>
      </div>
    </>
  )
}
