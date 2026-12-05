import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ContentState } from '../components/ContentState'
import { PageMeta } from '../components/PageMeta'
import { useContent } from '../hooks/useContent'
import { formatEventDate, isPast, isUpcoming } from '../lib/dates'
import type { EventsContent } from '../lib/types'

type Filter = 'todos' | 'proximos' | 'passados'

export function EventsPage() {
  const { data, loading, error } = useContent<EventsContent>('events.json')
  const [filter, setFilter] = useState<Filter>('todos')
  const [category, setCategory] = useState('todas')

  const categories = Array.from(new Set((data?.items ?? []).map((item) => item.category)))

  const filtered = useMemo(() => {
    return (data?.items ?? [])
      .filter((item) => {
        const byTime =
          filter === 'todos' ||
          (filter === 'proximos' && isUpcoming(item.date)) ||
          (filter === 'passados' && isPast(item.date))
        const byCategory = category === 'todas' || item.category === category
        return byTime && byCategory
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  }, [data, filter, category])

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      <PageMeta
        title="Eventos · LAES"
        description="Agenda de eventos, oficinas e encontros da LAES."
      />
      <div className="page-hero">
        <h1>Eventos e agenda</h1>
        <p>{data?.intro}</p>
      </div>

      <div className="filters">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as Filter)}
          aria-label="Filtrar por período"
        >
          <option value="todos">Todos</option>
          <option value="proximos">Próximos</option>
          <option value="passados">Passados</option>
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filtrar por categoria"
        >
          <option value="todas">Todas as categorias</option>
          {categories.map((item) => (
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
        emptyText="Nenhum evento neste filtro."
      />

      <div className="card-grid">
        {filtered.map((event) => (
          <Link className="soft-card" key={event.id} to={`/eventos/${event.slug}`}>
            <div className="eyebrow">{event.category}</div>
            <h3>{event.title}</h3>
            <p className="muted">
              {formatEventDate(event.date)} · {event.location}
            </p>
            <p style={{ marginTop: '0.65rem', lineHeight: 1.5 }}>{event.summary}</p>
            {isPast(event.date) ? <span className="provisional">Realizado</span> : null}
          </Link>
        ))}
      </div>
    </div>
  )
}
