import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'
import { dayKey, addDays, daysBetween, buildPlan } from '../utils/planner.js'

const storageKey = 'study-pet-v1'
const profilesKey = 'study-pet-profiles-v1'
const uid = () => globalThis.crypto.randomUUID()
const colors = ['#8670d8', '#e3a15e', '#67a995', '#ca7ca5', '#648fc8']
const blank = () => ({
  subjects: [],
  sessions: [],
  dailyMinutes: 90,
  coins: 30,
  pet: { type: 'cat', name: '', adopted: false, lastCare: dayKey(), baseMood: 80, vacation: false },
  focus: null,
})

function readLegacyState() {
  const result = blank()
  try {
    const subjects = JSON.parse(localStorage.getItem('study-pet-subjects'))
    if (Array.isArray(subjects)) {
      result.subjects = subjects
        .filter(
          (subject) =>
            subject.id &&
            typeof subject.title === 'string' &&
            /^\d{4}-\d{2}-\d{2}$/.test(subject.examDate),
        )
        .map((subject, index) => ({
          ...subject,
          color: subject.color || colors[index % colors.length],
          topics: (Array.isArray(subject.topics) ? subject.topics : [])
            .filter(
              (topic) =>
                topic.id &&
                typeof topic.title === 'string' &&
                Number.isFinite(topic.minutes) &&
                topic.minutes > 0,
            )
            .map((topic) => ({
              ...topic,
              studiedMinutes: topic.studiedMinutes || 0,
              rewarded: Boolean(topic.done),
            })),
        }))
    }
    const limit = Number(localStorage.getItem('study-pet-daily-minutes'))
    if (Number.isFinite(limit) && limit >= 15) result.dailyMinutes = Math.min(480, limit)
  } catch {
    return result
  }
  return result
}

function normalizeState(data) {
  if (!data || !Array.isArray(data.subjects) || !Array.isArray(data.sessions) || !data.pet)
    return null
  if (
    data.subjects.some(
      (subject) =>
        !subject.id ||
        typeof subject.title !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(subject.examDate) ||
        !Array.isArray(subject.topics) ||
        subject.topics.some(
          (topic) =>
            !topic.id ||
            typeof topic.title !== 'string' ||
            !Number.isFinite(topic.minutes) ||
            topic.minutes < 1,
        ),
    )
  )
    return null
  return {
    ...blank(),
    ...data,
    pet: { ...blank().pet, ...data.pet },
    dailyMinutes: Math.min(480, Math.max(15, Number(data.dailyMinutes) || 90)),
    coins: Math.max(0, Number(data.coins) || 0),
  }
}

function readState() {
  try {
    return normalizeState(JSON.parse(localStorage.getItem(storageKey))) || readLegacyState()
  } catch {
    return readLegacyState()
  }
}

function readProfiles() {
  try {
    const saved = JSON.parse(localStorage.getItem(profilesKey))
    if (saved && Array.isArray(saved.profiles)) {
      const profiles = saved.profiles
        .filter(
          (profile) =>
            typeof profile.id === 'string' &&
            typeof profile.name === 'string' &&
            profile.name.trim(),
        )
        .map((profile) => ({ ...profile, data: normalizeState(profile.data) }))
        .filter((profile) => profile.data)
      return {
        profiles,
        activeId: profiles.some((profile) => profile.id === saved.activeId) ? saved.activeId : null,
      }
    }
  } catch {
    /* Если запись повреждена, попробуем восстановить прежние данные */
  }

  const previous = readState()
  const hasProgress = previous.pet.adopted || previous.subjects.length || previous.sessions.length
  return {
    profiles: hasProgress ? [{ id: uid(), name: 'Мой профиль', data: previous }] : [],
    activeId: null,
  }
}

export const useStudyStore = defineStore('study', () => {
  const saved = readProfiles()
  const profiles = ref(saved.profiles)
  const activeProfileId = ref(saved.activeId)
  const activeProfile = computed(
    () => profiles.value.find((profile) => profile.id === activeProfileId.value) || null,
  )
  const state = ref(activeProfile.value?.data || blank())
  const profileError = ref('')
  let switchingProfile = false
  const now = ref(Date.now())
  const saveError = ref('')
  const toast = ref('')
  let toastTimeout
  let clock
  const today = computed(() => dayKey(now.value))
  const topics = computed(() =>
    state.value.subjects.flatMap((s) =>
      s.topics.map((t) => ({ ...t, subjectId: s.id, subject: s.title, color: s.color })),
    ),
  )
  const completed = computed(() => topics.value.filter((t) => t.done).length)
  const progress = computed(() =>
    topics.value.length ? Math.round((completed.value / topics.value.length) * 100) : 0,
  )
  const plan = computed(() =>
    buildPlan(state.value.subjects, state.value.dailyMinutes, state.value.sessions, today.value),
  )
  const todayBlocks = computed(() => plan.value.days[0]?.blocks || [])
  const studiedToday = computed(() =>
    state.value.sessions
      .filter((s) => dayKey(s.finishedAt) === today.value)
      .reduce((sum, s) => sum + s.minutes, 0),
  )
  const focusRunning = computed(() => Boolean(state.value.focus?.running))
  const secondsLeft = computed(() => {
    const focus = state.value.focus
    if (!focus) return 0
    return focus.running
      ? Math.max(0, Math.ceil((focus.endAt - now.value) / 1000))
      : focus.remaining
  })
  const mood = computed(() =>
    state.value.pet.vacation
      ? state.value.pet.baseMood
      : Math.max(
          15,
          state.value.pet.baseMood -
            Math.max(0, daysBetween(state.value.pet.lastCare, today.value)) * 8,
        ),
  )
  const moodLabel = computed(() =>
    mood.value >= 70
      ? 'Доволен и готов поддержать'
      : mood.value >= 40
        ? 'Соскучился по тебе'
        : 'Грустит — пора немного поиграть',
  )

  function persistProfiles() {
    if (switchingProfile) return
    try {
      if (activeProfile.value) activeProfile.value.data = state.value
      localStorage.setItem(
        profilesKey,
        JSON.stringify({ profiles: profiles.value, activeId: activeProfileId.value }),
      )
      saveError.value = ''
    } catch {
      saveError.value = 'Не удалось сохранить данные — проверь доступ к хранилищу'
    }
  }

  watch(state, persistProfiles, { deep: true, flush: 'sync' })
  persistProfiles()

  function selectProfile(id) {
    const profile = profiles.value.find((item) => item.id === id)
    if (!profile) return false
    if (state.value.focus?.running) pauseFocus()
    clearTimeout(toastTimeout)
    toast.value = ''
    profileError.value = ''
    switchingProfile = true
    activeProfileId.value = id
    state.value = profile.data
    now.value = Date.now()
    switchingProfile = false
    persistProfiles()
    tick()
    return true
  }

  function createProfile(value) {
    const name = value.trim().slice(0, 24)
    profileError.value = ''
    if (!name) {
      profileError.value = 'Введи имя для нового профиля'
      return false
    }
    if (
      profiles.value.some(
        (profile) => profile.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
      )
    ) {
      profileError.value = 'Профиль с таким именем уже есть — выбери его или введи другое имя'
      return false
    }
    const profile = { id: uid(), name, data: blank() }
    profiles.value.push(profile)
    return selectProfile(profile.id)
  }

  function logoutProfile() {
    tick()
    if (state.value.focus?.running) pauseFocus()
    persistProfiles()
    clearTimeout(toastTimeout)
    toast.value = ''
    profileError.value = ''
    switchingProfile = true
    activeProfileId.value = null
    state.value = blank()
    switchingProfile = false
    persistProfiles()
  }

  function deleteProfile(id) {
    if (!profiles.value.some((profile) => profile.id === id)) return
    if (activeProfileId.value === id) logoutProfile()
    profiles.value = profiles.value.filter((profile) => profile.id !== id)
    profileError.value = ''
    persistProfiles()
  }

  function notify(message) {
    toast.value = message
    clearTimeout(toastTimeout)
    toastTimeout = setTimeout(() => {
      toast.value = ''
    }, 4500)
  }
  function adopt(type, name) {
    state.value.pet = {
      ...blank().pet,
      type,
      name: name.trim().slice(0, 24) || 'Бублик',
      adopted: true,
    }
    notify('Вы теперь команда — начнём подготовку!')
  }
  function updatePet(type, name) {
    if (!['cat', 'dog', 'turtle'].includes(type)) return
    state.value.pet.type = type
    state.value.pet.name = name.trim().slice(0, 24) || state.value.pet.name || 'Бублик'
    notify('Питомец обновлён — ваша история продолжается')
  }
  function saveSubject(value) {
    if (!value.title.trim() || !value.examDate) return
    const existing = state.value.subjects.find((s) => s.id === value.id)
    if (existing)
      Object.assign(existing, {
        title: value.title.trim(),
        examDate: value.examDate,
        color: existing.color,
      })
    else
      state.value.subjects.push({
        id: uid(),
        title: value.title.trim(),
        examDate: value.examDate,
        color: value.color || colors[state.value.subjects.length % colors.length],
        topics: [],
      })
  }
  function deleteSubject(id) {
    if (state.value.focus?.subjectId === id) {
      notify('Сначала заверши или сбрось занятие по этому предмету')
      return
    }
    state.value.subjects = state.value.subjects.filter((s) => s.id !== id)
  }
  function addTopic(subjectId, title, minutes) {
    const subject = state.value.subjects.find((s) => s.id === subjectId)
    if (!subject || !title.trim()) return
    subject.topics.push({
      id: uid(),
      title: title.trim(),
      minutes: Math.min(600, Math.max(5, Number(minutes) || 25)),
      studiedMinutes: 0,
      done: false,
      rewarded: false,
    })
  }
  function deleteTopic(subjectId, topicId) {
    if (state.value.focus?.topicId === topicId) {
      notify('Сначала заверши или сбрось занятие по этой теме')
      return
    }
    const subject = state.value.subjects.find((s) => s.id === subjectId)
    if (subject) subject.topics = subject.topics.filter((t) => t.id !== topicId)
  }
  function toggleTopic(subjectId, topicId) {
    const topic = state.value.subjects
      .find((s) => s.id === subjectId)
      ?.topics.find((t) => t.id === topicId)
    if (!topic) return
    topic.done = !topic.done
    if (topic.done && !topic.rewarded) {
      topic.rewarded = true
      state.value.coins += 15
      notify('Тема изучена! +15 монет для питомца')
    }
  }
  function care(action) {
    const cost = action === 'food' ? 10 : 15
    if (state.value.coins < cost) {
      notify('Пока не хватает монет — заверши тему или занятие')
      return
    }
    if (mood.value >= 100) {
      notify('Питомец уже счастлив! Сохрани монеты на потом')
      return
    }
    const currentMood = mood.value
    state.value.coins -= cost
    state.value.pet.baseMood = Math.min(100, currentMood + (action === 'food' ? 15 : 25))
    state.value.pet.lastCare = today.value
    notify(
      action === 'food' ? 'Вкусно! Питомец доволен' : 'Поиграли вместе — настроение стало лучше!',
    )
  }
  function setVacation(value) {
    const currentMood = mood.value
    state.value.pet.baseMood = currentMood
    state.value.pet.lastCare = today.value
    state.value.pet.vacation = value
  }
  function loadDemo() {
    if (state.value.subjects.some((s) => s.source === 'demo')) {
      notify('Пример уже добавлен')
      return
    }
    const demos = [
      [
        'Веб-разработка',
        6,
        ['Реактивность и computed', 'Props и emits', 'Vue Router', 'Pinia и сохранение данных'],
      ],
      [
        'Английский язык',
        10,
        ['Повторить времена', 'Подготовить устную тему', 'Решить пробный тест'],
      ],
      ['Математика', 14, ['Производные', 'Интегралы', 'Решить экзаменационный вариант']],
    ]
    demos.forEach(([title, days, titles], i) =>
      state.value.subjects.push({
        id: uid(),
        title,
        examDate: addDays(today.value, days),
        color: colors[i],
        source: 'demo',
        topics: titles.map((title, j) => ({
          id: uid(),
          title,
          minutes: (j + 1) * 25,
          studiedMinutes: 0,
          done: false,
          rewarded: false,
        })),
      }),
    )
    notify('Добавлены три предмета — можно менять их и добавлять свои')
  }
  function startFocus(topicId, minutes) {
    if (state.value.focus) {
      notify('Сначала заверши или сбрось текущее занятие')
      return
    }
    const topic = topics.value.find((t) => t.id === topicId && !t.done)
    const duration = Math.min(90, Math.max(1, Math.round(Number(minutes) || 25)))
    if (!topic) {
      notify('Выбери незавершённую тему')
      return
    }
    if (state.value.pet.vacation) {
      notify('Выключи режим отдыха перед занятием')
      return
    }
    if (studiedToday.value + duration > state.value.dailyMinutes) {
      notify('Занятие превышает дневной лимит — выбери меньше времени или отдохни')
      return
    }
    state.value.focus = {
      id: uid(),
      subjectId: topic.subjectId,
      topicId,
      title: topic.title,
      subject: topic.subject,
      duration,
      remaining: duration * 60,
      endAt: Date.now() + duration * 60000,
      running: true,
    }
    now.value = Date.now()
  }
  function pauseFocus() {
    if (!state.value.focus?.running) return
    state.value.focus.remaining = Math.max(
      0,
      Math.ceil((state.value.focus.endAt - Date.now()) / 1000),
    )
    state.value.focus.running = false
  }
  function resumeFocus() {
    if (!state.value.focus || state.value.focus.running) return
    state.value.focus.endAt = Date.now() + state.value.focus.remaining * 1000
    state.value.focus.running = true
    now.value = Date.now()
  }
  function cancelFocus() {
    state.value.focus = null
  }
  function finishFocus() {
    const focus = state.value.focus
    if (!focus) return
    // Сначала убираем активный таймер: повторный тик не начислит награду снова
    state.value.focus = null
    const earned = Math.min(10, Math.max(1, Math.floor(focus.duration / 5)))
    state.value.sessions.push({
      id: focus.id,
      title: focus.title,
      subject: focus.subject,
      minutes: focus.duration,
      finishedAt: new Date().toISOString(),
    })
    const topic = state.value.subjects
      .find((s) => s.id === focus.subjectId)
      ?.topics.find((t) => t.id === focus.topicId)
    if (topic) topic.studiedMinutes = (topic.studiedMinutes || 0) + focus.duration
    state.value.coins += earned
    notify(`Занятие завершено! +${earned} ✦ Питомец проснулся — пора сделать перерыв`)
  }
  function tick() {
    now.value = Date.now()
    if (state.value.focus?.running && secondsLeft.value <= 0) finishFocus()
  }
  function startClock() {
    if (!clock) {
      tick()
      clock = setInterval(tick, 1000)
    }
  }
  function stopClock() {
    clearInterval(clock)
    clearTimeout(toastTimeout)
    clock = undefined
  }

  return {
    profiles,
    activeProfile,
    profileError,
    createProfile,
    selectProfile,
    logoutProfile,
    deleteProfile,
    state,
    today,
    now,
    topics,
    completed,
    progress,
    plan,
    todayBlocks,
    studiedToday,
    secondsLeft,
    focusRunning,
    mood,
    moodLabel,
    toast,
    saveError,
    notify,
    adopt,
    updatePet,
    saveSubject,
    deleteSubject,
    addTopic,
    deleteTopic,
    toggleTopic,
    care,
    setVacation,
    loadDemo,
    startFocus,
    pauseFocus,
    resumeFocus,
    cancelFocus,
    startClock,
    stopClock,
  }
})
