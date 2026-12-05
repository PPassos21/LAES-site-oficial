import { useMemo, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ContentState } from '../components/ContentState'
import { PageMeta } from '../components/PageMeta'
import { useContent } from '../hooks/useContent'
import { formatEventDate, isPast } from '../lib/dates'
import type { EventsContent, SiteContent } from '../lib/types'

export function EventDetailPage() {
  const { slug = '' } = useParams()
  const events = useContent<EventsContent>('events.json')
  const site = useContent<SiteContent>('site.json')

  const event = useMemo(
    () => events.data?.items.find((item) => item.slug === slug) ?? null,
    [events.data, slug],
  )

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')

  async function onSubmit(formEvent: FormEvent) {
    formEvent.preventDefault()
    if (!event) return

    const endpoint = site.data?.formEndpoint?.trim()
    const payload = {
      type: 'inscricao-evento',
      eventId: event.id,
      eventTitle: event.title,
      name,
      email,
    }

    try {
      if (endpoint) {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!response.ok) throw new Error('Falha no envio')
      } else {
        const subject = encodeURIComponent(`Inscrição · ${event.title}`)
        const body = encodeURIComponent(
          `Olá, LAES!\n\nGostaria de me inscrever no evento "${event.title}".\nNome: ${name}\nE-mail: ${email}\n`,
        )
        const mail = site.data?.email
        if (mail && !mail.includes('[')) {
          window.location.href = `mailto:${mail}?subject=${subject}&body=${body}`
        }
      }
      setStatus('success')
      setMessage('Pedido de inscrição registrado. A LAES entrará em contato.')
      setName('')
      setEmail('')
    } catch {
      setStatus('error')
      setMessage('Não foi possível enviar agora. Tente pelo formulário de contato.')
    }
  }

  if (events.loading) {
    return (
      <div className="container" style={{ padding: '3rem 0' }}>
        <ContentState loading error={null} />
      </div>
    )
  }

  if (!event) {
    return (
      <div className="container" style={{ padding: '3rem 0' }}>
        <ContentState loading={false} error="Evento não encontrado no JSON." />
        <p style={{ marginTop: '1rem' }}>
          <Link to="/eventos">Voltar à agenda</Link>
        </p>
      </div>
    )
  }

  const past = isPast(event.date)

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      <PageMeta title={`${event.title} · LAES`} description={event.summary} />
      <div className="page-hero">
        <div className="eyebrow">{event.category}</div>
        <h1>{event.title}</h1>
        <p>
          {formatEventDate(event.date)} · {event.location}
        </p>
      </div>

      <div className="split">
        <article className="detail-panel">
          <p style={{ lineHeight: 1.65 }}>{event.description}</p>
          <p className="muted" style={{ marginTop: '1rem' }}>
            {event.summary}
          </p>
        </article>

        <aside className="detail-panel">
          <h2 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>Inscrição</h2>
          {past || !event.registrationOpen ? (
            <p className="muted">Inscrições encerradas para este item.</p>
          ) : (
            <>
              <p className="muted" style={{ marginBottom: '1rem' }}>
                Envie seus dados. Se <code>formEndpoint</code> estiver vazio em{' '}
                <code>site.json</code>, o site usa e-mail (quando houver endereço real).
              </p>
              <form className="form-stack" onSubmit={onSubmit}>
                <div className="field">
                  <label htmlFor="name">Nome</label>
                  <input
                    id="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="email">E-mail</label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <button className="btn btn-accent" type="submit">
                  Quero me inscrever
                </button>
                {message ? (
                  <p className={`form-message ${status === 'success' ? 'success' : 'error'}`}>
                    {message}
                  </p>
                ) : null}
              </form>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
