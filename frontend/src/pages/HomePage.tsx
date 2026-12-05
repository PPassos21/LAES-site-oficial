import { Link } from 'react-router-dom'
import { ContentState } from '../components/ContentState'
import { PageMeta } from '../components/PageMeta'
import { useContent } from '../hooks/useContent'
import { formatEventDate, isUpcoming } from '../lib/dates'
import type { EventsContent, HomeContent, SiteContent } from '../lib/types'

const highlightLinks: Record<string, string> = {
  'Sobre a Liga': '/sobre',
  'Projetos e eventos': '/projetos',
  'Processo seletivo': '/processo-seletivo',
}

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
          <img
            src={`${import.meta.env.BASE_URL}12-11_fachada_unidade_i-15.jpg`}
            alt="Fachada da UniCatólica — Unidade I, Palmas/TO"
          />
        </div>
        <div className="hero-content">
          <p className="hero-kicker">{home.data?.heroKicker ?? 'UniCatólica · Palmas/TO'}</p>
          <p className="hero-brand">LAES</p>
          <h1 className="hero-title">
            {home.data?.heroTitle ?? 'Liga Acadêmica de Engenharia de Software'}
          </h1>
          <p className="hero-text">{home.data?.heroText}</p>
          <div className="hero-actions">
            <Link className="btn btn-accent" to={home.data?.ctaPrimary.to ?? '/sobre'}>
              {home.data?.ctaPrimary.label ?? 'Conhecer a Liga'}
            </Link>
            <Link className="btn btn-on-dark" to={home.data?.ctaSecondary.to ?? '/processo-seletivo'}>
              {home.data?.ctaSecondary.label ?? 'Processo seletivo'}
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-paths">
        <div className="container">
          <div className="section-intro">
            <p className="eyebrow">Navegue</p>
            <h2>O essencial da Liga</h2>
            <p>{site.data?.tagline}</p>
          </div>

          <ContentState loading={home.loading} error={home.error} />

          <div className="path-list">
            {(home.data?.highlights ?? []).map((item, index) => (
              <Link
                className="path-item"
                key={item.title}
                to={highlightLinks[item.title] ?? '/sobre'}
              >
                <span className="path-index">0{index + 1}</span>
                <span className="path-copy">
                  <strong>{item.title}</strong>
                  <span>{item.text}</span>
                </span>
                <span className="path-arrow" aria-hidden>
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-events">
        <div className="container">
          <div className="section-head">
            <div className="section-intro compact">
              <p className="eyebrow">Agenda</p>
              <h2>Próximos encontros</h2>
              <p>Workshops, palestras e atividades da LAES.</p>
            </div>
            <Link className="btn btn-ghost" to="/eventos">
              Ver agenda
            </Link>
          </div>

          <ContentState
            loading={events.loading}
            error={events.error}
            empty={!events.loading && !events.error && upcoming.length === 0}
            emptyText="Nenhum evento futuro publicado no momento."
          />

          <div className="event-list">
            {upcoming.map((event) => (
              <Link className="event-row" key={event.id} to={`/eventos/${event.slug}`}>
                <div className="event-row-meta">
                  <span className="eyebrow">{event.category}</span>
                  <time dateTime={event.date}>{formatEventDate(event.date)}</time>
                </div>
                <div className="event-row-body">
                  <h3>{event.title}</h3>
                  <p>{event.location}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
