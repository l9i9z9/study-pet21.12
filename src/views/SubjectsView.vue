<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useStudyStore } from '../stores/study'
import SubjectCard from '../components/SubjectCard.vue'
import SubjectForm from '../components/SubjectForm.vue'
import BaseModal from '../components/BaseModal.vue'
import BookSearch from '../components/BookSearch.vue'
const store = useStudyStore()
const router = useRouter()
const showForm = ref(false)
const editing = ref(null)
const pendingDelete = ref(null)
const query = ref('')
const materialsSubject = ref(null)
const filtered = computed(() =>
  store.state.subjects.filter((s) =>
    s.title.toLowerCase().includes(query.value.trim().toLowerCase()),
  ),
)
function open(subject = null) {
  editing.value = subject
  showForm.value = true
}
function save(value) {
  store.saveSubject(value)
  showForm.value = false
}
function focus(topicId) {
  router.push({ path: '/focus', query: { topic: topicId } })
}
function confirmDelete() {
  const item = pendingDelete.value
  if (item.type === 'subject') store.deleteSubject(item.subjectId)
  else store.deleteTopic(item.subjectId, item.topicId)
  pendingDelete.value = null
}
</script>
<template>
  <div class="page-heading">
    <div>
      <p class="eyebrow">БОЛЬШАЯ ЦЕЛЬ — МАЛЕНЬКИЕ ТЕМЫ</p>
      <h1>Мои предметы<span class="accent">✦</span></h1>
      <p class="muted">Собери всё, что нужно повторить, — распределим подготовку по дням</p>
    </div>
    <button class="button primary" @click="open()">+ Добавить предмет</button>
  </div>
  <div class="subjects-toolbar">
    <label class="search-field"
      ><span aria-hidden="true">⌕</span
      ><input
        v-model="query"
        type="search"
        placeholder="Найти предмет"
        aria-label="Поиск предметов" /></label
    ><button class="text-button" @click="store.loadDemo">Загрузить пример</button>
  </div>
  <div v-if="filtered.length" class="subjects-grid">
    <SubjectCard
      v-for="subject in filtered"
      :key="subject.id"
      :subject="subject"
      @edit="open(subject)"
      @delete="pendingDelete = { type: 'subject', subjectId: subject.id, title: subject.title }"
      @add-topic="(title, minutes) => store.addTopic(subject.id, title, minutes)"
      @toggle-topic="store.toggleTopic(subject.id, $event)"
      @delete-topic="
        pendingDelete = {
          type: 'topic',
          subjectId: subject.id,
          topicId: $event,
          title: subject.topics.find((t) => t.id === $event)?.title,
        }
      "
      @focus="focus"
      @materials="materialsSubject = subject"
    />
  </div>
  <section v-else class="panel empty-state large">
    <span>▤</span>
    <h2>{{ query ? 'Ничего не нашлось' : 'Первый предмет — первый шаг' }}</h2>
    <p>
      {{
        query
          ? 'Попробуй другое название'
          : 'Добавь свой первый экзамен или посмотри готовый пример'
      }}
    </p>
    <button v-if="!query" class="button primary" @click="open()">Добавить предмет</button>
  </section>
  <BaseModal v-if="materialsSubject" title="Книги по предмету" @close="materialsSubject = null">
    <BookSearch :subject="materialsSubject" />
  </BaseModal>
  <BaseModal
    v-if="showForm"
    :title="editing ? 'Изменить предмет' : 'Новый предмет'"
    @close="showForm = false"
    ><SubjectForm :subject="editing" @save="save" @cancel="showForm = false"
  /></BaseModal>
  <BaseModal v-if="pendingDelete" title="Удалить запись?" @close="pendingDelete = null"
    ><p>
      «{{ pendingDelete.title }}» будет удалена{{
        pendingDelete.type === 'subject' ? ' вместе со всеми темами' : ''
      }}
      История занятий останется
    </p>
    <div class="actions">
      <button class="button danger" @click="confirmDelete">Удалить</button
      ><button class="button secondary" @click="pendingDelete = null">Отмена</button>
    </div></BaseModal
  >
</template>
