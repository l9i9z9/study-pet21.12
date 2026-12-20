<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useStudyStore } from '../stores/study'
import PetAvatar from '../components/PetAvatar.vue'
const store = useStudyStore()
const route = useRoute()
const selectedTopic = ref('')
const minutes = ref(25)
const available = computed(() => store.topics.filter((t) => !t.done))
const clock = computed(
  () =>
    `${String(Math.floor(store.secondsLeft / 60)).padStart(2, '0')}:${String(store.secondsLeft % 60).padStart(2, '0')}`,
)
const recent = computed(() => [...store.state.sessions].reverse().slice(0, 8))
const remainingBudget = computed(() => Math.max(0, store.state.dailyMinutes - store.studiedToday))
watch(
  [() => route.query.topic, available],
  ([topic, topics]) => {
    if (topics.some((t) => t.id === topic)) selectedTopic.value = topic
    else if (!topics.some((t) => t.id === selectedTopic.value))
      selectedTopic.value = topics[0]?.id || ''
  },
  { immediate: true },
)
function start() {
  store.startFocus(selectedTopic.value, minutes.value)
}
function cancel() {
  if (window.confirm('Сбросить занятие? Время незавершённого занятия не попадёт в статистику'))
    store.cancelFocus()
}
</script>
<template>
  <div class="page-heading">
    <div>
      <p class="eyebrow">ОДНА ТЕМА НЕМНОГО ТИШИНЫ</p>
      <h1>Время сосредоточиться<span class="accent">✦</span></h1>
      <p class="muted">Пока ты занимаешься, {{ store.state.pet.name }} спит рядом</p>
    </div>
    <span class="badge">Осталось {{ remainingBudget }} мин на сегодня</span>
  </div>
  <div class="focus-layout">
    <section class="panel focus-panel">
      <span class="eyebrow">{{
        store.focusRunning
          ? 'ТИШЕ, ПИТОМЕЦ СПИТ'
          : store.state.focus
            ? 'МОЖНО НЕМНОГО ВЫДОХНУТЬ'
            : 'УСТРОЙСЯ ПОУДОБНЕЕ'
      }}</span>
      <div class="focus-pet">
        <PetAvatar
          :type="store.state.pet.type"
          :sleeping="store.focusRunning"
          :sad="store.mood < 40"
        />
      </div>
      <template v-if="store.state.focus"
        ><div class="timer" role="timer" aria-label="Оставшееся время">{{ clock }}</div>
        <h2>{{ store.state.focus.title }}</h2>
        <p class="muted">{{ store.state.focus.subject }} · {{ store.state.focus.duration }} мин</p>
        <div class="actions center">
          <button v-if="store.focusRunning" class="button primary" @click="store.pauseFocus">
            Ⅱ Пауза</button
          ><button v-else class="button primary" @click="store.resumeFocus">▷ Продолжить</button
          ><button class="button secondary" @click="cancel">Сбросить</button>
        </div>
        <p class="small muted">
          Таймер продолжает работать при переходах и обновлении страницы
        </p></template
      >
      <form v-else class="focus-form" @submit.prevent="start">
        <div class="timer timer-preview">{{ String(minutes || 0).padStart(2, '0') }}:00</div>
        <label class="field"
          >Над чем поработаем?<select
            v-model="selectedTopic"
            required
            :disabled="!available.length"
          >
            <option disabled value="">Сначала добавь темы в «Предметах»</option>
            <option v-for="topic in available" :key="topic.id" :value="topic.id">
              {{ topic.subject }} · {{ topic.title }}
            </option>
          </select></label
        >
        <div class="duration-choices">
          <button
            v-for="duration in [15, 25, 45]"
            :key="duration"
            type="button"
            class="button"
            :class="minutes === duration ? 'primary' : 'secondary'"
            @click="minutes = duration"
          >
            {{ duration }} мин</button
          ><label class="field custom-time"
            ><span class="sr-only">Своя длительность в минутах</span
            ><input
              v-model.number="minutes"
              type="number"
              min="1"
              max="90"
              required
              aria-label="Своя длительность в минутах"
          /></label>
        </div>
        <button
          class="button primary wide"
          :disabled="!available.length || store.state.pet.vacation || minutes > remainingBudget"
          type="submit"
        >
          ▷ Начать занятие
        </button>
        <p v-if="store.state.pet.vacation" class="small warning">
          Сначала выключи режим отдыха на странице «Сегодня»
        </p>
        <p v-else-if="minutes > remainingBudget" class="small warning">
          Это занятие не помещается в дневной лимит — выбери меньше времени или отдохни
        </p>
      </form>
    </section>
    <div class="focus-aside">
      <section class="panel">
        <p class="eyebrow">ЗАБОТА О ТЕБЕ</p>
        <h2>Не нужно успевать всё сразу</h2>
        <ul class="tips">
          <li>Убери телефон и оставь одну учебную задачу</li>
          <li>После занятия встань, попей воды и сделай перерыв</li>
          <li>
            За время занятия ты получаешь монеты, а за изученную тему — ещё 15 монет за результат
          </li>
          <li>Когда закончишь изучать тему, отметь её в предметах — таймер запишет только время</li>
        </ul>
      </section>
      <section class="panel history-panel">
        <div class="section-heading">
          <h2>Последние занятия</h2>
          <span class="badge">{{ store.state.sessions.length }}</span>
        </div>
        <p v-if="!recent.length" class="muted small">Здесь появятся твои маленькие победы</p>
        <div v-for="session in recent" :key="session.id" class="history-row">
          <div>
            <strong>{{ session.title }}</strong><small
              >{{ session.subject }} ·
              {{ new Date(session.finishedAt).toLocaleDateString('ru-RU') }}</small
            >
          </div>
          <span>{{ session.minutes }} мин</span>
        </div>
      </section>
    </div>
  </div>
</template>
