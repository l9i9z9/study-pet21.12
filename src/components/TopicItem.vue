<script setup>
defineProps({ topic: { type: Object, required: true } })
const emit = defineEmits(['toggle', 'focus', 'delete'])
</script>
<template>
  <div class="topic-row" :class="{ 'topic-row--done': topic.done }">
    <label class="topic-label"
      ><input type="checkbox" :checked="topic.done" @change="emit('toggle')" /><span
        >{{ topic.title
        }}<small>{{ topic.minutes }} мин · изучено {{ topic.studiedMinutes || 0 }} мин</small></span
      ></label
    >
    <button
      v-if="!topic.done"
      class="icon-button"
      :aria-label="`Начать фокус: ${topic.title}`"
      title="Заниматься"
      @click="emit('focus')"
    >
      ▷
    </button>
    <button
      class="icon-button danger-text"
      :aria-label="`Удалить тему: ${topic.title}`"
      @click="emit('delete')"
    >
      ×
    </button>
  </div>
</template>
