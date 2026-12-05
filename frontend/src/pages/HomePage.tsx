import { Link } from 'react-router-dom'
import heroImage from '../assets/hero-campus.jpg'
import { ContentState } from '../components/ContentState'
import { PageMeta } from '../components/PageMeta'
import { useContent } from '../hooks/useContent'
import { formatEventDate, isUpcoming } from '../lib/dates'
import type { EventsContent, HomeContent, SiteContent } from '../lib/types'

export function HomePage() {
  const home = useContent<HomeContent>('home.json')
  const site = useContent<SiteContent>('site.json')
  const events = useContent<EventsContent>('events.json')

  const upcoming = (events.data?.items ?? []).filter((item) => isUpcoming(item.date)).slice(0, 3)

  return (
    <>
      <PageMeta
        title="LAES · Liga Acadêmica de Engenharia de Software"
        description={
          site.data?.description ??
          'Site oficial da LAES na Universidade Católica do Tocantins.'
        }
      />

      <section className="hero" aria-label="Apresentação LAES">
        <div className="hero-media">
          <img src={heroImage} alt="Campus universitário ao entardecer, atmosfera acadêmica" />
        </div>
        <div className="hero-content">
          <p className="hero-kicker">{home.data?.heroKicker ?? 'UniCatólica · Palmas/TO'}</p>
          <p className="hero-brand">LAES</p>
          <h1 className="hero-title">
            {home.data?.heroTitle ?? 'Liga Acadêmica de Engenharia de Software'}
          </h1>
          <p className="hero-text">{home.data?.heroText}</p>
          <div className="hero-actions">
            <Link className="btn btn-accent" to={home.data?.ctaPrimary.to ?? '/eventos'}>
              {home.data?.ctaPrimary.label ?? 'Ver eventos'}
            </Link>
            <Link
              className="btn btn-ghost"
              to={home.data?.ctaSecondary.to ?? '/processo-seletivo'}
              style={{ color: 'white', borderColor: 'rgba(255,255,255,.35)' }}
            >
              {home.data?.ctaSecondary.label ?? 'Quero participar'}
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>O que você encontra aqui</h2>
              <p>{site.data?.tagline}</p>
            </div>
          </div>
          <ContentState loading={home.loading} error={home.error} />
          <div className="card-grid">
            {(home.data?.highlights ?? []).map((item) => (
              <article className="soft-card" key={item.title}>
                <h3>{item.title}</h3>
                <p className="muted">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Próximos eventos</h2>
              <p>Lista carregada de <code>content/events.json</code>.</p>
            </div>
            <Link className="btn btn-ghost" to="/eventos">
              Agenda completa
            </Link>
          </div>
          <ContentState
            loading={events.loading}
            error={events.error}
            empty={!events.loading && !events.error && upcoming.length === 0}
            emptyText="Nenhum evento futuro no JSON no momento."
          />
          <div className="card-grid">
            {upcoming.map((event) => (
              <Link className="soft-card" key={event.id} to={`/eventos/${event.slug}`}>
                <div className="eyebrow">{event.category}</div>
                <h3>{event.title}</h3>
                <p className="muted">
                  {formatEventDate(event.date)} · {event.location}
                </p>
                <span className="provisional">Conteúdo a confirmar</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
