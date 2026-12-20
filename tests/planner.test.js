import test from 'node:test'
import assert from 'node:assert/strict'
import { dayKey, addDays, daysBetween, buildPlan } from '../src/utils/planner.js'

const today = '2026-12-20'
const topic = (id, minutes, studiedMinutes = 0) => ({
  id,
  title: id,
  minutes,
  studiedMinutes,
  done: false,
})
const subject = (id, examDate, topics) => ({ id, title: id, examDate, topics })

test('даты корректно переходят через конец года и високосный февраль', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(addDays('2028-02-28', 1), '2028-02-29')
  assert.equal(daysBetween(today, '2027-01-01'), 12)
  assert.equal(dayKey(new Date(2026, 11, 20, 23, 59)), today)
})

test('большая тема делится на дни без превышения лимита', () => {
  const plan = buildPlan([subject('A', '2026-12-22', [topic('Тема', 180)])], 90, [], today)
  assert.deepEqual(
    plan.days.slice(0, 3).map((day) => day.minutes),
    [90, 90, 0],
  )
  assert.equal(plan.overflow.length, 0)
})

test('ближайший экзамен получает приоритет независимо от порядка добавления', () => {
  const plan = buildPlan(
    [
      subject('Позже', '2026-12-25', [topic('Поздняя тема', 90)]),
      subject('Раньше', '2026-12-21', [topic('Ранняя тема', 90)]),
    ],
    90,
    [],
    today,
  )
  assert.equal(plan.days[0].blocks[0].title, 'Ранняя тема')
})

test('непоместившееся время показывается отдельно, в день экзамена занятий нет', () => {
  const plan = buildPlan([subject('A', '2026-12-21', [topic('Тема', 120)])], 90, [], today)
  assert.equal(plan.overflow[0].minutes, 30)
  assert.equal(plan.days[1].minutes, 0)
})

test('фокус за сегодня уменьшает доступный лимит, изученное время уменьшает остаток темы', () => {
  const sessions = [{ finishedAt: new Date(`${today}T12:00:00`).toISOString(), minutes: 30 }]
  const plan = buildPlan(
    [subject('A', '2026-12-23', [topic('Тема', 120, 30)])],
    90,
    sessions,
    today,
  )
  assert.equal(plan.days[0].minutes, 60)
  assert.equal(plan.days[1].minutes, 30)
})

test('закрытые темы исключаются, просроченные попадают в предупреждение', () => {
  const plan = buildPlan(
    [subject('A', today, [{ ...topic('Закрыта', 40), done: true }, topic('Просрочена', 20)])],
    90,
    [],
    today,
  )
  assert.equal(plan.overflow.length, 1)
  assert.equal(plan.overflow[0].title, 'Просрочена')
})

test('на повторение выделяется время, если оценка уже потрачена, но тема не закрыта', () => {
  const plan = buildPlan([subject('A', '2026-12-23', [topic('Повторение', 30, 30)])], 90, [], today)
  assert.equal(plan.days[0].minutes, 15)
})
