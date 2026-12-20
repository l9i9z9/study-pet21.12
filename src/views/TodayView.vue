<script setup>
import { ref, computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useStudyStore } from '../stores/study'
import PetAvatar from '../components/PetAvatar.vue'
import AdoptionForm from '../components/AdoptionForm.vue'
import BaseModal from '../components/BaseModal.vue'
import ProgressBar from '../components/ProgressBar.vue'
import { formatDate, daysBetween } from '../utils/planner'
const store = useStudyStore()
const router = useRouter()
const editingPet = ref(false)
function savePet(type, name) {
  store.updatePet(type, name)
  editingPet.value = false
}
const nearest = computed(
  () =>
    [...store.state.subjects]
      .filter((s) => s.examDate >= store.today)
      .sort((a, b) => a.examDate.localeCompare(b.examDate))[0],
)
const todayDate = computed(() =>
  new Date(store.now).toLocaleDateString('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }),
)
const dayProgress = computed(() =>
  Math.min(100, (store.studiedToday / store.state.dailyMinutes) * 100),
)
function focus(topicId) {
  router.push({ path: '/focus', query: { topic: topicId } })
}
</script>
<template>
  <div class="page-heading">
    <div>
      <p class="eyebrow">{{ todayDate }}</p>
      <h1>
        Всё начинается<br class="mobile-break" />
        с маленького шага<span class="accent">✦</span>
      </h1>
      <p class="muted">Твой план на сегодня — и напарник, который всегда рядом</p>
    </div>
    <RouterLink to="/subjects" class="button primary">+ Добавить предмет</RouterLink>
  </div>
  <div class="dashboard-grid">
    <section class="panel pet-panel">
      <div class="section-heading">
        <span class="eyebrow">ТВОЙ НАПАРНИК</span
        ><span class="badge">{{
          store.focusRunning ? 'Тихий час' : store.state.pet.vacation ? 'На отдыхе' : 'Дома'
        }}</span>
      </div>
      <div class="pet-scene">
        <span class="scene-spark one">✦</span><span class="scene-spark two">✧</span
        ><PetAvatar
          :type="store.state.pet.type"
          :sleeping="store.focusRunning"
          :sad="store.mood < 40"
        />
      </div>
      <h2 class="pet-name">{{ store.state.pet.name }}</h2>
      <button class="text-button" @click="editingPet = true">Изменить питомца</button>
      <p class="muted">
        {{ store.focusRunning ? 'Спит, пока ты занимаешься — тсс…' : store.moodLabel }}
      </p>
      <ProgressBar :value="store.mood" label="Настроение" />
      <div class="pet-actions">
        <button
          class="button secondary"
          :disabled="store.focusRunning || store.state.coins < 10 || store.mood >= 100"
          @click="store.care('food')"
        >
          Покормить <small>10 ✦</small></button
        ><button
          class="button secondary"
          :disabled="store.focusRunning || store.state.coins < 15 || store.mood >= 100"
          @click="store.care('play')"
        >
          Поиграть <small>15 ✦</small>
        </button>
      </div>
      <label class="vacation-toggle"
        ><input
          type="checkbox"
          :checked="store.state.pet.vacation"
          :disabled="Boolean(store.state.focus)"
          @change="store.setVacation($event.target.checked)"
        />
        Режим отдыха <span class="muted">· настроение сохраняется</span></label
      >
    </section>
    <div class="dashboard-right">
      <div class="stats-grid">
        <article class="panel stat-card">
          <span class="stat-icon lavender">▤</span>
          <div>
            <strong>{{ store.state.subjects.length }}</strong><span>предметов в плане</span>
          </div>
        </article>
        <article class="panel stat-card">
          <span class="stat-icon peach">◷</span>
          <div>
            <strong>{{ store.studiedToday }} <small>мин</small></strong
            ><span>фокуса сегодня</span>
          </div>
        </article>
      </div>
      <section class="panel tasks-panel">
        <div class="section-heading">
          <div>
            <p class="eyebrow">БЕЗ СПЕШКИ И ЗАВАЛОВ</p>
            <h2>План на сегодня</h2>
          </div>
          <RouterLink to="/plan" class="text-button">Весь план →</RouterLink>
        </div>
        <div v-if="store.todayBlocks.length" class="daily-tasks">
          <div
            v-for="(block, index) in store.todayBlocks"
            :key="`${block.topicId}-${index}`"
            class="daily-task"
          >
            <span class="task-marker" :style="{ background: block.color }"></span>
            <div class="grow">
              <strong>{{ block.title }}</strong><small
                >{{ block.subject }} · {{ block.minutes }} мин</small
              >
            </div>
            <button class="button mini secondary" @click="focus(block.topicId)">Начать →</button>
          </div>
        </div>
        <div v-else class="empty-state">
          <span>✧</span>
          <h3>
            {{ store.topics.length ? 'На сегодня всё спокойно' : 'Давай составим первый план' }}
          </h3>
          <p>
            {{
              store.topics.length
                ? 'Если остались темы, проверь расписание и предупреждения в плане'
                : 'Добавь предмет и темы — мы распределим подготовку по дням'
            }}
          </p>
          <RouterLink to="/subjects" class="button secondary">К предметам →</RouterLink>
        </div>
      </section>
      <section class="panel daily-progress">
        <div>
          <span class="eyebrow">ТВОЙ РИТМ</span>
          <h2>Учёба с заботой о себе</h2>
          <p class="small muted">
            {{
              store.studiedToday >= store.state.dailyMinutes
                ? 'План по времени выполнен — вы с питомцем заслужили отдых'
                : `Сегодня запланировано не больше ${store.state.dailyMinutes} минут фокуса`
            }}
          </p>
        </div>
        <ProgressBar :value="dayProgress" label="Дневной лимит времени" />
      </section>
    </div>
  </div>
  <div class="bottom-grid">
    <section class="panel overall-panel">
      <div>
        <p class="eyebrow">ШАГ ЗА ШАГОМ</p>
        <h2>Ты уже ближе к цели</h2>
        <p class="muted">Изучено {{ store.completed }} из {{ store.topics.length }} тем</p>
      </div>
      <ProgressBar :value="store.progress" label="Готовность к сессии" />
    </section>
    <section class="exam-note">
      <span class="eyebrow">БЛИЖАЙШИЙ ЭКЗАМЕН</span
      ><template v-if="nearest"
        ><h2>{{ nearest.title }}</h2>
        <p>
          {{ formatDate(nearest.examDate) }} ·
          {{
            daysBetween(store.today, nearest.examDate) === 0
              ? 'Сегодня'
              : `Через ${daysBetween(store.today, nearest.examDate)} дн`
          }}
        </p></template
      ><template v-else
        ><h2>Твоя цель впереди</h2>
        <p>Добавь дату первого экзамена</p></template
      ><span class="exam-decoration" aria-hidden="true">✷</span>
    </section>
  </div>
  <BaseModal v-if="editingPet" title="Твой питомец" @close="editingPet = false">
    <AdoptionForm :pet="store.state.pet" editing @save="savePet" />
  </BaseModal>
</template>
