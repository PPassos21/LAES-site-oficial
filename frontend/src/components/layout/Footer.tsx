import { Link } from 'react-router-dom'
import { useContent } from '../../hooks/useContent'
import type { SiteContent } from '../../lib/types'

export function Footer() {
  const { data: site } = useContent<SiteContent>('site.json')

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <Link to="/" className="brand">
            LAES <span>TO</span>
          </Link>
          <p style={{ marginTop: '0.75rem' }}>
            {site?.fullName ?? 'Liga Acadêmica de Engenharia de Software'} ·{' '}
            {site?.institution ?? 'UniCatólica'} · {site?.city ?? 'Palmas/TO'}
          </p>
        </div>
        <p>
          Site preparado para o domínio {site?.domainHint ?? 'laes.com.br'}. A agenda e os textos
          da Liga podem ser atualizados sem reescrever as páginas.
        </p>
      </div>
    </footer>
  )
}
