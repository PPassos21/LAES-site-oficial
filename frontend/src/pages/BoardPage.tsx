import { ContentState } from '../components/ContentState'
import { PageMeta } from '../components/PageMeta'
import { useContent } from '../hooks/useContent'
import type { BoardContent } from '../lib/types'

export function BoardPage() {
  const { data, loading, error } = useContent<BoardContent>('board.json')

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      <PageMeta
        title="Diretoria e membros · LAES"
        description="Diretoria e membros da Liga Acadêmica de Engenharia de Software."
      />
      <div className="page-hero">
        <h1>Diretoria e membros</h1>
        <p>{data?.intro}</p>
      </div>

      <ContentState loading={loading} error={error} />

      <div className="card-grid">
        {(data?.members ?? []).map((member) => {
          const photoSrc = member.photo
            ? member.photo.startsWith('http') || member.photo.startsWith('/')
              ? member.photo
              : `${import.meta.env.BASE_URL}${member.photo}`
            : null

          return (
            <article className="soft-card" key={member.id}>
              <div className="avatar">
                {photoSrc ? (
                  <img src={photoSrc} alt={`Foto de ${member.name}`} />
                ) : (
                  <span aria-hidden>{member.role.slice(0, 1)}</span>
                )}
              </div>
              <div className="eyebrow">{member.role}</div>
              <h3>{member.name}</h3>
              <p className="muted">{member.bio}</p>
            </article>
          )
        })}
      </div>
    </div>
  )
}
