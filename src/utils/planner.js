export function dayKey(date = new Date()) {
  const value = new Date(date)
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`
}

export function addDays(key, count) {
  const date = new Date(`${key}T12:00:00`)
  date.setDate(date.getDate() + count)
  return dayKey(date)
}

export function formatDate(key) {
  return new Date(`${key}T12:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })
}

export function daysBetween(from, to) {
  const utc = (key) => {
    const [year, month, day] = key.split('-').map(Number)
    return Date.UTC(year, month - 1, day)
  }
  return Math.round((utc(to) - utc(from)) / 86400000)
}

// Сначала планируем ближайшие экзамены Большую тему можно разделить на несколько дней
// День экзамена не используем: подготовка заканчивается накануне
export function buildPlan(subjects, dailyMinutes, sessions, today = dayKey()) {
  const days = []
  const overflow = []
  const capacity = Math.max(15, Number(dailyMinutes) || 90)
  const studiedToday = sessions
    .filter((s) => dayKey(s.finishedAt) === today)
    .reduce((sum, s) => sum + s.minutes, 0)
  const sorted = [...subjects].sort((a, b) => a.examDate.localeCompare(b.examDate))
  const lastDate = sorted.at(-1)?.examDate || addDays(today, 6)
  const horizon = Math.min(365, Math.max(7, daysBetween(today, lastDate) + 1))
  for (let i = 0; i < horizon; i++) {
    days.push({
      date: addDays(today, i),
      blocks: [],
      minutes: 0,
      available: i === 0 ? Math.max(0, capacity - studiedToday) : capacity,
    })
  }
  for (const subject of sorted) {
    for (const topic of subject.topics.filter((item) => !item.done)) {
      let remaining = Math.max(0, topic.minutes - (topic.studiedMinutes || 0))
      // Если оценённое время потрачено, но тема не закрыта, оставляем время на повторение
      if (remaining === 0) remaining = 15
      for (const day of days) {
        if (day.date >= subject.examDate || remaining <= 0) break
        const minutes = Math.min(remaining, day.available - day.minutes)
        if (minutes > 0) {
          day.blocks.push({
            subjectId: subject.id,
            topicId: topic.id,
            subject: subject.title,
            title: topic.title,
            color: subject.color,
            minutes,
          })
          day.minutes += minutes
          remaining -= minutes
        }
      }
      if (remaining > 0)
        overflow.push({ subject: subject.title, title: topic.title, minutes: remaining })
    }
  }
  return { days, overflow }
}
