import { Check, Copy } from 'lucide-react'
import { useMemo, useState } from 'react'
import { inputClass } from '@/components/ui/FormField'
import { PORTFOLIO_PROJECTS } from '@/content/projects'
import { DEADLINES } from '@/content/quote-catalog'
import { buildRoadmap, pickReferences, suggestReferences } from '@/lib/quote-plan'
import { buildProjectPrompt } from '@/lib/quote-prompt'
import type { QuoteInput } from '@/types/quote'

const optionClass =
  'flex cursor-pointer items-start gap-3 rounded-md border border-line bg-surface p-3 text-sm has-[:checked]:border-ink'

function toggle(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id]
}

/**
 * Monta o prompt para criar o projeto do cliente com o Claude Code: escolhe os projetos do
 * portfólio que servem de base, marca os materiais recebidos e acrescenta diretrizes.
 */
export function PromptBuilder({ quote }: { quote: QuoteInput }) {
  const roadmap = useMemo(() => buildRoadmap(quote), [quote])
  const suggestions = useMemo(() => suggestReferences(quote), [quote])
  const [referenceSlugs, setReferenceSlugs] = useState(() => pickReferences(suggestions))
  const [receivedAssets, setReceivedAssets] = useState<string[]>([])
  const [brandColors, setBrandColors] = useState('')
  const [extraDirectives, setExtraDirectives] = useState('')
  // Guarda o texto copiado: se o prompt mudar depois, o aviso de "copiado" some sozinho.
  const [copiedText, setCopiedText] = useState<string | null>(null)
  const [copyFailed, setCopyFailed] = useState(false)

  const prompt = buildProjectPrompt(quote, {
    referenceSlugs,
    brandColors,
    receivedAssets,
    extraDirectives,
  })

  // Sugeridos primeiro (com o motivo), depois o resto do portfólio.
  const reasonsBySlug = new Map(suggestions.map((s) => [s.project.slug, s.reasons]))
  const projects = [
    ...suggestions.map((s) => s.project),
    ...PORTFOLIO_PROJECTS.filter((p) => !reasonsBySlug.has(p.slug)),
  ]
  const deadline = DEADLINES.find((d) => d.id === quote.deadline)?.label
  const copied = copiedText === prompt

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt)
      setCopiedText(prompt)
      setCopyFailed(false)
    } catch {
      setCopyFailed(true)
    }
  }

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="pedido-cliente" className="flex flex-col gap-3">
        <h2 id="pedido-cliente" className="font-serif text-3xl">
          {quote.company}
        </h2>
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
          <dt className="text-muted">Contato</dt>
          <dd>
            {quote.name} ·{' '}
            <a href={`mailto:${quote.email}`} className="underline underline-offset-4">
              {quote.email}
            </a>
            {quote.phone && ` · ${quote.phone}`}
          </dd>
          <dt className="text-muted">Projeto</dt>
          <dd>
            {roadmap.kind.label}
            {quote.segment && ` · ${quote.segment}`}
          </dd>
          <dt className="text-muted">Funcionalidades</dt>
          <dd>{roadmap.features.map((f) => f.label).join(', ') || 'nenhuma marcada'}</dd>
          <dt className="text-muted">Prazo</dt>
          <dd>
            {deadline} · estimativa de {roadmap.minWeeks} a {roadmap.maxWeeks} semanas
          </dd>
          {quote.notes && (
            <>
              <dt className="text-muted">Observações</dt>
              <dd className="whitespace-pre-line">{quote.notes}</dd>
            </>
          )}
        </dl>
      </section>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 font-serif text-xl">Projetos-base para copiar</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {projects.map((project) => {
            const reasons = reasonsBySlug.get(project.slug)
            return (
              <label key={project.slug} className={optionClass}>
                <input
                  type="checkbox"
                  checked={referenceSlugs.includes(project.slug)}
                  onChange={() => setReferenceSlugs((list) => toggle(list, project.slug))}
                  className="mt-0.5 size-4 shrink-0 accent-accent"
                />
                <span className="flex flex-col gap-0.5">
                  <span className="font-medium">{project.title}</span>
                  <span className="text-muted">
                    {reasons ? `Resolve: ${reasons.join(', ')}` : project.stack.join(', ')}
                  </span>
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 font-serif text-xl">Materiais recebidos</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {roadmap.assets.map((asset) => (
            <label key={asset.id} className={optionClass}>
              <input
                type="checkbox"
                checked={receivedAssets.includes(asset.id)}
                onChange={() => setReceivedAssets((list) => toggle(list, asset.id))}
                className="mt-0.5 size-4 shrink-0 accent-accent"
              />
              <span>{asset.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Cores da marca
          <input
            type="text"
            value={brandColors}
            onChange={(event) => setBrandColors(event.target.value)}
            placeholder="Ex.: #0F3D5E (principal) e #F2B705 (destaque)"
            className={`${inputClass} font-normal`}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium sm:row-span-2">
          Diretrizes extras
          <textarea
            rows={4}
            value={extraDirectives}
            onChange={(event) => setExtraDirectives(event.target.value)}
            placeholder="Ex.: usar Supabase; domínio já registrado; tom de voz descontraído."
            className={`${inputClass} resize-y font-normal`}
          />
        </label>
      </div>

      <section aria-labelledby="prompt-final" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="prompt-final" className="font-serif text-xl">
            Prompt para o Claude Code
          </h3>
          <button
            type="button"
            onClick={copyPrompt}
            className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm text-on-brand hover:opacity-90"
          >
            {copied ? (
              <Check aria-hidden="true" className="size-4" />
            ) : (
              <Copy aria-hidden="true" className="size-4" />
            )}
            Copiar prompt
          </button>
        </div>
        <p aria-live="polite" className="min-h-5 text-sm text-muted">
          {copied && 'Prompt copiado. Cole no Claude Code dentro da pasta nova.'}
          {copyFailed && 'Não deu para copiar: selecione o texto e use Ctrl + C.'}
        </p>
        <textarea
          readOnly
          aria-labelledby="prompt-final"
          rows={22}
          value={prompt}
          className={`${inputClass} font-mono text-sm`}
        />
      </section>
    </div>
  )
}
