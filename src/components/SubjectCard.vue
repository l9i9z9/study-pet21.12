<script setup>
import { ref, computed } from 'vue'
import ProgressBar from './ProgressBar.vue'
import TopicItem from './TopicItem.vue'
import { formatDate, dayKey, daysBetween } from '../utils/planner'
const props = defineProps({ subject: { type: Object, required: true } })
const emit = defineEmits([
  'edit',
  'delete',
  'add-topic',
  'toggle-topic',
  'delete-topic',
  'focus',
  'materials',
])
const title = ref('')
const minutes = ref(25)
const progress = computed(() =>
  props.subject.topics.length
    ? (props.subject.topics.filter((t) => t.done).length / props.subject.topics.length) * 100
    : 0,
)
function add() {
  if (!title.value.trim()) return
  emit('add-topic', title.value, minutes.value)
  title.value = ''
}
</script>
<template>
  <article class="panel subject-card" :style="{ '--subject-color': subject.color }">
    <div class="section-heading">
      <div>
        <span class="subject-dot"></span
        ><span class="eyebrow">ЭКЗАМЕН · {{ formatDate(subject.examDate) }}</span>
        <h2>{{ subject.title }}</h2>
      </div>
      <div class="actions">
        <button class="text-button" @click="emit('edit')">Изменить</button
        ><button
          class="icon-button danger-text"
          :aria-label="`Удалить предмет: ${subject.title}`"
          @click="emit('delete')"
        >
          ×
        </button>
      </div>
    </div>
    <p v-if="daysBetween(dayKey(), subject.examDate) <= 0" class="warning small">
      Дата экзамена уже наступила — при необходимости измени срок
    </p>
    <ProgressBar :value="progress" label="Готовность к экзамену" />
    <div class="topic-list">
      <TopicItem
        v-for="topic in subject.topics"
        :key="topic.id"
        :topic="topic"
        @toggle="emit('toggle-topic', topic.id)"
        @delete="emit('delete-topic', topic.id)"
        @focus="emit('focus', topic.id)"
      />
      <p v-if="!subject.topics.length" class="muted small empty-inline">
        Добавь первую тему — и она появится в плане
      </p>
    </div>
    <form class="topic-form" @submit.prevent="add">
      <label class="field grow"
        ><span class="sr-only">Тема подготовки</span
        ><input v-model="title" required maxlength="120" placeholder="Новая тема подготовки"
      /></label>
      <label class="field minutes-input"
        ><span class="sr-only">Время на тему в минутах</span
        ><input
          v-model.number="minutes"
          type="number"
          min="5"
          max="600"
          step="5"
          required
          aria-label="Время на тему в минутах"
      /></label>
      <button class="button secondary" type="submit" aria-label="Добавить тему">+</button>
    </form>
    <p class="small muted">Число рядом с темой — примерное время в минутах</p>
    <button class="text-button" @click="emit('materials')">Книги по предмету →</button>
  </article>
</template>
