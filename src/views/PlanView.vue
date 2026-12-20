<script setup>
import { ref, computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useStudyStore } from '../stores/study'
import { formatDate } from '../utils/planner'
const store = useStudyStore()
const router = useRouter()
const dailyMinutes = ref(store.state.dailyMinutes)
const showAll = ref(false)
const days = computed(() => (showAll.value ? store.plan.days : store.plan.days.slice(0, 7)))
const overflowMinutes = computed(() =>
  store.plan.overflow.reduce((sum, item) => sum + item.minutes, 0),
)
function save() {
  store.state.dailyMinutes = Math.min(
    480,
    Math.max(15, Math.round(Number(dailyMinutes.value) || 90)),
  )
  dailyMinutes.value = store.state.dailyMinutes
  store.notify('Лимит сохранён, план пересчитан')
}
function focus(topicId) {
  router.push({ path: '/focus', query: { topic: topicId } })
}
</script>
<template>
  <div class="page-heading">
    <div>
      <p class="eyebrow">У КАЖДОЙ ТЕМЫ ЕСТЬ СВОЁ ВРЕМЯ</p>
      <h1>Спокойный план<span class="accent">✦</span></h1>
      <p class="muted">Начнём с ближайших экзаменов, а день самого экзамена оставим свободным</p>
    </div>
  </div>
  <section class="panel settings-panel">
    <div>
      <h2>Сколько времени есть на учёбу?</h2>
      <p class="muted small">
        Лимит действует на каждый день и учитывает уже проведённые сегодня занятия
      </p>
    </div>
    <form class="actions" @submit.prevent="save">
      <label class="field"
        ><span class="sr-only">Дневной лимит в минутах</span
        ><input
          v-model.number="dailyMinutes"
          class="limit-input"
          type="number"
          min="15"
          max="480"
          required /></label
      ><span class="muted">мин / день</span
      ><button class="button primary" type="submit">Пересчитать</button>
    </form>
  </section>
  <section v-if="store.plan.overflow.length" class="notice warning" role="status">
    <strong>Не всё помещается до экзаменов: ещё {{ overflowMinutes }} мин</strong>
    <p>
      Перенеси дату, сократи объём или пересмотри доступное время — занятия останутся в пределах
      лимита
    </p>
    <ul>
      <li v-for="(item, i) in store.plan.overflow" :key="i">
        {{ item.subject }} · {{ item.title }} — {{ item.minutes }} мин
      </li>
    </ul>
  </section>
  <section v-if="!store.topics.length" class="panel empty-state">
    <span>▦</span>
    <h2>План начинается с тем</h2>
    <p>Добавь хотя бы один предмет и тему подготовки</p>
    <RouterLink to="/subjects" class="button primary">Добавить предмет →</RouterLink>
  </section>
  <template v-else
    ><div class="section-heading plan-title">
      <h2>{{ showAll ? 'Все дни до экзаменов' : 'Ближайшие семь дней' }}</h2>
      <button class="text-button" @click="showAll = !showAll">
        {{ showAll ? 'Показать неделю' : 'Показать все дни' }}
      </button>
    </div>
    <div class="plan-grid">
      <article
        v-for="day in days"
        :key="day.date"
        class="panel day-card"
        :class="{ 'day-card--today': day.date === store.today }"
      >
        <div class="section-heading">
          <strong>{{
            day.date === store.today
              ? 'Сегодня'
              : new Date(`${day.date}T12:00:00`).toLocaleDateString('ru-RU', { weekday: 'long' })
          }}</strong><span class="badge">{{ day.minutes }} мин</span>
        </div>
        <p class="small muted">{{ formatDate(day.date) }}</p>
        <div class="day-capacity">
          <span
            :style="{ width: `${Math.min(100, (day.minutes / store.state.dailyMinutes) * 100)}%` }"
          ></span>
        </div>
        <div
          v-for="(block, i) in day.blocks"
          :key="`${block.topicId}-${i}`"
          class="plan-block"
          :style="{ borderColor: block.color }"
        >
          <small>{{ block.subject }}</small><strong>{{ block.title }}</strong>
          <div>
            <span>{{ block.minutes }} мин</span
            ><button
              class="text-button"
              :aria-label="`Начать занятие: ${block.title}`"
              @click="focus(block.topicId)"
            >
              Начать →
            </button>
          </div>
        </div>
        <p v-if="!day.blocks.length" class="free-day">✧<br />Время для себя</p>
      </article>
    </div>
    <p class="small muted">
      Длинные темы делятся на несколько дней — если оценённое время уже потрачено, но тема ещё не
      закрыта, добавляем 15 минут на повторение, план рассчитан максимум на год
    </p></template
  >
</template>
