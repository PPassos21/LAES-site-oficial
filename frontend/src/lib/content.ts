const contentBase = `${import.meta.env.BASE_URL}content`

export async function loadContent<T>(file: string): Promise<T> {
  const response = await fetch(`${contentBase}/${file}`, {
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new Error(`Não foi possível carregar ${file}`)
  }

  return (await response.json()) as T
}
