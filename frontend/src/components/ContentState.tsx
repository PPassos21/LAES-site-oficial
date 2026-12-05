type Props = {
  loading: boolean
  error: string | null
  empty?: boolean
  emptyText?: string
}

export function ContentState({ loading, error, empty, emptyText }: Props) {
  if (loading) return <div className="state-box">Carregando conteúdo…</div>
  if (error) return <div className="state-box">{error}</div>
  if (empty) return <div className="state-box">{emptyText ?? 'Nenhum item encontrado.'}</div>
  return null
}
