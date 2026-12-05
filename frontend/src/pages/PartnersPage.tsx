import { ContentState } from '../components/ContentState'
import { PageMeta } from '../components/PageMeta'
import { useContent } from '../hooks/useContent'
import type { PartnersContent } from '../lib/types'

export function PartnersPage() {
  const { data, loading, error } = useContent<PartnersContent>('partners.json')

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      <PageMeta
        title="Parceiros · LAES"
        description="Parceiros e apoios da Liga Acadêmica de Engenharia de Software."
      />
      <div className="page-hero">
        <h1>Parceiros</h1>
        <p>{data?.intro}</p>
      </div>

      <ContentState loading={loading} error={error} />

      <div className="card-grid">
        {(data?.items ?? []).map((partner) => {
          const inner = (
            <>
              <div className="eyebrow">{partner.type}</div>
              <h3>{partner.name}</h3>
              <p className="muted">{partner.description}</p>
            </>
          )

          if (partner.url) {
            return (
              <a
                className="soft-card"
                key={partner.id}
                href={partner.url}
                target="_blank"
                rel="noreferrer"
              >
                {inner}
              </a>
            )
          }

          return (
            <article className="soft-card" key={partner.id}>
              {inner}
              <span className="provisional">A confirmar</span>
            </article>
          )
        })}
      </div>
    </div>
  )
}
