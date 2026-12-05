import { useMemo, useState } from 'react'
import { ContentState } from '../components/ContentState'
import { PageMeta } from '../components/PageMeta'
import { useContent } from '../hooks/useContent'
import type { ProjectsContent } from '../lib/types'

export function ProjectsPage() {
  const { data, loading, error } = useContent<ProjectsContent>('projects.json')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('todos')

  const filtered = useMemo(() => {
    const items = data?.items ?? []
    const q = query.trim().toLowerCase()

    return items.filter((item) => {
      const statusOk = status === 'todos' || item.status === status
      const text = `${item.title} ${item.summary} ${item.tags.join(' ')}`.toLowerCase()
      const queryOk = !q || text.includes(q)
      return statusOk && queryOk
    })
  }, [data, query, status])

  const statuses = Array.from(new Set((data?.items ?? []).map((item) => item.status)))

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      <PageMeta
        title="Projetos · LAES"
        description="Projetos e iniciativas da Liga Acadêmica de Engenharia de Software."
      />
      <div className="page-hero">
        <h1>Projetos</h1>
        <p>{data?.intro}</p>
      </div>

      <div className="filters">
        <input
          type="search"
          placeholder="Buscar projetos…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Buscar projetos"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filtrar por status"
        >
          <option value="todos">Todos os status</option>
          {statuses.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <ContentState
        loading={loading}
        error={error}
        empty={!loading && !error && filtered.length === 0}
        emptyText="Nenhum projeto corresponde à busca."
      />

      <div className="card-grid">
        {filtered.map((project) => (
          <article className="soft-card" key={project.id}>
            <div className="eyebrow">{project.status}</div>
            <h3>{project.title}</h3>
            <div className="tag-row">
              {project.tags.map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            <p className="muted">{project.summary}</p>
            <p style={{ marginTop: '0.75rem', lineHeight: 1.55 }}>{project.description}</p>
          </article>
        ))}
      </div>
    </div>
  )
}
