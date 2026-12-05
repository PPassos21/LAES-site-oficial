import { useState, type FormEvent } from 'react'
import { ContentState } from '../components/ContentState'
import { PageMeta } from '../components/PageMeta'
import { useContent } from '../hooks/useContent'
import type { SiteContent } from '../lib/types'

export function ContactPage() {
  const { data: site, loading, error } = useContent<SiteContent>('site.json')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [feedback, setFeedback] = useState('')

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setStatus('loading')
    setFeedback('')

    const endpoint = site?.formEndpoint?.trim()
    const payload = { name, email, subject, message: body, source: 'site-laes-contato' }

    try {
      if (endpoint) {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
        })
        if (!response.ok) throw new Error('Falha no envio')
        setStatus('success')
        setFeedback('Mensagem enviada. Obrigado pelo contato!')
      } else if (site?.email && !site.email.includes('[')) {
        const mailSubject = encodeURIComponent(subject || 'Contato pelo site da LAES')
        const mailBody = encodeURIComponent(
          `Nome: ${name}\nE-mail: ${email}\n\n${body}`,
        )
        window.location.href = `mailto:${site.email}?subject=${mailSubject}&body=${mailBody}`
        setStatus('success')
        setFeedback('Abrimos seu aplicativo de e-mail para concluir o envio.')
      } else if (site?.whatsapp && !site.whatsapp.includes('[')) {
        const text = encodeURIComponent(
          `Olá, LAES! Sou ${name} (${email}). Assunto: ${subject}. ${body}`,
        )
        window.open(`https://wa.me/${site.whatsapp}?text=${text}`, '_blank', 'noopener,noreferrer')
        setStatus('success')
        setFeedback('Abrimos o WhatsApp para você enviar a mensagem.')
      } else {
        setStatus('error')
        setFeedback(
          'Configure formEndpoint, e-mail ou WhatsApp reais em content/site.json para o envio funcionar.',
        )
        return
      }

      setName('')
      setEmail('')
      setSubject('')
      setBody('')
    } catch {
      setStatus('error')
      setFeedback('Não foi possível enviar. Verifique a configuração do formulário.')
    }
  }

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      <PageMeta
        title="Contato · LAES"
        description="Fale com a Liga Acadêmica de Engenharia de Software."
      />
      <div className="page-hero">
        <h1>Contato</h1>
        <p>
          Tire dúvidas, proponha parceria ou peça informações sobre o processo seletivo. Os canais
          oficiais devem ser confirmados pela LAES.
        </p>
      </div>

      <ContentState loading={loading} error={error} />

      <div className="split">
        <form className="detail-panel form-stack" onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="contact-name">Nome</label>
            <input
              id="contact-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={status === 'loading'}
            />
          </div>
          <div className="field">
            <label htmlFor="contact-email">E-mail</label>
            <input
              id="contact-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={status === 'loading'}
            />
          </div>
          <div className="field">
            <label htmlFor="contact-subject">Assunto</label>
            <input
              id="contact-subject"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              disabled={status === 'loading'}
            />
          </div>
          <div className="field">
            <label htmlFor="contact-body">Mensagem</label>
            <textarea
              id="contact-body"
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              disabled={status === 'loading'}
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={status === 'loading'}>
            {status === 'loading' ? 'Enviando…' : 'Enviar mensagem'}
          </button>
          {feedback ? (
            <p className={`form-message ${status === 'success' ? 'success' : 'error'}`}>
              {feedback}
            </p>
          ) : null}
        </form>

        <aside className="detail-panel">
          <h2 style={{ fontSize: '1.35rem', marginBottom: '0.75rem' }}>Canais</h2>
          <p className="muted" style={{ marginBottom: '0.75rem' }}>
            <strong>Instituição:</strong> {site?.institution}
          </p>
          <p className="muted" style={{ marginBottom: '0.75rem' }}>
            <strong>Endereço:</strong> {site?.address}
          </p>
          <p className="muted" style={{ marginBottom: '0.75rem' }}>
            <strong>E-mail:</strong>{' '}
            <a href={`mailto:${site?.email}`}>{site?.email}</a>
          </p>
          {site?.whatsapp ? (
            <p className="muted" style={{ marginBottom: '0.75rem' }}>
              <strong>WhatsApp:</strong> {site.whatsapp}
            </p>
          ) : null}
          <p className="muted" style={{ marginBottom: '0.75rem' }}>
            <strong>Instagram:</strong>{' '}
            {site?.instagram ? (
              <a href={site.instagram} target="_blank" rel="noreferrer">
                {site.instagramHandle ?? site.instagram}
              </a>
            ) : (
              '—'
            )}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
            {site?.instagram ? (
              <a href={site.instagram} target="_blank" rel="noreferrer" className="btn btn-ghost">
                Instagram
              </a>
            ) : null}
            {site?.linkedin ? (
              <a href={site.linkedin} target="_blank" rel="noreferrer" className="btn btn-ghost">
                LinkedIn
              </a>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  )
}
