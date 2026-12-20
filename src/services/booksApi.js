export async function searchBooks(query) {
  if (!query.trim()) return []

  const params = new URLSearchParams({
    q: query.trim(),
    fields: 'key,title,author_name,first_publish_year',
    limit: '6',
    lang: 'ru',
  })
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)

  try {
    const response = await fetch(`https://openlibrary.org/search.json?${params}`, {
      signal: controller.signal,
    })
    if (response.status === 429) throw new Error('Слишком много запросов — попробуй немного позже')
    if (!response.ok) throw new Error('Сервис книг сейчас недоступен — попробуй ещё раз')

    const data = await response.json()
    if (!Array.isArray(data.docs)) throw new Error('Не удалось прочитать список книг')

    return data.docs.flatMap((book) => {
      const id = typeof book.key === 'string' ? book.key.replace('/works/', '') : ''
      if (!/^OL\d+W$/.test(id) || typeof book.title !== 'string') return []

      return [
        {
          id,
          title: book.title,
          authors: Array.isArray(book.author_name)
            ? book.author_name.join(', ')
            : 'Автор не указан',
          year: Number.isFinite(book.first_publish_year) ? book.first_publish_year : null,
          url: `https://openlibrary.org/works/${id}`,
        },
      ]
    })
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Поиск занял слишком много времени — попробуй ещё раз', { cause: error })
    }
    if (error instanceof TypeError) {
      throw new Error('Не получилось подключиться — проверь интернет и повтори поиск', {
        cause: error,
      })
    }
    throw error
  } finally {
    clearTimeout(timeout)
  }
}
