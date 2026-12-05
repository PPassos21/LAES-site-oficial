import { ContentState } from '../components/ContentState'
import { PageMeta } from '../components/PageMeta'
import { useContent } from '../hooks/useContent'
import type { AboutContent, SiteContent } from '../lib/types'

export function AboutPage() {
  const { data, loading, error } = useContent<AboutContent>('about.json')
  const site = useContent<SiteContent>('site.json')

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      <PageMeta
        title="Sobre a LAES"
        description="Missão, visão, valores e história da Liga Acadêmica de Engenharia de Software."
      />
      <div className="page-hero">
        <h1>Sobre a Liga</h1>
        <p>
          A LAES é uma organização acadêmica sem fins lucrativos vinculada ao curso de Engenharia
          de Software da UniCatólica, em Palmas/TO.
        </p>
      </div>

      <ContentState loading={loading} error={error} />

      {data ? (
        <>
          <div className="split" style={{ marginBottom: '2rem' }}>
            <article className="detail-panel">
              <div className="eyebrow">Missão</div>
              <p style={{ marginTop: '0.75rem', lineHeight: 1.6 }}>{data.mission}</p>
            </article>
            <article className="detail-panel">
              <div className="eyebrow">Visão</div>
              <p style={{ marginTop: '0.75rem', lineHeight: 1.6 }}>{data.vision}</p>
            </article>
          </div>

          <h2 style={{ marginBottom: '1rem' }}>Valores</h2>
          <div className="values-grid" style={{ marginBottom: '2.5rem' }}>
            {data.values.map((value) => (
              <article className="soft-card" key={value.title}>
                <h3>{value.title}</h3>
                <p className="muted">{value.text}</p>
              </article>
            ))}
          </div>

          <h2 style={{ marginBottom: '1rem' }}>História</h2>
          <div className="history" style={{ marginBottom: '2rem' }}>
            {data.history.map((item) => (
              <article className="soft-card" key={`${item.year}-${item.title}`}>
                <div className="eyebrow">{item.year}</div>
                <h3>{item.title}</h3>
                <p className="muted">{item.text}</p>
              </article>
            ))}
          </div>

          {(site.data?.tutor || site.data?.courseCoordination) && (
            <div className="split">
              {site.data.tutor ? (
                <article className="detail-panel">
                  <div className="eyebrow">Tutor da Liga</div>
                  <p style={{ marginTop: '0.75rem', fontWeight: 700 }}>{site.data.tutor}</p>
                </article>
              ) : null}
              {site.data.courseCoordination ? (
                <article className="detail-panel">
                  <div className="eyebrow">Coordenação do curso</div>
                  <p style={{ marginTop: '0.75rem', fontWeight: 700 }}>
                    {site.data.courseCoordination}
                  </p>
                </article>
              ) : null}
            </div>
          )}
        </>
      ) : null}
    </div>
  )
}
