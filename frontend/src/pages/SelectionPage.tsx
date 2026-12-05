import { Link } from 'react-router-dom'
import { ContentState } from '../components/ContentState'
import { PageMeta } from '../components/PageMeta'
import { useContent } from '../hooks/useContent'
import type { SelectionContent } from '../lib/types'

export function SelectionPage() {
  const { data, loading, error } = useContent<SelectionContent>('selection.json')

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      <PageMeta
        title="Processo seletivo · LAES"
        description="Como participar da Liga Acadêmica de Engenharia de Software."
      />
      <div className="page-hero">
        <h1>{data?.title ?? 'Processo seletivo'}</h1>
        <p>{data?.intro}</p>
      </div>

      <ContentState loading={loading} error={error} />

      {data ? (
        <>
          <div className="detail-panel" style={{ marginBottom: '1.5rem' }}>
            <div className="eyebrow">Status</div>
            <p style={{ marginTop: '0.5rem', fontWeight: 700 }}>{data.status}</p>
          </div>

          <h2 style={{ marginBottom: '1rem' }}>Etapas</h2>
          <div className="steps" style={{ marginBottom: '2rem' }}>
            {data.steps.map((step, index) => (
              <article className="soft-card" key={step.title}>
                <div className="eyebrow">Etapa {index + 1}</div>
                <h3>{step.title}</h3>
                <p className="muted">{step.text}</p>
              </article>
            ))}
          </div>

          <h2 style={{ marginBottom: '1rem' }}>Requisitos</h2>
          <ul className="detail-panel" style={{ lineHeight: 1.7 }}>
            {data.requirements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div style={{ marginTop: '1.5rem' }}>
            <Link className="btn btn-primary" to={data.cta.to}>
              {data.cta.label}
            </Link>
          </div>
        </>
      ) : null}
    </div>
  )
}
