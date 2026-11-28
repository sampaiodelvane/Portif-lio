import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, CircleAlert, LoaderCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { useId } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { FormField, inputClass } from '@/components/ui/FormField'
import { DEADLINES, FEATURE_GROUPS, PROJECT_KINDS } from '@/content/quote-catalog'
import { useSubmitQuote } from '@/hooks/useSubmitQuote'
import {
  QUOTE_LIMITS,
  type QuoteFormInput,
  type QuoteFormValues,
  quoteSchema,
} from '@/lib/quote-schema'
import { saveLastQuote } from '@/lib/quote-session'
import { ROUTE_PATHS } from '@/routes/route-paths'

const EMPTY: Partial<QuoteFormInput> = {
  name: '',
  company: '',
  email: '',
  phone: '',
  segment: '',
  features: [],
  notes: '',
  website: '',
}

/** Cartão clicável de opção: a borda escura mostra o que está marcado. */
const optionClass =
  'flex cursor-pointer items-start gap-3 rounded-lg border border-line bg-surface p-4 transition-colors hover:border-muted has-[:checked]:border-ink'
const choiceInputClass = 'mt-1 size-4 shrink-0 accent-accent'

function FormSection({
  step,
  title,
  description,
  children,
}: {
  step: string
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-5 border-t border-line pt-8">
      <div className="flex flex-col gap-1">
        <p className="font-mono text-xs uppercase tracking-widest text-muted">{step}</p>
        <h2 className="font-serif text-2xl">{title}</h2>
        {description && <p className="max-w-prose text-muted">{description}</p>}
      </div>
      {children}
    </section>
  )
}

export function QuoteForm() {
  const mutation = useSubmitQuote()
  const navigate = useNavigate()
  const kindErrorId = useId()
  const deadlineErrorId = useId()
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<QuoteFormInput, unknown, QuoteFormValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: EMPTY,
    mode: 'onTouched',
  })

  const selectedCount = watch('features')?.length ?? 0
  const notesLength = watch('notes')?.length ?? 0

  async function onSubmit({ website, ...input }: QuoteFormValues) {
    // Bot preencheu o honeypot: descarta sem avisar.
    if (website) {
      reset(EMPTY)
      return
    }
    try {
      await mutation.mutateAsync(input)
      saveLastQuote(input)
      navigate(ROUTE_PATHS.quoteRoadmap)
    } catch {
      // Erro exibido abaixo; as escolhas são mantidas.
    }
  }

  const busy = isSubmitting || mutation.isPending

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-10">
      <FormSection step="Passo 1" title="Sobre você e a empresa">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Seu nome" error={errors.name?.message}>
            <input type="text" autoComplete="name" className={inputClass} {...register('name')} />
          </FormField>
          <FormField label="Empresa ou projeto" error={errors.company?.message}>
            <input
              type="text"
              autoComplete="organization"
              className={inputClass}
              {...register('company')}
            />
          </FormField>
          <FormField label="E-mail" error={errors.email?.message}>
            <input
              type="email"
              autoComplete="email"
              inputMode="email"
              className={inputClass}
              {...register('email')}
            />
          </FormField>
          <FormField label="WhatsApp ou telefone" optional error={errors.phone?.message}>
            <input
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              className={inputClass}
              {...register('phone')}
            />
          </FormField>
        </div>
        <FormField
          label="Ramo de atuação"
          optional
          hint="Ex.: confeitaria, clínica, loja de roupas, escritório de contabilidade."
          error={errors.segment?.message}
        >
          <input type="text" className={inputClass} {...register('segment')} />
        </FormField>
      </FormSection>

      <FormSection
        step="Passo 2"
        title="O que você quer criar?"
        description="Escolha o formato principal. Os detalhes vêm no próximo passo."
      >
        <fieldset
          aria-describedby={errors.kind ? kindErrorId : undefined}
          className="flex flex-col gap-3"
        >
          <legend className="sr-only">Tipo de projeto</legend>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PROJECT_KINDS.map((kind) => (
              <label key={kind.id} className={optionClass}>
                <input
                  type="radio"
                  value={kind.id}
                  className={choiceInputClass}
                  {...register('kind')}
                />
                <span className="flex flex-col gap-1">
                  <span className="font-medium">{kind.label}</span>
                  <span className="text-sm text-muted">{kind.description}</span>
                </span>
              </label>
            ))}
          </div>
          {errors.kind && (
            <p id={kindErrorId} className="text-sm text-accent">
              {errors.kind.message}
            </p>
          )}
        </fieldset>
      </FormSection>

      <FormSection
        step="Passo 3"
        title="Funcionalidades"
        description="Marque tudo o que gostaria de ter. Não tem problema marcar a mais: no roteiro você vê o que pode vir numa segunda etapa."
      >
        {FEATURE_GROUPS.map((group) => (
          <fieldset key={group.id} className="flex flex-col gap-3">
            <legend className="mb-3 font-medium">{group.label}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {group.features.map((feature) => (
                <label key={feature.id} className={optionClass}>
                  <input
                    type="checkbox"
                    value={feature.id}
                    className={choiceInputClass}
                    {...register('features')}
                  />
                  <span className="flex flex-col gap-1">
                    <span className="font-medium">{feature.label}</span>
                    <span className="text-sm text-muted">{feature.description}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <p aria-live="polite" className="font-mono text-sm text-muted">
          {selectedCount === 1
            ? '1 funcionalidade marcada'
            : `${selectedCount} funcionalidades marcadas`}
        </p>
      </FormSection>

      <FormSection step="Passo 4" title="Prazo e detalhes">
        <fieldset
          aria-describedby={errors.deadline ? deadlineErrorId : undefined}
          className="flex flex-col gap-3"
        >
          <legend className="mb-3 text-sm font-medium">Para quando você precisa?</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {DEADLINES.map((deadline) => (
              <label key={deadline.id} className={optionClass}>
                <input
                  type="radio"
                  value={deadline.id}
                  className={choiceInputClass}
                  {...register('deadline')}
                />
                <span className="font-medium">{deadline.label}</span>
              </label>
            ))}
          </div>
          {errors.deadline && (
            <p id={deadlineErrorId} className="text-sm text-accent">
              {errors.deadline.message}
            </p>
          )}
        </fieldset>

        <FormField
          label="Algo mais que eu deva saber?"
          optional="opcional, porém muito importante para descrever soluções não encontradas acima"
          error={errors.notes?.message}
          hint={`${notesLength}/${QUOTE_LIMITS.notes.max} caracteres`}
        >
          <textarea
            rows={5}
            placeholder="Ideias, sites de que você gosta, sistemas que já usa..."
            className={`${inputClass} resize-y`}
            {...register('notes')}
          />
        </FormField>
      </FormSection>

      {/* Honeypot: fora da tela e fora da navegação por teclado/leitor de tela. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Site
          <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
        </label>
      </div>

      {mutation.isError && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-md border border-accent/40 p-3 text-sm"
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
          Não foi possível enviar agora. Suas escolhas foram mantidas, tente novamente em instantes.
        </p>
      )}

      <div className="flex flex-col items-start gap-3 border-t border-line pt-8">
        <button
          type="submit"
          disabled={busy}
          aria-busy={busy}
          className="inline-flex items-center gap-2 rounded-md bg-brand px-5 py-3 text-on-brand transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? (
            <LoaderCircle
              aria-hidden="true"
              className="size-4 animate-spin motion-reduce:animate-none"
            />
          ) : (
            <ArrowRight aria-hidden="true" className="size-4" />
          )}
          {busy ? 'Enviando…' : 'Enviar e ver o roteiro'}
        </button>
        <p className="text-sm text-muted">Sem compromisso e sem preços nesta etapa.</p>
      </div>
    </form>
  )
}
