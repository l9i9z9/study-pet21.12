<script setup>
import { ref } from 'vue'
import { dayKey, addDays } from '../utils/planner'
const props = defineProps({ subject: { type: Object, default: null } })
const emit = defineEmits(['save', 'cancel'])
const title = ref(props.subject?.title || '')
const examDate = ref(props.subject?.examDate || addDays(dayKey(), 7))
function submit() {
  if (!title.value.trim()) return
  emit('save', {
    id: props.subject?.id,
    title: title.value,
    examDate: examDate.value,
  })
}
</script>
<template>
  <form class="form-stack" @submit.prevent="submit">
    <label class="field"
      >Название предмета<input
        v-model="title"
        required
        maxlength="80"
        placeholder="Например, Веб-разработка"
    /></label>
    <label class="field"
      >Дата экзамена<input v-model="examDate" type="date" :min="dayKey()" required
    /></label>
    <p class="small muted">
      После сохранения добавь темы в карточке предмета — подготовка закончится до дня экзамена
    </p>
    <div class="actions">
      <button class="button primary" type="submit">Сохранить</button
      ><button class="button secondary" type="button" @click="emit('cancel')">Отмена</button>
    </div>
  </form>
</template>
