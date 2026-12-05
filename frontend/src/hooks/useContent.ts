import { useEffect, useState } from 'react'
import { loadContent } from '../lib/content'

export function useContent<T>(file: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    loadContent<T>(file)
      .then((json) => {
        if (active) setData(json)
      })
      .catch((err: unknown) => {
        if (active) {
          setData(null)
          setError(err instanceof Error ? err.message : 'Erro ao carregar conteúdo')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [file])

  return { data, error, loading }
}
