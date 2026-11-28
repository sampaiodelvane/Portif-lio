import { NavLink } from 'react-router'
import { preloadOnIntent } from '@/routes/page-loaders'
import { ROUTE_PATHS } from '@/routes/route-paths'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md border px-4 py-2 text-sm transition-colors ${
    isActive ? 'border-transparent bg-brand text-on-brand' : 'border-line hover:bg-surface'
  }`

/** Abas da área restrita. */
export function AdminNav() {
  return (
    <nav aria-label="Área restrita" className="flex flex-wrap gap-2 pb-8">
      <NavLink to={ROUTE_PATHS.admin} end className={linkClass} {...preloadOnIntent('dashboard')}>
        Mensagens e destaques
      </NavLink>
      <NavLink
        to={ROUTE_PATHS.adminQuotes}
        className={linkClass}
        {...preloadOnIntent('adminQuotes')}
      >
        Orçamentos
      </NavLink>
    </nav>
  )
}
