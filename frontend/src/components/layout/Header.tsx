import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useTheme } from '../../lib/theme'

const links = [
  { to: '/sobre', label: 'Sobre' },
  { to: '/diretoria', label: 'Diretoria' },
  { to: '/projetos', label: 'Projetos' },
  { to: '/eventos', label: 'Eventos' },
  { to: '/processo-seletivo', label: 'Seletivo' },
  { to: '/parceiros', label: 'Parceiros' },
  { to: '/contato', label: 'Contato' },
]

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const { theme, toggleTheme } = useTheme()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label="LAES início">
          LAES <span>TO</span>
        </Link>
        <nav className="nav-links" aria-label="Principal">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to}>
              {link.label}
            </NavLink>
          ))}
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Ativar modo escuro' : 'Ativar modo claro'}
            title={theme === 'light' ? 'Modo escuro' : 'Modo claro'}
          >
            {theme === 'light' ? '☾' : '☀'}
          </button>
        </nav>
      </div>
    </header>
  )
}
