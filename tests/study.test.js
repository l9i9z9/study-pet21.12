import test from 'node:test'
import assert from 'node:assert/strict'
import { createPinia, setActivePinia } from 'pinia'
import { useStudyStore } from '../src/stores/study.js'
import { addDays, dayKey } from '../src/utils/planner.js'

function setup(context, initial = {}) {
  const values = new Map(Object.entries(initial))
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    },
  })
  setActivePinia(createPinia())
  const store = useStudyStore()
  if (!store.activeProfile) {
    if (store.profiles.length) store.selectProfile(store.profiles[0].id)
    else store.createProfile('Тестовый профиль')
  }
  context.after(() => {
    store.stopClock()
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  })
  return { store, values }
}

function addSubject(store) {
  store.saveSubject({ title: 'Vue', examDate: addDays(dayKey(), 7), color: '#8670d8' })
  const subject = store.state.subjects[0]
  store.addTopic(subject.id, 'Реактивность', 30)
  return { subject, topic: subject.topics[0] }
}

test('сохраняются предметы и дневной лимит из предыдущей версии проекта', (context) => {
  const original = [
    {
      id: 'legacy',
      title: 'Математика',
      examDate: addDays(dayKey(), 7),
      topics: [{ id: 't1', title: 'Интегралы', minutes: 25, done: true }],
    },
  ]
  const { store } = setup(context, {
    'study-pet-subjects': JSON.stringify(original),
    'study-pet-daily-minutes': '120',
  })
  assert.equal(store.state.subjects[0].title, 'Математика')
  assert.equal(store.state.subjects[0].topics[0].done, true)
  assert.equal(store.state.subjects[0].topics[0].rewarded, true)
  assert.equal(store.state.dailyMinutes, 120)
})

test('награда за изученную тему начисляется один раз', (context) => {
  const { store, values } = setup(context)
  const { subject, topic } = addSubject(store)
  store.toggleTopic(subject.id, topic.id)
  assert.equal(store.state.coins, 45)
  store.toggleTopic(subject.id, topic.id)
  store.toggleTopic(subject.id, topic.id)
  assert.equal(store.state.coins, 45)
  assert.equal(store.progress, 100)
  assert.equal(
    JSON.parse(values.get('study-pet-profiles-v1')).profiles[0].data.subjects[0].topics[0].done,
    true,
  )
})

test('фокус переживает паузу и начисляет результат только один раз', (context) => {
  const { store } = setup(context)
  const { topic } = addSubject(store)
  store.startFocus(topic.id, 1)
  assert.equal(store.focusRunning, true)
  store.pauseFocus()
  assert.equal(store.focusRunning, false)
  store.resumeFocus()
  assert.equal(store.focusRunning, true)
  store.state.focus.endAt = Date.now() - 1000
  store.startClock()
  store.stopClock()
  assert.equal(store.state.focus, null)
  assert.equal(store.state.sessions.length, 1)
  assert.equal(store.state.coins, 31)
  assert.equal(topic.studiedMinutes, 1)
  assert.equal(topic.done, false)
  store.startClock()
  store.stopClock()
  assert.equal(store.state.sessions.length, 1)
})

test('занятие сверх дневного лимита не запускается', (context) => {
  const { store } = setup(context)
  const { topic } = addSubject(store)
  store.state.dailyMinutes = 15
  store.startFocus(topic.id, 25)
  assert.equal(store.state.focus, null)
})

test('настроение восстанавливается заботой, в отпуске не снижается', (context) => {
  const { store } = setup(context)
  store.state.pet.lastCare = addDays(store.today, -3)
  assert.equal(store.mood, 56)
  store.care('food')
  assert.equal(store.mood, 71)
  assert.equal(store.state.coins, 20)
  store.setVacation(true)
  store.state.pet.lastCare = addDays(store.today, -20)
  assert.equal(store.mood, 71)
})

test('при ошибке хранилища интерфейс получает сообщение', (context) => {
  const { store } = setup(context)
  globalThis.localStorage.setItem = () => {
    throw new Error('Storage unavailable')
  }
  store.adopt('cat', 'Бублик')
  assert.ok(store.saveError)
})

test('новый профиль начинается с чистой страницы, прежний прогресс сохраняется', (context) => {
  const { store, values } = setup(context)
  const firstId = store.activeProfile.id
  const { subject, topic } = addSubject(store)
  store.adopt('cat', 'Бублик')
  store.toggleTopic(subject.id, topic.id)
  const balance = store.state.coins
  store.logoutProfile()
  assert.equal(store.activeProfile, null)
  assert.equal(JSON.parse(values.get('study-pet-profiles-v1')).activeId, null)
  assert.equal(store.createProfile('Новый показ'), true)
  assert.equal(store.state.subjects.length, 0)
  assert.equal(store.state.sessions.length, 0)
  assert.equal(store.state.pet.adopted, false)
  assert.equal(store.state.coins, 30)
  store.adopt('dog', 'Ричи')
  store.logoutProfile()
  store.selectProfile(firstId)
  assert.equal(store.state.pet.name, 'Бублик')
  assert.equal(store.state.subjects.length, 1)
  assert.equal(store.state.subjects[0].topics[0].done, true)
  assert.equal(store.state.coins, balance)
})

test('выход ставит фокус на паузу и сохраняет его отдельно от нового профиля', (context) => {
  const { store } = setup(context)
  const { topic } = addSubject(store)
  const firstId = store.activeProfile.id
  store.startFocus(topic.id, 25)
  store.logoutProfile()
  assert.equal(store.createProfile('Другой профиль'), true)
  assert.equal(store.state.focus, null)
  store.selectProfile(firstId)
  assert.equal(store.state.focus.topicId, topic.id)
  assert.equal(store.state.focus.running, false)
  assert.ok(store.state.focus.remaining > 0)
})

test('профили и выбранный питомец восстанавливаются после перезапуска приложения', (context) => {
  const { store } = setup(context)
  store.adopt('turtle', 'Тортилла')
  store.logoutProfile()
  setActivePinia(createPinia())
  const restored = useStudyStore()
  context.after(restored.stopClock)
  assert.equal(restored.activeProfile, null)
  assert.equal(restored.profiles.length, 1)
  restored.selectProfile(restored.profiles[0].id)
  assert.equal(restored.state.pet.name, 'Тортилла')
  assert.equal(restored.state.pet.type, 'turtle')
})

test('одинаковые имена профилей не создают дубликаты', (context) => {
  const { store } = setup(context)
  const count = store.profiles.length
  store.logoutProfile()
  assert.equal(store.createProfile('  тестовый профиль  '), false)
  assert.equal(store.profiles.length, count)
  assert.ok(store.profileError)
})

test('удаление одного профиля сохраняет данные другого', (context) => {
  const { store, values } = setup(context)
  const firstId = store.activeProfile.id
  addSubject(store)
  store.createProfile('Второй')
  const secondId = store.activeProfile.id
  store.logoutProfile()
  store.deleteProfile(secondId)
  assert.equal(store.profiles.length, 1)
  store.selectProfile(firstId)
  assert.equal(store.state.subjects.length, 1)
  assert.equal(JSON.parse(values.get('study-pet-profiles-v1')).profiles.length, 1)
})

test('удалённый последний профиль не возвращается из старого хранилища', (context) => {
  const { store } = setup(context, {
    'study-pet-subjects': JSON.stringify([
      { id: 'old', title: 'Vue', examDate: addDays(dayKey(), 7), topics: [] },
    ]),
  })
  store.deleteProfile(store.activeProfile.id)
  assert.equal(store.activeProfile, null)
  assert.equal(store.profiles.length, 0)
  setActivePinia(createPinia())
  const restored = useStudyStore()
  context.after(restored.stopClock)
  assert.equal(restored.profiles.length, 0)
  assert.equal(restored.state.subjects.length, 0)
})
