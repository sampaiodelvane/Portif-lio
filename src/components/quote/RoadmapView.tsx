import { buildRoadmap, formatWeeks } from '@/lib/quote-plan'
import type { QuoteInput } from '@/types/quote'

/** O próximo passo do orçamento: materiais a enviar, fases com prazo e formas de entrega. */
export function RoadmapView({ quote }: { quote: QuoteInput }) {
  const roadmap = buildRoadmap(quote)
  const staged = roadmap.plans.find((plan) => plan.id === 'etapas')

  return (
    <div className="flex flex-col gap-14">
      <section aria-labelledby="pedido" className="flex flex-col gap-4">
        <h2 id="pedido" className="font-serif text-2xl">
          Seu pedido
        </h2>
        <ul className="flex flex-wrap gap-2">
          <li className="rounded-full bg-ink px-3 py-1 text-sm text-paper">{roadmap.kind.label}</li>
          {roadmap.features.map((feature) => (
            <li key={feature.id} className="rounded-full border border-line px-3 py-1 text-sm">
              {feature.label}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="materiais" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="materiais" className="font-serif text-2xl">
            O que vou precisar de você
          </h2>
          <p className="max-w-prose text-muted">
            Separe estes materiais. Quanto antes eles chegarem, antes o projeto começa. O que ainda
            não existir, a gente resolve junto.
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {roadmap.assets.map((asset) => (
            <li
              key={asset.id}
              className="flex items-start gap-3 rounded-lg border border-line bg-surface p-4 break-inside-avoid"
            >
              <span
                aria-hidden="true"
                className="mt-1 size-4 shrink-0 rounded-sm border border-ink"
              />
              <span className="flex flex-col gap-1">
                <span className="font-medium">{asset.label}</span>
                <span className="text-sm text-muted">{asset.detail}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="etapas" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="etapas" className="font-serif text-2xl">
            Etapas e prazos
          </h2>
          <p className="max-w-prose text-muted">
            Estimativa de{' '}
            <strong className="text-ink">
              {roadmap.minWeeks} a {roadmap.maxWeeks} semanas
            </strong>
            , contadas a partir do recebimento dos materiais.
          </p>
        </div>
        <ol className="flex flex-col">
          {roadmap.phases.map((phase, index) => (
            <li
              key={phase.id}
              className="grid grid-cols-[auto_1fr] gap-x-4 border-t border-line py-4 break-inside-avoid sm:grid-cols-[auto_1fr_auto]"
            >
              <span className="font-mono text-sm text-accent">0{index + 1}</span>
              <span className="flex flex-col gap-1">
                <span className="font-medium">{phase.title}</span>
                <span className="text-sm text-muted">{phase.description}</span>
              </span>
              <span className="col-start-2 font-mono text-sm sm:col-start-3">
                {formatWeeks(phase.weeks)}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="planos" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="planos" className="font-serif text-2xl">
            Planos de entrega
          </h2>
          {roadmap.urgent && staged && (
            <p className="max-w-prose text-muted">
              Como você precisa o quanto antes, recomendo a entrega em etapas: a primeira versão vai
              ao ar em cerca de {Math.ceil(staged.steps[0]?.weeks ?? 0)} semanas.
            </p>
          )}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {roadmap.plans.map((plan) => (
            <article
              key={plan.id}
              className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-6 break-inside-avoid"
            >
              <div className="flex flex-col gap-1">
                <h3 className="font-serif text-xl">{plan.title}</h3>
                <p className="text-sm text-muted">{plan.description}</p>
              </div>
              {plan.steps.map((step) => (
                <div key={step.label} className="flex flex-col gap-2 border-t border-line pt-3">
                  <p className="flex flex-wrap justify-between gap-2 text-sm">
                    <span className="font-medium">{step.label}</span>
                    <span className="font-mono">≈ {formatWeeks(Math.ceil(step.weeks))}</span>
                  </p>
                  <ul className="list-disc pl-5 text-sm text-muted">
                    {step.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </article>
          ))}
        </div>
        <p className="text-sm text-muted">
          Prazos estimados, confirmados depois da conversa inicial e do recebimento dos materiais.
        </p>
      </section>
    </div>
  )
}
