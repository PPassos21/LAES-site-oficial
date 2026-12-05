export function formatEventDate(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Data a confirmar'

  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function isPast(iso: string) {
  return new Date(iso).getTime() < Date.now()
}

export function isUpcoming(iso: string) {
  return new Date(iso).getTime() >= Date.now()
}
