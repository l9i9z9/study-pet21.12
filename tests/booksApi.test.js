import test from 'node:test'
import assert from 'node:assert/strict'
import { searchBooks } from '../src/services/booksApi.js'

test('поиск передаёт тему и возвращает карточки книг', async (context) => {
  let url
  context.mock.method(globalThis, 'fetch', async (value) => {
    url = new URL(value)
    return {
      ok: true,
      json: async () => ({
        docs: [
          {
            key: '/works/OL123W',
            title: 'Математика',
            author_name: ['Первый автор', 'Второй автор'],
            first_publish_year: 2020,
          },
          { key: 'OL456W', title: 'Геометрия' },
        ],
      }),
    }
  })
  const books = await searchBooks('  математика  ')
  assert.equal(url.searchParams.get('q'), 'математика')
  assert.equal(books.length, 2)
  assert.equal(books[0].authors, 'Первый автор, Второй автор')
  assert.equal(books[0].url, 'https://openlibrary.org/works/OL123W')
  assert.equal(books[1].authors, 'Автор не указан')
})

test('пустой запрос не отправляется, пустая выдача не считается ошибкой', async (context) => {
  const fetchMock = context.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    json: async () => ({ docs: [] }),
  }))
  assert.deepEqual(await searchBooks('  '), [])
  assert.equal(fetchMock.mock.callCount(), 0)
  assert.deepEqual(await searchBooks('Нет такой книги'), [])
})

test('ошибка сети и ограничение запросов дают понятные сообщения', async (context) => {
  const fetchMock = context.mock.method(globalThis, 'fetch', async () => {
    throw new TypeError('Network unavailable')
  })
  await assert.rejects(searchBooks('Vue'), /проверь интернет/)
  fetchMock.mock.mockImplementation(async () => ({ ok: false, status: 429 }))
  await assert.rejects(searchBooks('Vue'), /Слишком много запросов/)
})

test('посторонние ссылки и повреждённые записи не попадают в результаты', async (context) => {
  context.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    json: async () => ({
      docs: [{ key: 'https://example.com', title: 'Неверная ссылка' }, { key: '/works/OL123W' }],
    }),
  }))
  assert.deepEqual(await searchBooks('Vue'), [])
})
