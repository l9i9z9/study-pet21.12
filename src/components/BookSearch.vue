<script setup>
import { ref, onMounted } from 'vue'
import { searchBooks } from '../services/booksApi.js'

const props = defineProps({ subject: { type: Object, required: true } })
const query = ref(props.subject.title)
const books = ref([])
const loading = ref(false)
const error = ref('')
const searched = ref(false)

async function search() {
  if (loading.value || !query.value.trim()) return
  loading.value = true
  error.value = ''
  books.value = []
  try {
    books.value = await searchBooks(query.value)
    searched.value = true
  } catch (reason) {
    error.value = reason.message
  } finally {
    loading.value = false
  }
}

onMounted(search)
</script>

<template>
  <div class="book-search">
    <p class="small muted">Книги для подготовки к предмету «{{ subject.title }}»</p>
    <form class="book-search-form" @submit.prevent="search">
      <label class="field grow">
        Что ищем?
        <input v-model="query" maxlength="120" required placeholder="Предмет, тема или автор" />
      </label>
      <button class="button primary" type="submit" :disabled="loading || !query.trim()">
        {{ loading ? 'Ищем…' : 'Найти' }}
      </button>
    </form>
    <p class="small muted">Можно уточнить тему или попробовать название на английском</p>

    <p v-if="loading" class="book-state muted" role="status">Ищем книги в Open Library…</p>
    <div v-else-if="error" class="notice error" role="alert">
      <p>{{ error }}</p>
      <button class="text-button" @click="search">Повторить поиск →</button>
    </div>
    <p v-else-if="searched && !books.length" class="book-state muted" role="status">
      Книг не нашлось — попробуй более короткий или другой запрос
    </p>

    <ul v-if="books.length" class="book-results">
      <li v-for="book in books" :key="book.id" class="book-result">
        <span class="book-icon" aria-hidden="true">▤</span>
        <div>
          <a :href="book.url" target="_blank" rel="noopener noreferrer" class="book-title">
            {{ book.title }} ↗
          </a>
          <p class="small muted">
            {{ book.authors }}<span v-if="book.year"> · {{ book.year }}</span>
          </p>
        </div>
      </li>
    </ul>
    <p class="small muted">Источник — Open Library · доступ к чтению зависит от издания</p>
  </div>
</template>

<style scoped>
.book-search {
  display: grid;
  gap: 16px;
}
.book-search-form {
  display: flex;
  align-items: flex-end;
  gap: 10px;
}
.book-search-form .field {
  min-width: 0;
}
.book-results {
  list-style: none;
  padding: 0;
  margin: 0;
}
.book-result {
  display: flex;
  gap: 12px;
  padding: 17px 0;
  border-top: 1px solid var(--line);
}
.book-result > div {
  min-width: 0;
}
.book-icon {
  display: grid;
  place-items: center;
  width: 35px;
  height: 42px;
  border-radius: 7px;
  color: var(--purple);
  background: #eee8f8;
  flex-shrink: 0;
  font-size: 22px;
}
.book-title {
  color: var(--purple);
  font-weight: 700;
  font-size: 13px;
  overflow-wrap: anywhere;
  line-height: 1.6;
}
.book-title:hover {
  text-decoration: underline;
}
.book-result p {
  margin-top: 5px;
}
.book-state {
  padding: 20px 0;
  font-size: 13px;
}
.notice {
  margin: 0;
}
@media (max-width: 400px) {
  .book-search-form {
    flex-wrap: wrap;
  }
  .book-search-form .field {
    flex-basis: 100%;
  }
}
</style>
