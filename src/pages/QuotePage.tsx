import { PageHeading } from '@/components/PageHeading'
import { QuoteForm } from '@/components/quote/QuoteForm'

export default function QuotePage() {
  return (
    <>
      <title>Orçamento · Portfólio</title>
      <PageHeading eyebrow="Orçamento sem compromisso" title="Monte o seu projeto">
        Marque o que você precisa. Sem preços nesta etapa: ao enviar, você recebe na hora o roteiro
        com os materiais que vou pedir, as etapas e os prazos estimados.
      </PageHeading>
      <QuoteForm />
    </>
  )
}
