interface BrandLogoProps {
  /** "light" para fundo claro; "dark" troca os cinzas por tons claros. */
  variant: 'light' | 'dark'
  className?: string
}

const SUFFIX = { light: '', dark: '-dark' } as const

/**
 * Logo DevSignOn: no celular só o símbolo ΔΣΩ (o nome completo não cabe ao lado do menu);
 * a partir de 640 px, o logo inteiro. <picture> baixa só a versão que vai aparecer, e
 * loading="lazy" evita baixar a variante do tema que está escondida.
 */
export function BrandLogo({ variant, className = '' }: BrandLogoProps) {
  const suffix = SUFFIX[variant]
  return (
    <picture className={className}>
      <source
        media="(min-width: 640px)"
        srcSet={`/logo-devsignon${suffix}.webp`}
        width={560}
        height={123}
      />
      <img
        src={`/logo-devsignon-marca${suffix}.webp`}
        width={222}
        height={123}
        alt="DevSignOn — Consultoria e Desenvolvimento de Softwares"
        loading="lazy"
        decoding="async"
        className="h-9 w-auto sm:h-12"
      />
    </picture>
  )
}
